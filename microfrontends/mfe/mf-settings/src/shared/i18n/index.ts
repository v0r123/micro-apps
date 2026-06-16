import { createMfeI18n } from '@mdm/i18n-core';

import enSettings from './locales/en/settings.json';
import ruSettings from './locales/ru/settings.json';
import deSettings from './locales/de/settings.json';

export const initializeSettingsI18n = createMfeI18n({
  mfeName: 'mfSettings',
  namespace: 'settings',
  translations: {
    en: enSettings,
    ru: ruSettings,
    de: deSettings,
  },
});

export default initializeSettingsI18n;