/**
 * Products MF specific translations
 */
export interface ProductsTranslations {
    title: string;
    list: string;
    create: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    productCreated: string;
    productUpdated: string;
    productDeleted: string;
    fields: {
        name: string;
        sku: string;
        price: string;
        category: string;
        stock: string;
        description: string;
        status: string;
    };
    categories: {
        electronics: string;
        clothing: string;
        food: string;
        books: string;
        other: string;
    };
    status: {
        available: string;
        outOfStock: string;
        discontinued: string;
    };
}
