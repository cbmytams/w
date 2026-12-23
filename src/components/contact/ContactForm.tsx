"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CircleAlert } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { MOTION } from "@/lib/motion";
import { CONTACT_EMAIL_PATTERN } from "@/lib/validations/contact-fields";
import { withMailLink } from "@/lib/mail-link";
import styles from "./ContactForm.module.css";

type ContactVariant = "brands" | "talents";

type Status =
  | "idle"
  | "sending"
  | "sent"
  | "offline"
  | "timeout"
  | "server"
  | "rateLimit";

type FieldName = "company" | "name" | "instagram" | "email" | "objective";

type FieldSpec = {
  readonly name: FieldName;
  readonly type: "text" | "email" | "textarea";
  readonly autoComplete: string;
  readonly minLength?: number;
  readonly maxLength: number;
};

// Same limits as the server schema (src/lib/validations/api.ts).
const FIELDS: Record<ContactVariant, readonly FieldSpec[]> = {
  brands: [
    {
      name: "company",
      type: "text",
      autoComplete: "organization",
      maxLength: 120,
    },
    {
      name: "name",
      type: "text",
      autoComplete: "name",
      minLength: 2,
      maxLength: 80,
    },
    { name: "email", type: "email", autoComplete: "email", maxLength: 160 },
    {
      name: "objective",
      type: "textarea",
      autoComplete: "off",
      minLength: 20,
      maxLength: 3000,
    },
  ],
  talents: [
    {
      name: "name",
      type: "text",
      autoComplete: "name",
      minLength: 2,
      maxLength: 80,
    },
    { name: "instagram", type: "text", autoComplete: "off", maxLength: 60 },
    { name: "email", type: "email", autoComplete: "email", maxLength: 160 },
    {
      name: "objective",
      type: "textarea",
      autoComplete: "off",
      minLength: 20,
      maxLength: 3000,
    },
  ],
};

// A request that gets no answer is given up after this delay.
const SEND_TIMEOUT_MS = 15_000;
// The counter appears once the text comes close to the limit.
const COUNTER_FROM = 0.85;

function isInvalid(spec: FieldSpec, value: string) {
  const text = value.trim();
  if (text.length < (spec.minLength ?? 1)) return true;
  return spec.type === "email" && !CONTACT_EMAIL_PATTERN.test(text);
}

// How the API names each field of the form in a refusal ("email: …; name: …").
const SERVER_FIELDS: Record<ContactVariant, Record<string, FieldName>> = {
  brands: {
    name: "name",
    email: "email",
    company: "company",
    message: "objective",
  },
  talents: {
    name: "name",
    email: "email",
    company: "instagram",
    message: "objective",
  },
};

// The fields the API refused (status 422), in the order of the form.
async function refusedFields(
  response: Response,
  variant: ContactVariant
): Promise<FieldName[]> {
  let code = "";
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "code" in body &&
      typeof body.code === "string"
    )
      code = body.code;
  } catch {
    return [];
  }
  const named = new Set(
    code
      .split(";")
      .map((part) => SERVER_FIELDS[variant][part.split(":")[0].trim()])
  );
  return FIELDS[variant]
    .map((spec) => spec.name)
    .filter((name) => named.has(name));
}

