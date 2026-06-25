/**
 * Shell translations (shared across all MFs)
 */
export interface ShellTranslations {
    common: {
        loading: string;
        error: string;
        success: string;
        cancel: string;
        save: string;
        delete: string;
        edit: string;
        create: string;
        search: string;
        filter: string;
        actions: string;
        confirm: string;
        close: string;
        back: string;
        next: string;
        previous: string;
        submit: string;
        reset: string;
    };
    navigation: {
        home: string;
        users: string;
        products: string;
        plugins: string;
        settings: string;
        profile: string;
        logout: string;
        notFound: string;
    };
    auth: {
        login: string;
        logout: string;
        username: string;
        password: string;
        rememberMe: string;
        forgotPassword: string;
        welcomeBack: string;
        loginError: string;
    };
    notifications: {
        success: string;
        error: string;
        warning: string;
        info: string;
        saveSuccess: string;
        deleteSuccess: string;
        updateSuccess: string;
        genericError: string;
    };
    validation: {
        required: string;
        invalidEmail: string;
        minLength: string;
        maxLength: string;
        passwordMismatch: string;
    };
    language: {
        select: string;
        english: string;
        russian: string;
        german: string;
    };
    header: {
        title: string;
        userMenu: string;
    };
    footer: {
        copyright: string;
        version: string;
    };
}
export type ShellTranslationKey = keyof ShellTranslations;
