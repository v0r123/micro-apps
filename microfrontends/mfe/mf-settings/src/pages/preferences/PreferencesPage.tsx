import React from 'react';
import { useSettingsTranslation } from '../../shared/i18n/lib/hooks/useSettingsTranslation';
import { PreferencesSection } from '../../widgets/preferences-section/PreferencesSection';
import { BackButton } from '../../shared/ui/back-button/BackButton';

export const PreferencesPage: React.FC = () => {
  const { t } = useSettingsTranslation();

  return (
    <div style={{ padding: '20px' }}>
      <h1>{t('settings:preferences')}</h1>
      <BackButton style={{ marginBottom: '20px' }} />
      <PreferencesSection />
    </div>
  );
};