import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ProfileSection } from '../../widgets/profile-section/ProfileSection';
import { PreferencesSection } from '../../widgets/preferences-section/PreferencesSection';
import { SecuritySection } from '../../widgets/security-section/SecuritySection';
import { useSettingsTranslation } from '../../shared/i18n/lib/hooks/useSettingsTranslation';

export const SettingsPage: React.FC = () => {
  const { t } = useSettingsTranslation();
  const location = useLocation();


  // Определяем активную секцию на основе пути
  const getActiveSection = () => {
    if (location.pathname === '/settings' || location.pathname === '/settings/') {
      return 'profile';
    }
    if (location.pathname.includes('/preferences')) return 'preferences';
    if (location.pathname.includes('/security')) return 'security';
    if (location.pathname.includes('/notifications')) return 'notifications';
    return 'profile';
  };

  const activeSection = getActiveSection();

  return (
    <div style={{ padding: '20px' }}>
      <h1>{t('settings:title')}</h1>
      {/* Tabs Navigation */}
      <div style={{
        display: 'flex',
        gap: '10px',
        borderBottom: '2px solid var(--color-border)',
        marginBottom: '30px',
      }}>
        <Link
          to="/settings"
          style={{
            padding: '12px 24px',
            background: activeSection === 'profile' ? 'var(--color-primary)' : 'transparent',
            color: activeSection === 'profile' ? 'white' : 'var(--color-text)',
            //border: 'none',
            borderRadius: 'var(--radius-small) var(--radius-small) 0 0',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '16px',
          }}
        >
          {t('settings:profile')}
        </Link>

        <Link
          to="/settings/preferences"
          style={{
            padding: '12px 24px',
            background: activeSection === 'preferences' ? 'var(--color-primary)' : 'transparent',
            color: activeSection === 'preferences' ? 'white' : 'var(--color-text)',
            //border: 'none',
            borderRadius: 'var(--radius-small) var(--radius-small) 0 0',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '16px',
          }}
        >
          {t('settings:preferences')}
        </Link>

        <Link
          to="/settings/security"
          style={{
            padding: '12px 24px',
            background: activeSection === 'security' ? 'var(--color-primary)' : 'transparent',
            color: activeSection === 'security' ? 'white' : 'var(--color-text)',
            //border: 'none',
            borderRadius: 'var(--radius-small) var(--radius-small) 0 0',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '16px',
          }}
        >
          {t('settings:security')}
        </Link>

        <Link
          to="/settings/nested"
          style={{
            padding: '12px 24px',
            background: activeSection === 'notifications' ? 'var(--color-primary)' : 'transparent',
            color: activeSection === 'notifications' ? 'white' : 'var(--color-text)',
            //border: 'none',
            borderRadius: 'var(--radius-small) var(--radius-small) 0 0',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '16px',
          }}
        >
          Nested
        </Link>
      </div>

      {/* Content based on active section */}
      {activeSection === 'profile' && <ProfileSection />}
      {activeSection === 'preferences' && <PreferencesSection />}
      {activeSection === 'security' && <SecuritySection />}
      {activeSection === 'notifications' && (
        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-textSecondary)' }}>
          {t('shell:common.loading')}...
        </div>
      )}
    </div>
  );
};