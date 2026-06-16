import React from 'react';
import { useTranslation } from 'react-i18next';
import { AVAILABLE_LANGUAGES, LANGUAGE_NAMES, changeLanguage, AvailableLanguage } from '../../shared/i18n/config';

export const LanguageSelector: React.FC = () => {
  const { t, i18n } = useTranslation('shell');
  const currentLanguage = i18n.language as AvailableLanguage;

  const handleLanguageChange = (lng: AvailableLanguage) => {
    changeLanguage(lng);
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <select
        value={currentLanguage}
        onChange={(e) => handleLanguageChange(e.target.value as AvailableLanguage)}
        style={{
          padding: '8px 12px',
          borderRadius: 'var(--radius-small)',
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          color: 'var(--color-text)',
          cursor: 'pointer',
          fontSize: '14px',
        }}
      >
        {AVAILABLE_LANGUAGES.map((lng) => (
          <option key={lng} value={lng}>
            {LANGUAGE_NAMES[lng]}
          </option>
        ))}
      </select>
    </div>
  );
};