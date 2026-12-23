import { z } from "zod";
import { CONTACT_EMAIL_PATTERN } from "@/lib/validations/contact-fields";
import { ContactFormSchema } from "@/lib/validations/api";

// Addresses a visitor can plausibly type, valid or not.
const SAMPLES = [
  "vous@marque.fr",
  "a@b.co",
  "A_b+c@sub.domain.io",
  "o'neil@x.fr",
  "prenom.nom@marque.example",
  "rené@marque.fr",
  "jean@marque.fr,",
  "jean@marque",
  "x@y",
  "a..b@c.fr",
  ".a@b.fr",
  "a.@b.fr",
  "a@-b.fr",
  "a@b-.fr",
  "a b@c.fr",
  "a@b.c",
  "@marque.fr",
  "jean@@marque.fr",
  "jean@marque..fr",
];

const base = {
  name: "Jeanne Martin",
  company: "Marque",
  message: "Un message assez long pour passer la règle.",
};

describe("contact e-mail rule", () => {
  it("is zod's own e-mail rule", () => {
    const zodEmail = z.string().email();
    for (const sample of SAMPLES) {
      expect([sample, CONTACT_EMAIL_PATTERN.test(sample)]).toEqual([
        sample,
        zodEmail.safeParse(sample).success,
      ]);
    }
  });

  it("gives the form and the API the same answer", () => {
    for (const sample of SAMPLES) {
      expect([sample, CONTACT_EMAIL_PATTERN.test(sample)]).toEqual([
        sample,
        ContactFormSchema.safeParse({ ...base, email: sample }).success,
      ]);
    }
  });

  it("refuses the two addresses the old form rule let through", () => {
    expect(CONTACT_EMAIL_PATTERN.test("rené@marque.fr")).toBe(false);
    expect(CONTACT_EMAIL_PATTERN.test("jean@marque.fr,")).toBe(false);
  });
});
