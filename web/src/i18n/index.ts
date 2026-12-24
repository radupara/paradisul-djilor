import ro from "./ro.json";
import en from "./en.json";

export type Locale = "ro" | "en";
export type Dictionary = typeof ro;

export const dictionaries: Record<Locale, Dictionary> = { ro, en };
export const defaultLocale: Locale = "ro";
