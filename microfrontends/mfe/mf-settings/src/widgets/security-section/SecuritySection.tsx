import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export const SecuritySection: React.FC = () => {
  const { t } = useTranslation(['settings', 'shell']);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  const handlePasswordChange = () => {
    if (passwords.new !== passwords.confirm) {
      alert(t('shell:validation.passwordMismatch'));
      return;
    }
    
    console.log('Changing password...');
    alert(t('shell:notifications.updateSuccess'));
    setPasswords({ current: '', new: '', confirm: '' });
  };

  return (
    <div style={{
      background: 'var(--color-surface)',
      padding: '30px',
      borderRadius: 'var(--radius-medium)',
      maxWidth: '800px',
    }}>
      <h2 style={{ marginTop: 0 }}>{t('settings:security_section.title')}</h2>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
          {t('settings:security_section.currentPassword')}
        </label>
        <input
          type="password"
          value={passwords.current}
          onChange={(e) => setPasswords(prev => ({ ...prev, current: e.target.value }))}
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-small)',
            fontSize: '14px',
          }}
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
          {t('settings:security_section.newPassword')}
        </label>
        <input
          type="password"
          value={passwords.new}
          onChange={(e) => setPasswords(prev => ({ ...prev, new: e.target.value }))}
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-small)',
            fontSize: '14px',
          }}
        />
      </div>

      <div style={{ marginBottom: '30px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
          {t('settings:security_section.confirmPassword')}
        </label>
        <input
          type="password"
          value={passwords.confirm}
          onChange={(e) => setPasswords(prev => ({ ...prev, confirm: e.target.value }))}
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-small)',
            fontSize: '14px',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
        <button
          onClick={() => setPasswords({ current: '', new: '', confirm: '' })}
          style={{
            padding: '12px 24px',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-small)',
            background: 'var(--color-surface)',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          {t('shell:common.cancel')}
        </button>
        <button
          onClick={handlePasswordChange}
          style={{
            padding: '12px 24px',
            //border: 'none',
            borderRadius: 'var(--radius-small)',
            background: 'var(--color-primary)',
            color: 'white',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          {t('shell:common.save')}
        </button>
      </div>
    </div>
  );
};