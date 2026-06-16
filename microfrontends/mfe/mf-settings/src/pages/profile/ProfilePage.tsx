import React from 'react';
import { useSettingsTranslation } from '../../shared/i18n/lib/hooks/useSettingsTranslation';
import { ProfileSection } from '../../widgets/profile-section/ProfileSection';
import { BackButton } from '../../shared/ui/back-button/BackButton';

export const ProfilePage: React.FC = () => {
  const { t } = useSettingsTranslation();

  return (
    <div style={{ padding: '20px' }}>
      <h1>{t('settings:profile')}</h1>
      <BackButton style={{ marginBottom: '20px' }} />
      <ProfileSection />
    </div>
  );
};