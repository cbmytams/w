"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type SVGProps,
} from "react";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./BasicFitShowcase.module.css";

// The "save data" preference of the browser does not change during a visit.
const subscribeNever = () => () => {};
const readSaveData = () =>
  Boolean(
    (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData
  );
const noSaveData = () => false;

type Preview = {
  readonly id: string;
  readonly talent: string;
  readonly handle: string;
  readonly platform: string;
  readonly avatar: string;
  readonly poster: string;
  readonly video: string;
  readonly href: string;
};

const previews: readonly Preview[] = [
  {
    id: "redha",
    talent: "Redha",
    handle: "@redhajr",
    platform: "TikTok",
    avatar: "/images/talents/basic-fit/redha.jpeg",
    video: "/studio/krh/basic-fit-redha-preview-540.mp4",
    poster: "/studio/krh/basic-fit-redha-poster-540.webp",
    href: "https://www.tiktok.com/@redhajr",
  },
  {
    id: "noah",
    talent: "Noah",
    handle: "@noah_sgds",
    platform: "TikTok",
    avatar: "/images/talents/basic-fit/noah.jpeg",
    video: "/studio/krh/noah-basic-fit-preview-540.mp4",
    poster: "/studio/krh/noah-basic-fit-poster-540.webp",
    href: "https://www.tiktok.com/@noah_sgds",
  },
  {
    id: "ana",
    talent: "Ana",
    handle: "@ana.hnf",
    platform: "TikTok",
    avatar: "/images/talents/basic-fit/ana.jpeg",
    video: "/studio/krh/ana-basic-fit-preview-540.mp4",
    poster: "/studio/krh/ana-basic-fit-poster-540.webp",
    href: "https://www.tiktok.com/@ana.hnf",
  },
  {
    id: "shayna",
    talent: "Shayna",
    handle: "@shaynapropagandeclub",
    platform: "TikTok",
    avatar: "/images/talents/basic-fit/shayna.jpeg",
    video: "/studio/krh/shayna-basic-fit-preview-540.mp4",
    poster: "/studio/krh/shayna-basic-fit-poster-540.webp",
    href: "https://www.tiktok.com/@shaynapropagandeclub",
  },
];

type BasicFitShowcaseProps = {
  /** Receives the button that was pressed: the focus goes back to it when the window closes. */
  readonly onOpen: (from: HTMLButtonElement) => void;
};

export const BasicFitShowcase = forwardRef<HTMLElement, BasicFitShowcaseProps>(
  function BasicFitShowcase({ onOpen }, ref) {
    const t = useTranslations("cases");
    const services = t.raw("showcase.services") as string[];
    const previewCopy = t.raw("showcase.previews") as Array<{
      followers: string;
    }>;
    const rail = useRef<HTMLDivElement | null>(null);
    // One clip plays at a time: the one under the pointer or the keyboard focus,
    // otherwise the one most in view. The visitor can pause all of them.
    const [active, setActive] = useState(0);
    const [inView, setInView] = useState(false);
    // Paused from the start with reduced motion or data saving; the visitor's own
    // choice on the button then takes over.
    const reduceMotion = useReducedMotion();
    const saveData = useSyncExternalStore(
      subscribeNever,
      readSaveData,
      noSaveData
    );
    const [choice, setChoice] = useState<boolean | null>(null);
    const paused = choice ?? Boolean(reduceMotion || saveData);

    useEffect(() => {
      const node = rail.current;
      if (!node) return;
      const visibility = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { threshold: 0.35 }
      );
      visibility.observe(node);
      // On a phone the strip scrolls sideways: the leftmost tile in view becomes the active one.
      const inView = new Set<number>();
      const centred = new IntersectionObserver(
        (entries) => {
          if (node.scrollWidth <= node.clientWidth + 1) return;
          // The observer only reports the tiles that changed: the whole list of
          // tiles in view is kept, and the leftmost one plays.
          const tiles = Array.from(node.children);
          for (const entry of entries) {
            const index = tiles.indexOf(entry.target);
            if (index < 0) continue;
            if (entry.isIntersecting) inView.add(index);
            else inView.delete(index);
          }
          if (inView.size > 0) setActive(Math.min(...inView));
        },
        { root: node, threshold: 0.75 }
      );
      Array.from(node.children).forEach((child) => centred.observe(child));
      return () => {
        visibility.disconnect();
        centred.disconnect();
      };
    }, []);

    return (
      <article ref={ref} className={styles.case} data-nav-tone="light">
        <div className={styles.kicker}>
          <span>{t("showcase.kicker")}</span>
          <i />
          <span>{t("showcase.previewCount", { count: previews.length })}</span>
          <button
            type="button"
            className={`w-icon-button ${styles.toggle}`}
            onClick={() => setChoice(!paused)}
            aria-label={paused ? t("showcase.play") : t("showcase.pause")}
            title={paused ? t("showcase.play") : t("showcase.pause")}
          >
            {paused ? (
              <Play className={styles.play} size={18} aria-hidden="true" />
            ) : (
              <Pause size={18} aria-hidden="true" />
            )}
          </button>
        </div>

        <div className={styles.layout}>
          <div className={styles.copy}>
            <h3 className="sr-only">{t("showcase.heading")}</h3>
            <div className={styles.brandLogo} aria-hidden="true">
              <Image
                src="/logos/official/basic-fit-orange.png"
                alt=""
                fill
                sizes="(max-width: 760px) 250px, 360px"
              />
            </div>
            <p className={styles.title}>{t("showcase.title")}</p>
            <p className={styles.description}>{t("showcase.description")}</p>
            <button
              className={`w-button ${styles.cta}`}
              onClick={(event) => onOpen(event.currentTarget)}
              aria-haspopup="dialog"
              aria-label={t("showcase.ctaAria")}
            >
              {t("viewCase")}
              <ArrowRight aria-hidden="true" />
            </button>
          </div>

          <div
            ref={rail}
            className={styles.previewRail}
            role="group"
            aria-label={t("showcase.railAria")}
          >
            {previews.map((preview, index) => (
              <PreviewCard
                key={preview.id}
                preview={preview}
                followers={previewCopy[index].followers}
                playing={inView && !paused && active === index}
                onActivate={() => setActive(index)}
                onRefused={() => setChoice(true)}
              />
            ))}
          </div>
        </div>

        <div className={styles.footer}>
          {services.map((service) => (
            <span key={service}>{service}</span>
          ))}
          <small>{t("showcase.tagline")}</small>
        </div>
      </article>
    );
  }
);

