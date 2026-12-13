import { useState, useRef } from 'react';
import { runtime } from '@/app/runtime';
import type { Candidate, ResumePatch } from '@/shared/api/contracts';
import { useToasts } from '@/shared/ui/toasts';

export const textFields = [
    ['fullName', 'ФИО'],
    ['jobTitle', 'Должность'],
    ['phone', 'Телефон'],
    ['city', 'Город проживания'],
    ['workLocations', 'Места работы'],
    ['photoUrl', 'Ссылка на фото'],
    ['experience', 'Опыт работы'],
    ['education', 'Образование'],
] as const;

export function useResumeEdit(
    candidate: Candidate,
    onSaved: (saved: Candidate) => void,
    onClose: () => void,
) {
    const { notify } = useToasts();
    const [changes, setChanges] = useState<ResumePatch>({});
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const lock = useRef(false);
    const value = { ...candidate, ...changes };
    function change(patch: ResumePatch) {
        setError('');
        setChanges((old) => {
            const next = { ...old, ...patch };
            for (const key of Object.keys(next) as (keyof ResumePatch)[]) {
                if (
                    next[key] === undefined ||
                    (key !== 'photo' && next[key] === candidate[key])
                ) {
                    delete next[key];
                }
            }
            return next;
        });
    }
    async function save() {
        if (lock.current || !Object.keys(changes).length) {
            return;
        }
        lock.current = true;
        setBusy(true);
        setError('');
        try {
            const { photo, ...data } = changes;
            const split = !!photo && Object.values(data).includes(null);
            const steps = split ? [data, { photo }] : [changes];
            for (const patch of steps) {
                const result = await runtime.services.moderation.edit(
                    candidate.id,
                    patch,
                );
                if (result.kind !== 'ok') {
                    const reason =
                        result.kind === 'error'
                            ? (Object.values(result.fields ?? {})[0] ??
                              result.message)
                            : result.reason;
                    setError(reason);
                    return;
                }
                onSaved(result.data);
                if (split && patch === data) {
                    setChanges({ photo });
                    notify({
                        title: 'Данные сохранены. Загружаем фото',
                        tone: 'success',
                    });
                }
            }
            notify({ title: 'Резюме сохранено', tone: 'success' });
            onClose();
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }
    return {
        value,
        change,
        busy,
        error,
        save,
        dirty: Boolean(Object.keys(changes).length),
    };
}
