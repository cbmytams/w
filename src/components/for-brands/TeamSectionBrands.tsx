"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  BRAND_TEAM_PROFILES,
  type BrandTeamProfileCopy,
} from "@/components/for-brands/brand-team-content";
import { BrandTeamDrawer } from "@/components/for-brands/BrandTeamDrawer";
import { MOTION } from "@/lib/motion";
import styles from "./TeamSectionBrands.module.css";

const VIEWPORT = { once: true, amount: 0.25 } as const;

export function TeamSectionBrands() {
  const t = useTranslations("team");
  const profileCopy = t.raw("profiles") as BrandTeamProfileCopy[];
  const br = { br: () => <br /> };
  const [isOpen, setIsOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <section id="team" className={styles.section} aria-labelledby="team-title">
      <div className={styles.inner}>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: MOTION.slow, ease: MOTION.ease }}
        >
          <p className={styles.eyebrow}>{t("section.eyebrow")}</p>
          <h2 id="team-title" className={styles.title}>
            {t.rich("section.title", br)}
          </h2>
          <p className={styles.body}>{t("section.body")}</p>
          <button
            type="button"
            className={`w-link ${styles.discover}`}
            onClick={() => setIsOpen(true)}
            aria-haspopup="dialog"
          >
            {t("section.discover")}
            <ArrowRight aria-hidden="true" />
          </button>
        </motion.div>

        <div
          className={styles.portraits}
          role="group"
          aria-label={t("section.portraitsAria")}
        >
          {BRAND_TEAM_PROFILES.map((profile, index) => (
            <motion.button
              type="button"
              key={profile.id}
              className={styles.portrait}
              onClick={() => setIsOpen(true)}
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{
                duration: MOTION.slow,
                delay: reduceMotion ? 0 : 0.1 + index * 0.1,
                ease: MOTION.ease,
              }}
            >
              <span className={styles.portraitMedia}>
                <Image
                  src={profile.image}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 43vw, (max-width: 1100px) 28vw, 19vw"
                  className={styles.portraitImage}
                />
              </span>
              <span className={styles.name}>{profile.name}</span>
              <span className={styles.role}>{profileCopy[index].role}</span>
            </motion.button>
          ))}
        </div>

        <motion.aside
          className={styles.note}
          aria-label={t("section.noteAria")}
          initial={reduceMotion ? false : { opacity: 0, x: 16, rotate: 1 }}
          animate={reduceMotion ? { opacity: 1, x: 0, rotate: -2 } : undefined}
          whileInView={
            reduceMotion ? undefined : { opacity: 1, x: 0, rotate: -2 }
          }
          viewport={VIEWPORT}
          transition={{
            duration: MOTION.slow,
            delay: reduceMotion ? 0 : 0.24,
            ease: MOTION.ease,
          }}
        >
          {t.rich("section.note", br)}
          <span aria-hidden="true" />
        </motion.aside>
      </div>

      <BrandTeamDrawer open={isOpen} onClose={() => setIsOpen(false)} />
    </section>
  );
}
