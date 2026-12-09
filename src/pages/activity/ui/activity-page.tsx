import { Text } from '@/shared/ui/typography';
import { useLocation } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import { TelegramDeliveryPanel } from '@/features/settings';
import { AUDIT_EVENT_LABELS } from '@/shared/api/activity';
import { kyivDate } from '@/shared/lib/statistics-period';
import { ActivityDesktopView } from '@/widgets/activity-desktop';
import { activityDesktopStyles as styles } from '@/widgets/activity-desktop/styles';
import { useActivityPage } from '../model/use-activity-page';

export function ActivityPage() {
    const { search } = useLocation();

    return <ActivityRequest key={search} search={search} />;
}

function ActivityRequest({ search }: { search: string }) {
    const {
        view,
        applyRange,
        selection,
        now,
        popup,
        draft,
        setDraft,
        draftError,
        setDraftError,
        area,
        popupStyle,
        change,
        close,
    } = useActivityPage({ search });

    const delivery = <TelegramDeliveryPanel link compact />;

    function renderFilterPopover() {
        if (popup === 'calendar') {
            return (
                <div
                    ref={area}
                    style={popupStyle}
                    className={`crm-element crm-layout ${styles.calendar}`}
                    role="dialog"
                    aria-label="Выбор периода"
                >
                    <Calendar
                        mode="range"
                        today={kyivDate(now)}
                        maxDate={kyivDate(now)}
                        value={draft}
                        onChange={(v) => {
                            setDraft(v);
                            setDraftError(undefined);
                        }}
                        autoFocus
                        onClose={close}
                        actionLabel="Применить период"
                        onAction={applyRange}
                    />
                    {draftError && (
                        <Text
                            as="p"
                            className="crm-element crm-text"
                            role="alert"
                        >
                            {draftError}
                        </Text>
                    )}
                </div>
            );
        }
        if (popup) {
            return (
                <div
                    ref={area}
                    style={popupStyle}
                    className={`crm-element crm-layout ${styles.popover}`}
                    role="listbox"
                    aria-label="Тип действия"
                    onKeyDown={(e) => {
                        if (
                            !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(
                                e.key,
                            )
                        ) {
                            return;
                        }
                        e.preventDefault();
                        const buttons = [
                            ...e.currentTarget.querySelectorAll<HTMLButtonElement>(
                                '[role=option]',
                            ),
                        ];
                        const i = buttons.indexOf(
                            document.activeElement as HTMLButtonElement,
                        );

                        function getNextActionIndex() {
                            switch (e.key) {
                                case 'Home':
                                    return 0;
                                case 'End':
                                    return buttons.length - 1;
                                default:
                                    return (
                                        (i +
                                            (e.key === 'ArrowDown' ? 1 : -1) +
                                            buttons.length) %
                                        buttons.length
                                    );
                            }
                        }

                        buttons[getNextActionIndex()]?.focus();
                    }}
                >
                    {[
                        ['', 'Все действия'],
                        ...Object.entries(AUDIT_EVENT_LABELS),
                    ].map(([value, label]) => (
                        <Button
                            key={value}
                            role="option"
                            aria-selected={(selection.event ?? '') === value}
                            variant="secondary"
                            onClick={() => {
                                change({ event: value || undefined });
                                close();
                            }}
                        >
                            {label}
                        </Button>
                    ))}
                </div>
            );
        }

        return undefined;
    }

    return (
        <ActivityDesktopView
            {...view}
            delivery={delivery}
            popover={renderFilterPopover()}
        />
    );
}