function PreviewCard({
  preview,
  followers,
  playing,
  onActivate,
  onRefused,
}: {
  readonly preview: Preview;
  readonly followers: string;
  readonly playing: boolean;
  readonly onActivate: () => void;
  readonly onRefused: () => void;
}) {
  const t = useTranslations("cases");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const followersLabel = t("showcase.followersLabel", { followers });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing)
      video.play().catch((error: unknown) => {
        // The browser refuses to start a clip on its own (battery saver, a
        // setting): the button then shows "play", not "pause".
        if (error instanceof DOMException && error.name === "NotAllowedError")
          onRefused();
      });
    else video.pause();
    // onRefused only sets a state: it does not need to restart the effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  return (
    <a
      className={styles.previewCard}
      href={preview.href}
      target="_blank"
      rel="noreferrer"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onActivate();
      }}
      onFocus={onActivate}
      aria-label={`${t("showcase.profileAria", { handle: preview.handle, talent: preview.talent })}, ${followersLabel} (${t("showcase.newTab")})`}
    >
      <video
        ref={videoRef}
        className={styles.video}
        src={preview.video}
        poster={preview.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      />
      <span className={styles.external} aria-hidden="true">
        <ArrowUpRight size={18} />
      </span>
      <span className={styles.creator}>
        <span className={styles.avatar}>
          <Image
            src={preview.avatar}
            alt=""
            width={48}
            height={48}
            sizes="48px"
          />
        </span>
        <span className={styles.platform}>
          <TikTokLogo aria-hidden="true" />
          <span>
            <strong>{preview.platform}</strong> <em>{followersLabel}</em>
          </span>
        </span>
      </span>
    </a>
  );
}

function TikTokLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" focusable="false" {...props}>
      <path
        fill="currentColor"
        d="M16.63 5.15a6.26 6.26 0 0 0 3.65 1.18v3.23a9.4 9.4 0 0 1-3.66-.76v6.39a6.03 6.03 0 1 1-6.03-6.03c.43 0 .85.05 1.25.14v3.34a2.8 2.8 0 1 0 1.95 2.67V2.77h2.84v2.38Z"
      />
    </svg>
  );
}