export function ContactForm({ variant }: { variant: ContactVariant }) {
  const t = useTranslations("contact");
  const reduceMotion = useReducedMotion();
  const [status, setStatus] = useState<Status>("idle");
  const [invalid, setInvalid] = useState<ReadonlySet<FieldName>>(new Set());
  const [messageLength, setMessageLength] = useState(0);
  // Counts the sends: it renews the error messages, so each try is read out.
  const [attempt, setAttempt] = useState(0);
  // The field whose message is read out: chosen at the send, so correcting it does not
  // make the next message speak on its own.
  const [announced, setAnnounced] = useState<FieldName | null>(null);
  const fields = FIELDS[variant];
  const successTitle = useRef<HTMLHeadingElement>(null);
  const submitButton = useRef<HTMLButtonElement>(null);

  // The form is gone once the dossier is sent: the confirmation takes the focus,
  // so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (status === "sent") successTitle.current?.focus();
    // The button is disabled while it sends, and a disabled button can drop the focus:
    // after a failure it takes it back, next to the message.
    const failed =
      status === "offline" ||
      status === "timeout" ||
      status === "server" ||
      status === "rateLimit";
    if (failed && document.activeElement === document.body) {
      submitButton.current?.focus();
    }
  }, [status]);

  function fieldError(name: FieldName) {
    if (name === "email")
      return t("form.errors.email", {
        example: t(`form.${variant}.fields.email.placeholder`),
      });
    if (name === "objective") return t("form.errors.message");
    return t(`form.errors.${name}`);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();

    const failed = fields.filter((spec) => isInvalid(spec, text(spec.name)));
    setInvalid(new Set(failed.map((spec) => spec.name)));
    setAnnounced(failed[0]?.name ?? null);
    setAttempt((count) => count + 1);
    if (failed.length > 0) {
      setStatus("idle");
      form.querySelector<HTMLElement>(`[name="${failed[0].name}"]`)?.focus();
      return;
    }

    setStatus("sending");
    const payload =
      variant === "brands"
        ? {
            name: text("name"),
            email: text("email"),
            company: text("company"),
            message: text("objective"),
            type: "brand",
          }
        : {
            name: text("name"),
            email: text("email"),
            company: `Candidature talent (${text("instagram")})`,
            message: text("objective"),
            objective: `Instagram : ${text("instagram")}`,
            type: "talent",
          };

    let response: Response;
    const timeLimit = AbortSignal.timeout(SEND_TIMEOUT_MS);
    try {
      response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: timeLimit,
      });
    } catch {
      // No answer in time, or the request never left: the connection, not the site.
      // The signal says which, whatever name the browser gives the error.
      setStatus(timeLimit.aborted ? "timeout" : "offline");
      return;
    }
    if (response.ok) {
      setStatus("sent");
      return;
    }
    if (response.status === 422) {
      // The API refused a field the form let through: say so under that field.
      const refused = await refusedFields(response, variant);
      if (refused.length > 0) {
        setInvalid(new Set(refused));
        setAnnounced(refused[0]);
        setAttempt((count) => count + 1);
        setStatus("idle");
        form.querySelector<HTMLElement>(`[name="${refused[0]}"]`)?.focus();
        return;
      }
    }
    setStatus(response.status === 429 ? "rateLimit" : "server");
  }

  function handleInput(spec: FieldSpec, value: string) {
    if (spec.type === "textarea") setMessageLength(value.length);
    // An error goes away as soon as the field is corrected.
    if (invalid.has(spec.name) && !isInvalid(spec, value)) {
      const next = new Set(invalid);
      next.delete(spec.name);
      setInvalid(next);
    }
  }

  // `animate` stays set under reduced motion: the server HTML already carries
  // the `initial` opacity 0, so only a zero-duration animate can reveal it.
  const entrance = {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: reduceMotion
      ? { duration: 0 }
      : { duration: MOTION.slow, ease: MOTION.ease },
  };

  const sendError =
    status === "offline" ||
    status === "timeout" ||
    status === "server" ||
    status === "rateLimit"
      ? t(`form.errors.${status}`)
      : null;

  return (
    <main
      id="main-content"
      className={
        status === "sent"
          ? `${styles.section} ${styles.sectionSent}`
          : styles.section
      }
    >
      <div className={styles.top}>
        <Link
          href="/"
          aria-label={t("common.homeAriaLabel")}
          className={styles.logo}
        >
          <Image
            src="/wafia.svg"
            alt={t("common.logoAlt")}
            width={104}
            height={34}
            priority
          />
        </Link>
        <div
          className={
            status === "sent"
              ? `${styles.topEnd} ${styles.topEndAlone}`
              : styles.topEnd
          }
        >
          <LocaleSwitcher className={styles.locales} />
          {/* Once the dossier is sent, the button of the page is the one way back. */}
          {status !== "sent" && (
            <Link
              href="/"
              className={`w-link ${styles.back}`}
              data-arrow="back"
            >
              <ArrowLeft aria-hidden="true" />
              {t("common.back")}
            </Link>
          )}
        </div>
      </div>

      <motion.div
        {...entrance}
        className={status === "sent" ? styles.sentStage : undefined}
      >
        {status !== "sent" && (
          <div className={styles.head}>
            <div>
              <p className={styles.eyebrow}>{t(`form.${variant}.eyebrow`)}</p>
              <h1 className={styles.title}>{t(`form.${variant}.title`)}</h1>
            </div>
            <p className={styles.intro}>{t(`form.${variant}.intro`)}</p>
          </div>
        )}

        {status === "sent" ? (
          <div className={styles.success}>
            <p className={styles.eyebrow}>{t("form.success.eyebrow")}</p>
            <h1 className={styles.title} tabIndex={-1} ref={successTitle}>
              {t("form.success.title")}
            </h1>
            <p className={styles.intro}>{t("form.success.text")}</p>
            <p className={styles.successAction}>
              <Link href="/" className="w-button">
                {t("form.success.back")}
                <ArrowRight aria-hidden="true" />
              </Link>
            </p>
          </div>
        ) : (
          <form
            className={styles.dossier}
            // "post": a send made before the page is ready never puts what was typed in
            // the address.
            method="post"
            onSubmit={handleSubmit}
            noValidate
          >
            {fields.map((spec, index) => {
              // The message of the field chosen at the send carries the alert role: it is read out
              // even when the focus was already there.
              const id = `v2-${spec.name}`;
              const hasError = invalid.has(spec.name);
              const copy = `form.${variant}.fields.${spec.name}`;
              const isMessage = spec.type === "textarea";
              const showCounter =
                isMessage && messageLength >= spec.maxLength * COUNTER_FROM;
              // The message of an error replaces the hint: both give the minimum.
              const showHint = isMessage && (!hasError || showCounter);
              const describedBy =
                [
                  showHint ? `${id}-hint` : null,
                  hasError ? `${id}-error` : null,
                ]
                  .filter(Boolean)
                  .join(" ") || undefined;
              const shared = {
                id,
                name: spec.name,
                autoComplete: spec.autoComplete,
                placeholder: t(`${copy}.placeholder`),
                required: true,
                maxLength: spec.maxLength,
                "aria-invalid": hasError || undefined,
                "aria-describedby": describedBy,
              };
              return (
                <div className={styles.row} key={spec.name}>
                  <span aria-hidden="true" className={styles.num}>
                    0{index + 1}
                  </span>
                  <label htmlFor={id}>{t(`${copy}.label`)}</label>
                  <div className={styles.field}>
                    {isMessage ? (
                      <textarea
                        {...shared}
                        rows={4}
                        onChange={(event) =>
                          handleInput(spec, event.target.value)
                        }
                      />
                    ) : (
                      <input
                        {...shared}
                        type={spec.type}
                        onChange={(event) =>
                          handleInput(spec, event.target.value)
                        }
                      />
                    )}
                    {showHint && (
                      <span className={styles.hint} id={`${id}-hint`}>
                        {!hasError && t("form.hint")}
                        {showCounter && (
                          <span className={styles.counter}>
                            {t("form.counter", {
                              count: messageLength,
                              max: spec.maxLength,
                            })}
                          </span>
                        )}
                      </span>
                    )}
                    {hasError && (
                      <span
                        // A new element at each try: a second send with the same
                        // mistake is read out again.
                        key={attempt}
                        className={styles.fieldError}
                        id={`${id}-error`}
                        role={spec.name === announced ? "alert" : undefined}
                      >
                        <CircleAlert aria-hidden="true" />
                        {fieldError(spec.name)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {sendError ? (
              <p className={styles.error} role="alert">
                <CircleAlert aria-hidden="true" />
                <span>{withMailLink(sendError)}</span>
              </p>
            ) : null}

            <div className={styles.foot}>
              {/* The button is disabled while it sends: this line says so to a screen reader. */}
              <span className={styles.srOnly} role="status">
                {status === "sending" ? t("form.sending") : ""}
              </span>
              <p className={styles.note}>
                {t.rich("form.note", {
                  highlight: (chunks) => <span>{chunks}</span>,
                })}
              </p>
              <button
                ref={submitButton}
                type="submit"
                className={`w-button ${styles.submit}`}
                disabled={status === "sending"}
                aria-busy={status === "sending" || undefined}
              >
                {status === "sending" ? (
                  t("form.sending")
                ) : (
                  <>
                    {t("form.submit")}
                    <ArrowRight aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
            <p className={styles.legal}>
              {t.rich("form.rgpd", {
                privacy: (chunks) => (
                  // A new tab: opening it in place would lose what was typed.
                  <Link href="/legal/privacy" target="_blank" rel="noopener">
                    {chunks}
                    <span className={styles.srOnly}>
                      {" "}
                      ({t("common.newTab")})
                    </span>
                  </Link>
                ),
              })}
            </p>
          </form>
        )}
      </motion.div>
    </main>
  );
}
