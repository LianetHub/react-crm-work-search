export interface ImportViewProps {
    url: string;
    phone: string;
    pending: boolean;
    urlError?: string;
    phoneError?: string;
    onUrl: (value: string) => void;
    onPhone: (value: string) => void;
    onSubmit: () => void;
}
