import type { FC } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RESUME_STATUS_LABELS } from '@/entities/candidate';
import type { Candidate } from '@/shared/api/contracts';
import { resumeStamp } from '@/shared/lib';
import { useDuplicates } from '../model/use-duplicates';
import styles from './resume-info.module.scss';

export const ResumeInfo: FC<{ candidate: Candidate }> = ({ candidate }) => {
    const matches = useDuplicates(candidate);
    const { search } = useLocation();
    return (
        <div className={styles.info}>
            <span>
                {resumeStamp(candidate)}
                {candidate.gender &&
                    (candidate.gender === 'male' ? ' · Мужской' : ' · Женский')}
            </span>
            {matches.length > 0 && (
                <div className={styles.matches}>
                    <strong>Совпадения по телефону</strong>
                    {matches.map(({ id, source, status }) => {
                        let label = status.isPending
                            ? 'Загрузка…'
                            : 'Статус недоступен';
                        if (status.data?.kind === 'ok') {
                            label = status.data.data
                                ? RESUME_STATUS_LABELS[status.data.data]
                                : 'Статус не задан';
                        }
                        return (
                            <div key={id}>
                                <Link
                                    className={styles.link}
                                    state={{ fromDuplicate: true }}
                                    to={`/app/candidates/${id}${search}`}
                                >
                                    № {id} ({label})
                                </Link>{' '}
                                · {source === 'work' ? 'Work.ua' : 'Robota.ua'}
                                {!status.isPending &&
                                    status.data?.kind !== 'ok' && (
                                        <button
                                            className={styles.retry}
                                            type="button"
                                            onClick={() =>
                                                void status.refetch()
                                            }
                                        >
                                            Повторить
                                        </button>
                                    )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
