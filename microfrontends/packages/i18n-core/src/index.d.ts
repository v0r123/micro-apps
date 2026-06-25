import { i18n as I_i18n, TypeOptions } from 'i18next';
export interface MfeI18nOptions {
    mfeName: string;
    namespace: keyof TypeOptions['resources'];
    translations: {
        [lng: string]: Record<string, unknown>;
    };
}
export declare const createMfeI18n: (options: MfeI18nOptions) => () => I_i18n | undefined;
