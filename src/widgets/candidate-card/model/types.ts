export interface CandidateCardHeaderProps {
    name: string;
    source?: string;
    onBack: () => void;
    accessLabel?: string;
}

export interface CandidateCardStateProps {
    loading: boolean;
    title: string;
    name: string;
    source?: string;
    onBack: () => void;
    onRetry: () => void;
    accessLabel?: string;
}

export function getCandidateSource(source: string): string {
    if (source === 'work') {
        return 'Work.ua';
    }
    if (source === 'robotaua') {
        return 'Robota.ua';
    }

    return 'Вручную';
}
