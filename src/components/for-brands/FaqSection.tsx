"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { FaqItem } from "@/constants/faq";
import { MOTION } from "@/lib/motion";
import styles from "./FaqSection.module.css";

const VIEWPORT = { once: true, amount: 0.28 } as const;

export function FaqSection() {
  const t = useTranslations("faq");
  const items = t.raw("items") as FaqItem[];
  // Several answers may stay open: opening one never closes another, so the
  // question under the pointer does not move.
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const reduceMotion = useReducedMotion();

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-title">
      <div className={styles.inner}>
        <motion.header
          className={styles.header}
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: MOTION.slow, ease: MOTION.ease }}
        >
          <p className={styles.eyebrow}>{t("eyebrow")}</p>
          <h2 id="faq-title">{t.rich("title", { br: () => <br /> })}</h2>
        </motion.header>

        <div className={styles.list}>
          {items.map((item, index) => (
            <FaqItem
              key={item.q}
              answer={item.a}
              index={index}
              isOpen={open.has(index)}
              question={item.q}
              reduceMotion={Boolean(reduceMotion)}
              onToggle={() => {
                const next = new Set(open);
                if (!next.delete(index)) next.add(index);
                setOpen(next);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

type FaqItemProps = {
  readonly answer: string;
  readonly index: number;
  readonly isOpen: boolean;
  readonly onToggle: () => void;
  readonly question: string;
  readonly reduceMotion: boolean;
};

function FaqItem({
  answer,
  index,
  isOpen,
  onToggle,
  question,
  reduceMotion,
}: FaqItemProps) {
  const panelId = `faq-brands-panel-${index}`;
  const triggerId = `faq-brands-trigger-${index}`;

  return (
    <motion.article
      className={styles.item}
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{
        duration: MOTION.slow,
        delay: reduceMotion ? 0 : index * 0.035,
        ease: MOTION.ease,
      }}
    >
      {/* A heading around each question: a screen reader can walk the list by titles. */}
      <h3 className={styles.heading}>
        <button
          id={triggerId}
          type="button"
          className={styles.trigger}
          aria-controls={isOpen ? panelId : undefined}
          aria-expanded={isOpen}
          onClick={onToggle}
        >
          {/* The number sits on the first line of its question, as in the legal pages. */}
          <span className={styles.label}>
            <span className={styles.number}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className={styles.question}>{question}</span>
          </span>
          <span className={styles.icon} data-open={isOpen}>
            <Plus aria-hidden="true" size={24} />
          </span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={triggerId}
            className={styles.answer}
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={
              reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }
            }
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : MOTION.fast,
              ease: MOTION.ease,
            }}
          >
            <p>{answer}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}
