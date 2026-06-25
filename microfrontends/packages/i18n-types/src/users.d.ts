/**
 * Users MF specific translations
 */
export interface UsersTranslations {
    title: string;
    list: string;
    create: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    userCreated: string;
    userUpdated: string;
    userDeleted: string;
    fields: {
        name: string;
        email: string;
        role: string;
        status: string;
        createdAt: string;
        lastLogin: string;
    };
    roles: {
        admin: string;
        user: string;
        manager: string;
        guest: string;
    };
    status: {
        active: string;
        inactive: string;
        pending: string;
        blocked: string;
    };
}
