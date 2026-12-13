import { MapPinIcon, WarningIcon } from '@phosphor-icons/react';
import type { CandidateLocation } from '@/app/candidate-location';
import type { CityOption } from '@/shared/api/contracts';
import styles from './candidate-notices.module.scss';
import { useCandidateNotices } from '../model/use-candidate-notices';

export function CandidateNotices({
    cities,
    onFilter,
}: {
    cities: CityOption[];
    onFilter: (patch: Partial<CandidateLocation>) => void;
}) {
    const {
        ackPending,
        source,
        incomingCity,
        city,
        count,
        noun,
        duplicates,
        expiring,
        days,
        openArrivals,
    } = useCandidateNotices({ cities, onFilter });

    return (
        <>
            {source && (
                <button
                    className={`crm-element crm-action crm-control ${styles.arrivals}`}
                    disabled={ackPending}
                    onClick={() => void openArrivals()}
                >
                    <MapPinIcon className="crm-element crm-icon" size={16} />
                    {city?.label ??
                        incomingCity?.city ??
                        (source.source === 'work' ? 'Work.ua' : 'Robota.ua')}
                    {count > 0 && `, +${count} ${noun}`}
                    {duplicates > 0 && ` · Повторные: ${duplicates}`}
                </button>
            )}
            {expiring && (
                <span className={`crm-element crm-content ${styles.warning}`}>
                    <WarningIcon className="crm-element crm-icon" size={16} />
                    {expiring.source === 'work' ? 'Work.ua' : 'Robota.ua'} —
                    осталось {days} дн.
                </span>
            )}
        </>
    );
}
