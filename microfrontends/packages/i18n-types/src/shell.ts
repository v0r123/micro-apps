/**
 * Shell translations (shared across all MFs)
 */
export interface ShellTranslations {
  // Common UI elements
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

  // Navigation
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

  // Authentication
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

  // Notifications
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

  // Validation
  validation: {
    required: string;
    invalidEmail: string;
    minLength: string;
    maxLength: string;
    passwordMismatch: string;
  };

  // Language selector
  language: {
    select: string;
    english: string;
    russian: string;
    german: string;
  };

  // Header
  header: {
    title: string;
    userMenu: string;
  };

  // Footer
  footer: {
    copyright: string;
    version: string;
  };
}

export type ShellTranslationKey = keyof ShellTranslations;