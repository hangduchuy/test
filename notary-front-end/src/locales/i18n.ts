import type { InitOptions } from 'i18next';
import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTransaction from 'locales/en/translation.json';
import { initReactI18next } from 'react-i18next';

export const resources = {
  en: {
    translation: enTransaction,
  },
} as const;

const initOptions: InitOptions = {
  resources,
  fallbackLng: 'en' satisfies keyof Pick<typeof resources, 'en'>,
};

i18next
  // detect user language
  // learn more: https://github.com/i18next/i18next-browser-languageDetector
  .use(LanguageDetector)
  // pass the i18n instance to react-i18next.
  .use(initReactI18next)
  // for all options read: https://www.i18next.com/overview/configuration-options
  .init(initOptions);

export default i18next;
