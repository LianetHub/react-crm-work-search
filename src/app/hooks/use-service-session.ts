import { createContext, useContext } from 'react';
import type { Session } from '../service-session';

export const ServiceSessionContext = createContext<Session | null>(null);
export function useServiceSession() {
    const value = useContext(ServiceSessionContext);
    if (!value) {
        throw new Error('ServiceSessionProvider required');
    }

    return value;
}
