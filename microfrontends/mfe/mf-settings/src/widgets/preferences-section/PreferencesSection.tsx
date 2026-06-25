import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Theme, IThemeManager, ThemeColors } from '@mfe/types';

const AVAILABLE_LANGUAGES = ['en', 'ru', 'de'] as const;
type AvailableLanguage = typeof AVAILABLE_LANGUAGES[number];
const LANGUAGE_NAMES: Record<AvailableLanguage, string> = { en: 'English', ru: 'Русский', de: 'Deutsch' };

const PREVIEW_COLORS = ['primary', 'secondary', 'background', 'text'] as const satisfies (keyof ThemeColors)[];

const getThemeManager = (): IThemeManager => (window as any).__THEME_MANAGER__;

const sectionStyle: React.CSSProperties = {
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-medium)',
  padding: '20px 24px',
  marginBottom: '16px',
  background: 'var(--color-surface)',
};

const labelStyle: React.CSSProperties = {
  fontSize: '11px',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--color-textSecondary)',
  marginBottom: '12px',
  display: 'block',
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-small)',
  background: 'var(--color-background)',
  color: 'var(--color-text)',
  fontSize: '14px',
  cursor: 'pointer',
};

export const PreferencesSection: React.FC = () => {
  const { t, i18n } = useTranslation(['settings', 'shell']);
  const [selectedLanguage, setSelectedLanguage] = useState<AvailableLanguage>(i18n.language as AvailableLanguage);
  const [timezone, setTimezone] = useState('UTC');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [currentTheme, setCurrentTheme] = useState<Theme>(() => getThemeManager()?.getCurrentTheme() || {});
  const [editedTheme, setEditedTheme] = useState<Theme>(() => getThemeManager()?.getCurrentTheme() || {});
  const [presetThemes, setPresetThemes] = useState<Theme[]>([]);

  useEffect(() => {
    const tm = getThemeManager();
    if (tm) {
      setPresetThemes([tm.getDefaultTheme(), tm.getDarkTheme()].filter(Boolean));
    }
    const handleThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<Theme>).detail;
      setCurrentTheme(detail);
      setEditedTheme(detail);
    };
    window.addEventListener('theme:changed', handleThemeChange);
    return () => window.removeEventListener('theme:changed', handleThemeChange);
  }, []);

  const handleLanguageChange = (lng: AvailableLanguage) => {
    setSelectedLanguage(lng);
    i18n.changeLanguage(lng);
    localStorage.setItem('i18nextLng', lng);
    window.dispatchEvent(new CustomEvent('language-changed', { detail: { language: lng } }));
  };

  const applyPreset = (theme: Theme) => {
    getThemeManager()?.saveTheme(theme);
    setCurrentTheme(theme);
    setEditedTheme(theme);
  };

  const updateColor = (key: string, value: string) => {
    setEditedTheme(prev => ({ ...prev, colors: { ...prev.colors, [key]: value } }));
  };

  const handleSave = () => {
    const customTheme = { ...editedTheme, id: 'custom', name: 'Custom' };
    getThemeManager()?.saveTheme(customTheme);
    setCurrentTheme(customTheme);
    alert(t('shell:notifications.saveSuccess'));
  };

  const handleReset = () => {
    const tm = getThemeManager();
    if (!tm) return;
    tm.resetToDefault();
    const def = tm.getDefaultTheme();
    setCurrentTheme(def);
    setEditedTheme(def);
  };

  return (
    <div style={{ maxWidth: '800px' }}>

      {/* Language */}
      <div style={sectionStyle}>
        <span style={labelStyle}>{t('settings:preferences_section.language')}</span>
        <select style={selectStyle} value={selectedLanguage} onChange={e => handleLanguageChange(e.target.value as AvailableLanguage)}>
          {AVAILABLE_LANGUAGES.map(lng => <option key={lng} value={lng}>{LANGUAGE_NAMES[lng]}</option>)}
        </select>
      </div>

      {/* Theme presets */}
      <div style={sectionStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ ...labelStyle, marginBottom: 0 }}>{t('settings:preferences_section.theme')}</span>
          <button onClick={handleReset} style={{ padding: '5px 12px', fontSize: '12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-small)', background: 'transparent', color: 'var(--color-textSecondary)', cursor: 'pointer' }}>
            {t('shell:common.reset', 'Reset')}
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {presetThemes.map(theme => (
            <div
              key={theme.id}
              onClick={() => applyPreset(theme)}
              style={{
                border: currentTheme.id === theme.id ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                borderRadius: 'var(--radius-small)',
                padding: '14px 16px',
                cursor: 'pointer',
                background: currentTheme.id === theme.id ? 'var(--color-background)' : 'var(--color-surface)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>{theme.name}</span>
                {currentTheme.id === theme.id && (
                  <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '999px', background: 'var(--color-primary)', color: '#fff', fontWeight: 500 }}>
                    Active
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '5px' }}>
                {PREVIEW_COLORS.map(key => (
                  <div key={key} style={{ flex: 1, height: '24px', borderRadius: '4px', background: theme.colors[key] || '#ccc', border: '1px solid rgba(0,0,0,0.08)' }} title={key} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Color customization */}
      {editedTheme.colors && Object.keys(editedTheme.colors).length > 0 && (
        <div style={sectionStyle}>
          <span style={labelStyle}>Цвета темы</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
            {Object.entries(editedTheme.colors).map(([key, value]) => (
              <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-small)', background: 'var(--color-background)', cursor: 'pointer' }}>
                <input
                  type="color"
                  value={value}
                  onChange={e => updateColor(key, e.target.value)}
                  style={{ width: '28px', height: '28px', padding: 0, border: 'none', borderRadius: '6px', cursor: 'pointer', background: 'transparent' }}
                />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text)', textTransform: 'capitalize' }}>{key}</div>
                  <div style={{ fontSize: '11px', color: 'var(--color-textSecondary)', fontFamily: 'monospace' }}>{value}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Timezone + Date format */}
      <div style={sectionStyle}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <span style={labelStyle}>{t('settings:preferences_section.timezone')}</span>
            <select style={selectStyle} value={timezone} onChange={e => setTimezone(e.target.value)}>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America / New York</option>
              <option value="Europe/London">Europe / London</option>
              <option value="Europe/Moscow">Europe / Moscow</option>
              <option value="Asia/Tokyo">Asia / Tokyo</option>
            </select>
          </div>
          <div>
            <span style={labelStyle}>{t('settings:preferences_section.dateFormat')}</span>
            <select style={selectStyle} value={dateFormat} onChange={e => setDateFormat(e.target.value)}>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '4px' }}>
        <button style={{ padding: '9px 20px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-small)', background: 'var(--color-surface)', cursor: 'pointer', fontSize: '14px' }}>
          {t('shell:common.cancel')}
        </button>
        <button onClick={handleSave} style={{ padding: '9px 20px', border: 'none', borderRadius: 'var(--radius-small)', background: 'var(--color-primary)', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 600 }}>
          {t('shell:common.save')}
        </button>
      </div>
    </div>
  );
};