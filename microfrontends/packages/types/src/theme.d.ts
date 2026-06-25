export interface ThemeColors {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
    info: string;
}
export interface Theme {
    id: string;
    name: string;
    colors: ThemeColors;
    fonts: {
        body: string;
        heading: string;
        mono: string;
    };
    spacing: {
        small: string;
        medium: string;
        large: string;
    };
    borderRadius: {
        small: string;
        medium: string;
        large: string;
    };
}
export interface IThemeManager {
    getDefaultTheme(): Theme;
    getDarkTheme(): Theme;
    getCurrentTheme(): Theme;
    loadTheme(): Theme;
    saveTheme(theme: Theme): void;
    applyTheme(theme: Theme): void;
    resetToDefault(): void;
}
