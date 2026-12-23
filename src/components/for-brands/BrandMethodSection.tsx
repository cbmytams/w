"use client";

import { useRef } from "react";
import { motion, useInView, type Transition } from "framer-motion";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { MOTION } from "@/lib/motion";
import styles from "./BrandMethodSection.module.css";

type MethodStep = {
  title: string;
  description: string;
};

const SWEEP = 1.8;
const DIM = 0.5;
const MUTED = "#6c706b";
const INK = "#19201e";
const EASE = MOTION.ease;

// The dot of the rail. The page transition blocks `initial` on first mount, so
// the resting state is also given to `animate`: without it the dot stayed in
// view at the start of the rail and never moved. Four keyframes, to match the
// four `times` of the transition.
const DOT_REST_X = { left: "0%", opacity: 0 };
const DOT_RUN_X = { left: ["0%", "5%", "95%", "100%"], opacity: [0, 1, 1, 0] };
const DOT_REST_Y = { top: "0%", opacity: 0 };
const DOT_RUN_Y = { top: ["0%", "5%", "95%", "100%"], opacity: [0, 1, 1, 0] };

// With reduced motion the step only fades in: it does not rise.
const stepVariants = {
  idle: ({ still }: StepMotion) => ({ opacity: DIM, y: still ? 0 : 8 }),
  lit: ({ delay }: StepMotion) => ({
    opacity: 1,
    y: 0,
    transition: { delay, duration: MOTION.slow, ease: EASE },
  }),
};

type StepMotion = { delay: number; still: boolean };

const numberVariants = {
  idle: { color: MUTED },
  lit: (delay: number) => ({
    color: INK,
    transition: { delay, duration: MOTION.slow },
  }),
};

function LitStep({
  step,
  index,
  total,
  lit,
  still,
}: {
  step: MethodStep;
  index: number;
  total: number;
  lit: boolean;
  still: boolean;
}) {
  // The rail reaches each column at (index / total) * SWEEP; the step lights
  // just behind it. With reduced motion nothing travels: the five steps fade in together.
  const delay = still ? 0 : 0.15 + (index / total) * SWEEP;

  return (
    <li className={styles.step}>
      <motion.div
        className={styles.stepInner}
        variants={stepVariants}
        custom={{ delay, still }}
        initial="idle"
        animate={lit ? "lit" : "idle"}
      >
        <div className={styles.marker} aria-hidden="true">
          <motion.span
            className={styles.number}
            variants={numberVariants}
            custom={delay}
          >
            {String(index + 1).padStart(2, "0")}
          </motion.span>
          {/* A mark between two steps: the last one has none. */}
          {index < total - 1 && (
            <span className={styles.connector}>
              <ArrowRight size={16} />
            </span>
          )}
        </div>
        <div className={styles.copy}>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </div>
      </motion.div>
    </li>
  );
}

export function BrandMethodSection() {
  const t = useTranslations("method");
  const steps = t.raw("steps") as MethodStep[];
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  // Time-based, played once on arrival: it shows however the section is
  // reached (scroll, nav anchor, reload). Reduced motion keeps the fades only:
  // the rail is full at once, the travelling dot and the lift are dropped.
  const lit = useInView(sectionRef, { once: true, amount: 0.3 });
  const sweep: Transition = reduceMotion
    ? { duration: 0 }
    : { duration: SWEEP, ease: "linear" };
  const dot: Transition = {
    duration: SWEEP,
    ease: "linear",
    times: [0, 0.05, 0.95, 1],
  };

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="brand-method-title"
      data-nav-tone="light"
      className={styles.section}
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id="brand-method-title">{t("title")}</h2>
          <p>{t("subtitle")}</p>
        </header>
        <div className={styles.rail} aria-hidden="true">
          <motion.span
            className={styles.line}
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{
              clipPath: lit ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
            }}
            transition={sweep}
          />
          {!reduceMotion && (
            <motion.i
              className={styles.head}
              initial={DOT_REST_X}
              animate={lit ? DOT_RUN_X : DOT_REST_X}
              transition={dot}
            />
          )}
        </div>
        <div className={styles.trackArea}>
          <div className={styles.railV} aria-hidden="true">
            <motion.span
              className={styles.lineV}
              initial={{ clipPath: "inset(0 0 100% 0)" }}
              animate={{
                clipPath: lit ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
              }}
              transition={sweep}
            />
            {!reduceMotion && (
              <motion.i
                className={styles.headV}
                initial={DOT_REST_Y}
                animate={lit ? DOT_RUN_Y : DOT_REST_Y}
                transition={dot}
              />
            )}
          </div>
          <ol className={styles.steps}>
            {steps.map((step, index) => (
              <LitStep
                key={step.title}
                step={step}
                index={index}
                total={steps.length}
                lit={lit}
                still={Boolean(reduceMotion)}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
