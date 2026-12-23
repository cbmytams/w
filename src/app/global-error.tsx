"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

/**
 * Replaces the root layout, so it has no NextIntlClientProvider and no locale:
 * the copy is deliberately language-neutral (brand title) plus a short
 * bilingual FR/EN message, not next-intl.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="fr">
      <head>
        <title>wafia</title>
        <meta name="robots" content="noindex, follow" />
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          padding: "0 7vw",
          background: "#f5f5f2",
          color: "#19201e",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main id="main-content" style={{ maxWidth: "34rem" }}>
          <h1 style={{ margin: 0, fontSize: "2rem", fontWeight: 600 }}>
            wafia
          </h1>
          <p
            lang="fr"
            style={{ margin: "1.25rem 0 0", fontSize: "17px", lineHeight: 1.6 }}
          >
            Une erreur inattendue est survenue. Réessayez ou revenez plus tard.
          </p>
          <p
            lang="en"
            style={{
              margin: "0.5rem 0 0",
              fontSize: "17px",
              lineHeight: 1.6,
              color: "#6c706b",
            }}
          >
            An unexpected error occurred. Try again or come back later.
          </p>
          {process.env.NODE_ENV !== "production" && (
            <pre
              style={{
                margin: "1.5rem 0 0",
                padding: "12px 0",
                borderTop: "1px solid #19201e24",
                fontSize: "13px",
                overflow: "auto",
              }}
            >
              {error.message}
            </pre>
          )}
          <button
            onClick={reset}
            style={{
              marginTop: "2rem",
              minHeight: "52px",
              padding: "0 22px",
              border: 0,
              background: "#19201e",
              color: "#f5f5f2",
              font: "600 15px/1.2 system-ui, sans-serif",
              cursor: "pointer",
            }}
          >
            <span lang="fr">Réessayer</span>
            <span aria-hidden="true">&nbsp;/&nbsp;</span>
            <span lang="en">Try again</span>
          </button>
        </main>
      </body>
    </html>
  );
}
