import { isValidElement } from "react";
import { CONTACT_EMAIL, withMailLink } from "@/lib/mail-link";

describe("withMailLink", () => {
  it("leaves a text without the address as it is", () => {
    expect(withMailLink("Paris, France")).toBe("Paris, France");
  });

  it("turns the address into a link and keeps the text around it", () => {
    const parts = withMailLink(`Écrivez-nous à ${CONTACT_EMAIL}.`);
    expect(Array.isArray(parts)).toBe(true);
    const [before, link, after] = parts as unknown[];
    expect(before).toBe("Écrivez-nous à ");
    expect(after).toBe(".");
    expect(isValidElement(link)).toBe(true);
    const { href, children } = (
      link as { props: { href: string; children: string } }
    ).props;
    expect(href).toBe(`mailto:${CONTACT_EMAIL}`);
    expect(children).toBe(CONTACT_EMAIL);
  });

  it("links every occurrence", () => {
    const parts = withMailLink(
      `${CONTACT_EMAIL} ou ${CONTACT_EMAIL}`
    ) as unknown[];
    expect(parts.filter((part) => isValidElement(part))).toHaveLength(2);
    expect(parts.filter((part) => typeof part === "string")).toEqual([
      "",
      " ou ",
      "",
    ]);
  });
});
