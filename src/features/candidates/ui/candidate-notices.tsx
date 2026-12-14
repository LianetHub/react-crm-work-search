import { MapPinIcon, WarningIcon } from '@phosphor-icons/react';
import type { CandidateLocation } from '@/app/candidate-location';
import styles from './candidate-notices.module.scss';
import { useCandidateNotices } from '../model/use-candidate-notices';

export function CandidateNotices({
    onFilter,
}: {
    onFilter: (patch: Partial<CandidateLocation>) => void;
}) {
    const {
        ackPending,
        source,
        count,
        noun,

        expiring,
        days,
        openArrivals,
    } = useCandidateNotices({ onFilter });

    return (
        <>
            {source && (
                <button
                    className={`crm-element crm-action crm-control ${styles.arrivals}`}
                    disabled={ackPending}
                    onClick={() => void openArrivals()}
                >
                    <MapPinIcon className="crm-element crm-icon" size={16} />
                    {source.source === 'work' ? 'Work.ua' : 'Robota.ua'}
                    {count > 0 && `, +${count} ${noun}`}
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
