"use client";

import { useEffect } from "react";
import Image from "next/image";
import * as Sentry from "@sentry/nextjs";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { OrbLink } from "@/components/navigation/OrbLink";
import styles from "@/components/StatePage.module.css";

/** Public contact address, the one printed in the legal notice. */
const CONTACT_EMAIL = "contact@wafia.fr";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");
  const nav = useTranslations("nav");

  useEffect(() => {
    Sentry.captureException(error);
    if (process.env.NODE_ENV !== "production") {
      console.error(error);
    }
  }, [error]);

  return (
    <>
      <title>{t("error.metaTitle")}</title>
      <meta name="robots" content="noindex, follow" />
      <main id="main-content" className={styles.page}>
        <div className={styles.top}>
          <OrbLink
            href="/"
            className={styles.logo}
            ariaLabel={nav("homeAriaLabel")}
          >
            <Image src="/wafia.svg" alt="" width={104} height={34} priority />
          </OrbLink>
        </div>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>{t("error.eyebrow")}</p>
          <h1 className={styles.title}>{t("error.title")}</h1>
          <p className={styles.text}>{t("error.description")}</p>
          <div className={styles.actions}>
            <button type="button" className="w-button" onClick={() => reset()}>
              {t("error.retry")}
            </button>
            <a href={`mailto:${CONTACT_EMAIL}`} className="w-link">
              {t("error.support")}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
