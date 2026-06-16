// Type augmentation for i18next
import 'i18next';
import { ShellTranslations } from './shell';
import { UsersTranslations } from './users';
import { ProductsTranslations } from './products';
import { SettingsTranslations } from './settings';
import { BaseTranslations } from './base';

declare module 'i18next' {
    interface CustomTypeOptions {
        // Default namespace
        defaultNS: 'shell';
        // Resources type for type checking
        resources: {
            shell: ShellTranslations;
            users: UsersTranslations;
            products: ProductsTranslations;
            settings: SettingsTranslations;
            base: BaseTranslations;
        };
        // Return type
        returnNull: false;
    }
}