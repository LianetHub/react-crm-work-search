import { Text } from '@/shared/ui/typography';
import { Dialog } from '@/shared/ui/dialog';
import { accountsTableStyles as styles } from '@/widgets/accounts-table/styles';

export function AccountLeaveDialog({
    busy,
    onClose,
    onLeave,
}: {
    busy?: boolean;
    onClose: () => void;
    onLeave: () => void;
}) {
    return (
        <Dialog
            backdrop
            panelClassName={styles.leaveDialog}
            title={busy ? 'Дождитесь создания' : 'Уйти без сохранения?'}
            text={
                busy
                    ? 'Аккаунт создаётся. Дождитесь завершения операции.'
                    : 'Данные аккаунта ещё не сохранены. При уходе введённые значения будут потеряны.'
            }
            cancelLabel="Остаться"
            onClose={onClose}
            confirmLabel="Уйти без сохранения"
            confirmVariant="dangerSoft"
            confirmDisabled={busy}
            onConfirm={onLeave}
        >
            <Text as="p" className="crm-element crm-text">
                Аккаунт автоматически не создастся.
            </Text>
        </Dialog>
    );
}
