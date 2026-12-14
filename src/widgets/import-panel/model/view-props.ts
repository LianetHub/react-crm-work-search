import type { Source } from '@/shared/api/contracts';
export interface ImportViewProps {
    url: string;
    source?: Source;
    searchCityId?: number;
    cityError?: string;
    onCity: (id: number) => void;
    phone: string;
    pending: boolean;
    urlError?: string;
    phoneError?: string;
    onUrl: (value: string) => void;
    onPhone: (value: string) => void;
    onSubmit: () => void;
}
