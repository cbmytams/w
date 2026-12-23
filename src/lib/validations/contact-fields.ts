/**
 * The e-mail rule of the contact form, shared by the browser and the API.
 *
 * It is the default pattern of zod's `.email()` (zod 4), written without the
 * escapes a character class does not need. The form checks it before sending
 * and the API schema applies the very same expression, so an address the form
 * accepts is never refused by the server. A test compares it with zod.
 */
export const CONTACT_EMAIL_PATTERN =
  /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;
