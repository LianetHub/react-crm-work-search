import type { FC } from 'react';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar } from '@/shared/ui/skeleton';

interface ParserStateProps {
    title?: string;
    loading: boolean;
    message?: string;
    retry: () => void;
}
export const ParserState: FC<ParserStateProps> = ({
    title = 'Не удалось загрузить данные',
    loading,
    message,
    retry,
}) => {
    if (loading) {
        return <SkeletonBar height={56} />;
    }
    if (message) {
        return (
            <ResultState
                compact
                title={title}
                text={message}
                actionLabel="Повторить"
                onAction={retry}
            />
        );
    }
    return null;
};
