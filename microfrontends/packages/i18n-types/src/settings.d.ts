/**
 * Settings/Profile MF specific translations
 */
export interface SettingsTranslations {
    title: string;
    profile: string;
    preferences: string;
    security: string;
    notifications: string;
    profile_section: {
        title: string;
        personalInfo: string;
        changePassword: string;
        deleteAccount: string;
        fields: {
            firstName: string;
            lastName: string;
            email: string;
            phone: string;
            avatar: string;
            bio: string;
        };
    };
    preferences_section: {
        title: string;
        language: string;
        theme: string;
        timezone: string;
        dateFormat: string;
        themes: {
            light: string;
            dark: string;
            auto: string;
        };
    };
    security_section: {
        title: string;
        currentPassword: string;
        newPassword: string;
        confirmPassword: string;
        twoFactor: string;
        sessions: string;
    };
}
