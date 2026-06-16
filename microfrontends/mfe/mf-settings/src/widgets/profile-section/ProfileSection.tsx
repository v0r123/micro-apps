import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export const ProfileSection: React.FC = () => {
  const { t } = useTranslation(['settings', 'shell']);
  const [formData, setFormData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    bio: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    console.log('Saving profile:', formData);
    alert(t('shell:notifications.saveSuccess'));
  };

  return (
    <div style={{
      background: 'var(--color-surface)',
      padding: '30px',
      borderRadius: 'var(--radius-medium)',
      maxWidth: '800px',
    }}>
      <h2 style={{ marginTop: 0 }}>{t('settings:profile_section.title')}</h2>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>
          {t('settings:profile_section.fields.firstName')}
        </label>
        <input
          type="text"
          value={formData.firstName}
          onChange={(e) => handleChange('firstName', e.target.value)}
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
          {t('settings:profile_section.fields.lastName')}
        </label>
        <input
          type="text"
          value={formData.lastName}
          onChange={(e) => handleChange('lastName', e.target.value)}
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
          {t('settings:profile_section.fields.email')}
        </label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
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
          {t('settings:profile_section.fields.phone')}
        </label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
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
          {t('settings:profile_section.fields.bio')}
        </label>
        <textarea
          value={formData.bio}
          onChange={(e) => handleChange('bio', e.target.value)}
          rows={4}
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-small)',
            fontSize: '14px',
            resize: 'vertical',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
        <button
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
          onClick={handleSave}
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