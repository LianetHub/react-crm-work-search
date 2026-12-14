import { useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useNavigationGuard, useServiceSession } from '@/app/hooks';
import { useToasts } from '@/shared/ui/toasts';
import type { Candidate, Source } from '@/shared/api/contracts';
import { buildQueueReview, seedQueueReview } from '@/features/queue';
import type {
    ManualResumeErrors,
    ManualResumeField,
    ManualResumeViewProps,
} from '@/widgets/import-panel';
import { emptyManualResume, manualResumeInput } from './manual-resume-input';

const wireFields: Record<string, ManualResumeField | 'source'> = {
    source: 'source',
    full_name: 'fullName',
    job_title: 'jobTitle',
    phone: 'phone',
    age: 'age',
    search_city_id: 'searchCityId',
    residence_city: 'city',
    work_locations: 'workLocations',
    work_experience: 'experience',
    education: 'education',
};

export function useManualResume(): ManualResumeViewProps {
    const [source, setSource] = useState<Source>('work');
    const [values, setValues] = useState(emptyManualResume);
    const [errors, setErrors] = useState<ManualResumeErrors>({});
    const [pending, setPending] = useState(false);
    const [created, setCreated] = useState<Candidate>();
    const lock = useRef(false);
    const alive = useRef(true);
    const completed = useRef(false);
    const guard = useNavigationGuard();
    const { profile } = useServiceSession();
    const { notify } = useToasts();
    const cache = useQueryClient();
    const navigate = useNavigate();
    const dirty = Object.values(values).some((value) => value.trim());
    useLayoutEffect(() => {
        alive.current = true;

        return () => {
            alive.current = false;
        };
    }, []);
    useLayoutEffect(
        () =>
            guard.register({
                get dirty() {
                    return !completed.current && dirty;
                },
                get busy() {
                    return lock.current;
                },
                subject: 'import',
                save: async () => false,
                discard: () => {
                    completed.current = true;
                },
            }),
        [guard, dirty, pending],
    );

    async function submit() {
        if (lock.current) {
            return;
        }
        const checked = manualResumeInput(values, source);
        setErrors(checked.errors);
        if (!checked.input) {
            return;
        }
        lock.current = true;
        setPending(true);
        try {
            const result = await runtime.services.import.createManual(
                checked.input,
            );
            if (!alive.current) {
                return;
            }
            if (result.kind !== 'ok') {
                const fieldErrors: ManualResumeErrors = {};
                if (result.kind === 'error') {
                    for (const [key, message] of Object.entries(
                        result.fields ?? {},
                    )) {
                        const field = wireFields[key];
                        if (field) {
                            fieldErrors[field] = message;
                        }
                    }
                }
                setErrors(fieldErrors);
                notify({
                    title: 'Не удалось добавить резюме',
                    text: Object.keys(fieldErrors).length
                        ? 'Проверьте отмеченные поля'
                        : 'Попробуйте ещё раз позже',
                    tone: 'danger',
                    duration: 5000,
                });

                return;
            }
            completed.current = true;
            setCreated(result.data);
            setValues(emptyManualResume());
            for (const key of [
                'candidates',
                'queue',
                'queue-summary',
                'moderation',
                'audit',
                'statistics',
            ]) {
                void cache.invalidateQueries({
                    queryKey: [key],
                    refetchType: 'none',
                });
            }
            notify({
                title: 'Резюме добавлено',
                tone: 'success',
                duration: 5000,
            });
        } catch {
            if (alive.current) {
                notify({
                    title: 'Не удалось добавить резюме',
                    text: 'Попробуйте ещё раз позже',
                    tone: 'danger',
                    duration: 5000,
                });
            }
        } finally {
            lock.current = false;
            if (alive.current) {
                setPending(false);
            }
        }
    }

    return {
        source,
        values,
        errors,
        pending,
        canOpen: Boolean(created),
        onSource: (value) => {
            if (!lock.current) {
                if (value !== source) {
                    setValues((current) => ({ ...current, searchCityId: '' }));
                }
                setSource(value);
                setErrors((current) => ({
                    ...current,
                    source: undefined,
                    searchCityId: undefined,
                }));
            }
        },
        onField: (field, value) => {
            if (!lock.current) {
                completed.current = false;
                setValues((current) => ({ ...current, [field]: value }));
                setErrors((current) => ({ ...current, [field]: undefined }));
            }
        },
        onSubmit: () => {
            void submit();
        },
        onOpen: () => {
            if (!created || lock.current) {
                return;
            }
            guard.request(() => {
                seedQueueReview(
                    cache,
                    profile?.id,
                    created.id,
                    'all',
                    'pending',
                    buildQueueReview(created, [created]),
                );
                navigate(`/admin/resumes/${created.id}?from=import`);
            });
        },
    };
}
