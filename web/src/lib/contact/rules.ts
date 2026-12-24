/**
 * Regulile formularului de contact, comune pentru browser și server.
 * Fără Zod aici: fișierul ajunge și în JS-ul paginii, care trebuie să rămână mic.
 */

/** Aceeași expresie ca `z.email()` din Zod 4, ca browserul și serverul să fie de acord. */
export const EMAIL_RE =
  /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;

/** Limitele pe server; câmpurile din formular au aceleași `maxLength`. */
export const LIMITS = { email: 254, name: 100, phone: 40, message: 4000 } as const;

export type ContactInput = {
  email: string;
  name: string;
  phone: string;
  message: string;
  /** câmpul ascuns pe care îl completează doar roboții */
  website: string;
  locale: "ro" | "en";
};

export type ContactResult = { ok: true } | { ok: false; reason: "email" | "send" };
