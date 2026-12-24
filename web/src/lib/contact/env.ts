/** Variabilele fără de care formularul de contact nu poate trimite (docs/SETUP.md, pasul 7). */
const ENV = ["RESEND_API_KEY", "CONTACT_TO", "CONTACT_FROM"] as const;

/** Doar pe server: în browser variabilele astea nu există. */
export const missingContactEnv = () => ENV.filter((k) => !process.env[k]);
