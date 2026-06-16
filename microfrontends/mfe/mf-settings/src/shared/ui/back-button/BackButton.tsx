import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSettingsTranslation } from '../../../shared/i18n/lib/hooks/useSettingsTranslation';

interface Props {
  fallbackPath?: string;
  style?: React.CSSProperties;
}

export const BackButton: React.FC<Props> = ({
  fallbackPath = '/settings',
  style = {}
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useSettingsTranslation();

  const handleBack = () => {
    const pathParts = location.pathname.split('/').filter(Boolean);

    if (pathParts.length <= 1) {
      navigate(fallbackPath);
    } else {
      pathParts.pop();
      const parentPath = '/' + pathParts.join('/');
      navigate(parentPath);
    }
  };

  return (
    <button
      onClick={handleBack}
      style={{
        padding: '8px 16px',
        background: 'transparent',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-small)',
        cursor: 'pointer',
        fontSize: '14px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        color: 'var(--color-text)',
        ...style,
      }}
    >
      <span>←</span>
      <span>{t('shell:common.back')}</span>
    </button>
  );
};