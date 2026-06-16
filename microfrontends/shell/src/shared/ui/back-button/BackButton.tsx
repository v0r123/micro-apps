import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface Props {
  fallbackPath?: string;
  style?: React.CSSProperties;
}

export const BackButton: React.FC<Props> = ({ 
  fallbackPath = '/',
  style = {}
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation('shell');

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
      <span>{t('common.back')}</span>
    </button>
  );
};