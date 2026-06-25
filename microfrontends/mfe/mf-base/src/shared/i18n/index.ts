import { createMfeI18n } from '@mfe/i18n-core';

import enSettings from './locales/en/base.json';

export const initializeSettingsI18n = createMfeI18n({
  mfeName: 'mfBase',
  namespace: 'base',
  translations: {
    en: enSettings
  },
});

export default initializeSettingsI18n;