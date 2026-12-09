import { type ReactNode } from 'react';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { ResultState } from '@/shared/ui/result-state';
import { CandidateCardSkeleton } from '@/widgets/candidate-card';
import { useNarrowViewport } from '@/shared/lib/hooks';
import styles from './carousel.module.scss';
import type { CarouselState } from '../model/types';

export function CarouselResult({
    state,
    header,
    onAction,
    issue,
}: {
    state: Exclude<CarouselState, 'ready'>;
    header: ReactNode;
    onAction: () => void;
    issue?: string;
}) {
    const narrow = useNarrowViewport();
    const messages = {
        empty: [
            'В выборке нет кандидатов',
            'Измените источник, статус или город, чтобы начать обработку.',
            'Изменить фильтры',
        ],
        end: [
            'Все кандидаты просмотрены',
            narrow
                ? 'Вы дошли до конца выбранной подборки. Статусы и заметки доступны в карточках.'
                : 'Вы дошли до конца выбранной подборки. Сохранённые статусы и заметки доступны в\nкарточках.',
            'Вернуться к списку',
        ],
        error: [
            issue ?? 'Не удалось загрузить резюме',
            narrow
                ? 'Попробуйте ещё раз. Выбранные фильтры сохранены.'
                : 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
            'Повторить загрузку',
        ],
    };

    return (
        <section className={`crm-element crm-section ${styles.page}`}>
            {header}
            {state === 'loading' ? (
                <CandidateCardSkeleton showProgress={false} />
            ) : (
                <div
                    className={`crm-element crm-layout ${styles.result} ${state === 'error' ? styles.error : ''}`}
                >
                    <ResultState
                        title={messages[state][0]!}
                        text={messages[state][1]}
                        actionLabel={messages[state][2]}
                        actionIcon={
                            state === 'error' && !narrow ? (
                                <ArrowClockwiseIcon
                                    className="crm-element crm-icon"
                                    data-refresh-icon
                                    size={20}
                                />
                            ) : undefined
                        }
                        onAction={onAction}
                    />
                </div>
            )}
        </section>
    );
}
