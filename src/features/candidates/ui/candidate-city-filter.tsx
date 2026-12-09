import { useState, type FC } from 'react';
import { MapPinIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { TextField } from '@/shared/ui/text-field';

interface CandidateCityFilterProps {
    value?: string;
    onChange: (city: string | undefined) => void;
}

export const CandidateCityFilter: FC<CandidateCityFilterProps> = ({
    value,
    onChange,
}) => {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState('');

    function apply(city: string) {
        onChange(city.trim() || undefined);
        setOpen(false);
    }

    return (
        <>
            <Button
                variant="secondary"
                aria-label="Город проживания"
                aria-pressed={Boolean(value)}
                icon={<MapPinIcon className="crm-element crm-icon" size={20} />}
                onClick={() => {
                    setDraft(value ?? '');
                    setOpen(true);
                }}
            >
                {value || 'Все города'}
            </Button>
            {open && (
                <Dialog
                    title="Город проживания"
                    cancelLabel="Все города"
                    confirmLabel="Применить"
                    onClose={() => setOpen(false)}
                    onCancel={() => apply('')}
                    onConfirm={() => apply(draft)}
                >
                    <TextField
                        id="candidate-city"
                        label="Полное название города"
                        value={draft}
                        onChange={setDraft}
                        placeholder="Например, Київ"
                        clearable
                        hint="Укажите название как в резюме. Регистр букв не важен. Пустое поле — все города."
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                                apply(draft);
                            }
                        }}
                    />
                </Dialog>
            )}
        </>
    );
};
