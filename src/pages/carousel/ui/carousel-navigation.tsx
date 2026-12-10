import { Text } from '@/shared/ui/typography';
import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { useNarrowViewport } from '@/shared/lib/hooks';
import styles from './carousel.module.scss';

export function CarouselNavigation({
    position,
    count,
    onPrevious,
    onNext,
    busy = false,
}: {
    position?: number;
    count: number;
    onPrevious: () => void;
    onNext: () => void;
    busy?: boolean;
}) {
    const narrow = useNarrowViewport();

    return (
        <nav
            className={`crm-element crm-navigation ${styles.navigation}`}
            aria-label="Переход между кандидатами"
        >
            <Button
                variant="secondary"
                icon={
                    <ArrowLeftIcon className="crm-element crm-icon" size={20} />
                }
                disabled={position === 1 || busy}
                onClick={onPrevious}
            >
                Предыдущий
            </Button>
            <div className="crm-element crm-layout">
                {position != null && (
                    <Text as="p" className="crm-element crm-text">
                        {narrow ? (
                            `Карточка ${position} из ${count}`
                        ) : (
                            <>
                                Карточка{' '}
                                <span
                                    className={`crm-element crm-content ${styles.badge}`}
                                >
                                    {position}
                                </span>{' '}
                                из {count}
                            </>
                        )}
                    </Text>
                )}
                {position != null && !narrow && (
                    <progress
                        className="crm-element crm-progress"
                        aria-label="Позиция в выборке"
                        value={position ?? 0}
                        max={Math.max(1, count)}
                    />
                )}
            </div>
            <Button
                variant="primary"
                icon={
                    <ArrowRightIcon
                        className="crm-element crm-icon"
                        size={20}
                    />
                }
                iconPosition="end"
                disabled={busy}
                onClick={onNext}
            >
                Следующий
            </Button>
        </nav>
    );
}
