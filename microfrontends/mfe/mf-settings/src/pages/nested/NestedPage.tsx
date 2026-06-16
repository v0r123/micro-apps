import React from 'react';
import { BackButton } from '../../shared/ui/back-button/BackButton';
import { Link } from 'react-router-dom';

export const NestedPage: React.FC = () => {


  return (
    <div style={{ padding: '20px' }}>
      <BackButton style={{ marginBottom: '20px' }} />
      <button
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
        }}
      >
        <Link to="deep">Go deeper</Link>
      </button>
    </div>
  );
};