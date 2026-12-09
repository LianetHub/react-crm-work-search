import { type TelegramSettings } from '@/shared/api/settings';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import styles from './settings.module.scss';
import { useTelegramEditor } from '../model/use-telegram-editor';
import { TelegramBotForm } from './telegram-bot-form';
import { TelegramDirectionForm } from './telegram-direction-form';
import { TelegramDirections } from './telegram-directions';

export function TelegramEditor({
    initial,
    unavailable = false,
    reload,
}: {
    initial: TelegramSettings;
    unavailable?: boolean;
    reload: () => Promise<TelegramSettings | undefined>;
}) {
    const model = useTelegramEditor({ initial, unavailable, reload });

    const {
        action,
        confirmation,
        setConfirmation,
        confirmAction,
        conflictReload,
    } = model;

    function renderBotSettings() {
        if (model.tokenOpen) {
            return <TelegramBotForm model={model} />;
        }
        if (model.editor && model.value) {
            return <TelegramDirectionForm model={model} />;
        }

        return <TelegramDirections model={model} />;
    }

    return (
        <div className={`crm-element ${styles.stack}`}>
            {renderBotSettings()}
            {action.failure?.conflict && (
                <Button
                    variant="secondary"
                    disabled={action.busy}
                    onClick={conflictReload}
                >
                    Загрузить актуальные данные
                </Button>
            )}
            {confirmation && (
                <Dialog
                    title={confirmation.title}
                    text={confirmation.text}
                    cancelLabel="Отмена"
                    confirmLabel="Подтвердить"
                    onClose={() => setConfirmation(undefined)}
                    onConfirm={confirmAction}
                />
            )}
        </div>
    );
}
