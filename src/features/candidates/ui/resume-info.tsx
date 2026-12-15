import type { FC } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    ArrowSquareOutIcon,
    CalendarBlankIcon,
    FileTextIcon,
    GenderFemaleIcon,
    GenderMaleIcon,
    MapPinIcon,
    CakeIcon,
    LinkSimpleIcon,
    CaretRightIcon,
} from '@phosphor-icons/react';
import { originalResumeUrl, RESUME_STATUS_LABELS } from '@/entities/candidate';
import type { Candidate } from '@/shared/api/contracts';
import { formatAge, resumeDateLabel } from '@/shared/lib';
import { useDuplicates } from '../model/use-duplicates';
import styles from './resume-info.module.scss';

interface ResumeInfoProps {
    candidate: Candidate;
    source?: string;
    showOriginal?: boolean;
}

export const ResumeInfo: FC<ResumeInfoProps> = ({
    candidate,
    source,
    showOriginal,
}) => {
    const original = showOriginal && originalResumeUrl(candidate.originalUrl);
    return (
        <div className={`crm-element ${styles.info}`}>
            <span className={styles.number} title="Системный номер резюме">
                <FileTextIcon
                    className="crm-element crm-icon"
                    size={20}
                    aria-hidden="true"
                />
                № {candidate.id}
            </span>
            <time
                className={styles.date}
                dateTime={candidate.visibleAt ?? candidate.createdAt}
            >
                <CalendarBlankIcon
                    className="crm-element crm-icon"
                    size={16}
                    aria-hidden="true"
                />
                {resumeDateLabel(candidate)}
            </time>
            {original ? (
                <a
                    className={`crm-element crm-link ${styles.source} ${styles.original}`}
                    href={original}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Открыть резюме на {source}
                    <ArrowSquareOutIcon
                        className="crm-element crm-icon"
                        size={16}
                        aria-hidden="true"
                    />
                </a>
            ) : (
                source && (
                    <span className={styles.source}>
                        {source}
                        {showOriginal &&
                            candidate.source !== 'manual' &&
                            ' — ссылка недоступна'}
                    </span>
                )
            )}
        </div>
    );
};

interface CandidateFactsProps {
    candidate: Pick<Candidate, 'age' | 'gender'>;
    city: string;
}

export const CandidateFacts: FC<CandidateFactsProps> = ({
    candidate: { age, gender },
    city,
}) => {
    if (!city && age === null && !gender) {
        return null;
    }
    const GenderIcon = gender === 'male' ? GenderMaleIcon : GenderFemaleIcon;
    return (
        <div className={`crm-element ${styles.facts}`}>
            {city && (
                <span className={styles.fact}>
                    <MapPinIcon
                        className="crm-element crm-icon"
                        size={16}
                        aria-hidden="true"
                    />
                    {city}
                </span>
            )}
            {age !== null && (
                <span className={styles.fact}>
                    <CakeIcon
                        className="crm-element crm-icon"
                        size={16}
                        aria-hidden="true"
                    />
                    {formatAge(age)}
                </span>
            )}
            {gender && (
                <span className={styles.fact}>
                    <GenderIcon
                        className="crm-element crm-icon"
                        size={16}
                        aria-hidden="true"
                    />
                    {gender === 'male' ? 'Мужской' : 'Женский'}
                </span>
            )}
        </div>
    );
};

export const ResumeMatches: FC<{ candidate: Candidate }> = ({ candidate }) => {
    const matches = useDuplicates(candidate);
    const { search } = useLocation();
    if (!matches.length) {
        return null;
    }
    return (
        <section
            className={`crm-element ${styles.matches}`}
            aria-label="Совпадения по телефону"
        >
            <div className={styles.heading}>
                <LinkSimpleIcon
                    className="crm-element crm-icon"
                    size={16}
                    aria-hidden="true"
                />
                Совпадения по телефону
                <span className={styles.count}>{matches.length}</span>
            </div>
            <div className={styles.list}>
                {matches.map(({ id, source, status }) => {
                    let label = status.isPending
                        ? 'Загрузка…'
                        : 'Статус недоступен';
                    if (status.data?.kind === 'ok') {
                        label = status.data.data
                            ? RESUME_STATUS_LABELS[status.data.data]
                            : 'Новый';
                    }
                    const site = source === 'work' ? 'Work.ua' : 'Robota.ua';
                    return (
                        <div key={id} className={styles.row}>
                            <Link
                                className={`crm-element ${styles.link}`}
                                aria-label={`№ ${id} (${label}), ${site}`}
                                state={{ fromDuplicate: true }}
                                to={`/app/candidates/${id}${search}`}
                            >
                                <span
                                    className={styles.matchNumber}
                                    title="Системный номер резюме"
                                >
                                    № {id}
                                </span>
                                <span className={styles.matchStatus}>
                                    {label}
                                </span>
                                <span className={styles.site}>{site}</span>
                                <CaretRightIcon
                                    className="crm-element crm-icon"
                                    size={16}
                                    aria-hidden="true"
                                />
                            </Link>
                            {!status.isPending &&
                                status.data?.kind !== 'ok' && (
                                    <button
                                        className={`crm-element ${styles.retry}`}
                                        type="button"
                                        onClick={() => void status.refetch()}
                                    >
                                        Повторить
                                    </button>
                                )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
};
