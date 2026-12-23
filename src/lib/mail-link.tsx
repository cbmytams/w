/** Public contact address, the one printed in the legal notice. */
export const CONTACT_EMAIL = "contact@wafia.fr";

/** A text in which the agency's address becomes a link to write to it. */
export function withMailLink(text: string) {
  const parts = text.split(CONTACT_EMAIL);
  if (parts.length === 1) return text;
  return parts.flatMap((part, index) =>
    index === 0
      ? [part]
      : [
          <a key={index} href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>,
          part,
        ]
  );
}
