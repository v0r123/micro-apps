import { Theme } from "@mfe/types";

const defaultTheme: Theme = {
  id: 'default',
  name: 'Default',
  colors: {
    primary: '#1976d2',
    secondary: '#f50057',
    background: '#ffffff',
    surface: '#f5f5f5',
    text: '#333333',
    textSecondary: '#666666',
    border: '#e0e0e0',
    success: '#4caf50',
    warning: '#ff9800',
    error: '#f44336',
    info: '#2196f3',
  },
  fonts: {
    body: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif',
    heading: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif',
    mono: '"Courier New", Courier, monospace',
  },
  spacing: {
    small: '8px',
    medium: '16px',
    large: '24px',
  },
  borderRadius: {
    small: '4px',
    medium: '8px',
    large: '12px',
  },
};

const darkTheme: Theme = {
  ...defaultTheme,
  id: 'dark',
  name: 'Dark',
  colors: {
    primary: '#90caf9',
    secondary: '#f48fb1',
    background: '#1e1e1e',
    surface: '#2d2d2d',
    text: '#ffffff',
    textSecondary: '#b0b0b0',
    border: '#404040',
    success: '#66bb6a',
    warning: '#ffa726',
    error: '#ef5350',
    info: '#42a5f5',
  },
};

export class ThemeManager {
  private static STORAGE_KEY = 'app_theme';
  private static currentTheme: Theme = defaultTheme;
  
  static getDefaultTheme(): Theme {
    return defaultTheme;
  }
  
  static getDarkTheme(): Theme {
    return darkTheme;
  }
  
  static getCurrentTheme(): Theme {
    return this.currentTheme;
  }
  
  static loadTheme(): Theme {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        this.currentTheme = JSON.parse(saved);
        this.applyTheme(this.currentTheme);
        return this.currentTheme;
      }
    } catch (error) {
      console.error('[ThemeManager] Failed to load theme:', error);
    }
    
    this.applyTheme(defaultTheme);
    return defaultTheme;
  }
  
  static saveTheme(theme: Theme): void {
    this.currentTheme = theme;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(theme));
    this.applyTheme(theme);
    
    // Dispatch event for other components
    window.dispatchEvent(new CustomEvent('theme:changed', { detail: theme }));
  }
  
  static applyTheme(theme: Theme): void {
    const root = document.documentElement;
    
    // Apply CSS variables
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
    
    Object.entries(theme.fonts).forEach(([key, value]) => {
      root.style.setProperty(`--font-${key}`, value);
    });
    
    Object.entries(theme.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value);
    });
    
    Object.entries(theme.borderRadius).forEach(([key, value]) => {
      root.style.setProperty(`--radius-${key}`, value);
    });
  }
  
  static resetToDefault(): void {
    this.saveTheme(defaultTheme);
  }
}