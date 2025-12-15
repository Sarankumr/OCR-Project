import { ROUTE } from "./route-nav";

export interface NavigationActionProp {
    ROUTE: typeof ROUTE;
    navigate: (screen: string, params?: Record<string, any>) => void;
    goBack: () => void;
    replace: (screen: string, params?: Record<string, any>) => void;
}