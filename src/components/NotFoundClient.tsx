"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { OrbLink } from "@/components/navigation/OrbLink";
import styles from "./StatePage.module.css";

export default function NotFoundClient() {
  const t = useTranslations("errors");
  const nav = useTranslations("nav");

  return (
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
        <p className={styles.eyebrow}>404</p>
        <h1 className={styles.title}>{t("notFound.title")}</h1>
        <p className={styles.text}>{t("notFound.description")}</p>
        <div className={styles.actions}>
          <OrbLink href="/" className="w-button">
            {t("notFound.home")}
            <ArrowRight aria-hidden="true" />
          </OrbLink>
          <OrbLink href="/contact/brands" className="w-link">
            {t("notFound.contact")}
            <ArrowRight aria-hidden="true" />
          </OrbLink>
        </div>
      </div>
    </main>
  );
}
