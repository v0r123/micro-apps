export interface RouteDefinition {
    path: string;
    element: string;
    permission?: {
        category: string;
        action: string;
        constant?: string;
    };
}
export interface MenuItem {
    id: string;
    label: string;
    path: string;
    icon?: string;
    permission?: {
        category: string;
        action: string;
        constant?: string;
    };
}
export interface WidgetDefinition {
    id: string;
    component: string;
    position: string;
}
