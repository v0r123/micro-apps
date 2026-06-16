import { useTranslation } from 'react-i18next';

/**
 * Хук для переводов Settings MF с явными namespace
 */
export const useSettingsTranslation = () => {
    const namespaces = ['settings', 'shell'] as const;
    const result = useTranslation(namespaces);

    return result;
};