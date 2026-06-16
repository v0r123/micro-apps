import React from 'react';
import { useSettingsTranslation } from '../../shared/i18n/lib/hooks/useSettingsTranslation';
import { SecuritySection } from '../../widgets/security-section/SecuritySection';
import { BackButton } from '../../shared/ui/back-button/BackButton';

export const SecurityPage: React.FC = () => {
  const { t } = useSettingsTranslation();

  return (
    <div style={{ padding: '20px' }}>
      <h1>{t('settings:security')}</h1>
      <BackButton style={{ marginBottom: '20px' }} />
      <SecuritySection />
    </div>
  );
};