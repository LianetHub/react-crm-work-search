import { Text, Title } from '@/shared/ui/typography';
import {
    useEffect,
    useId,
    useRef,
    type FC,
    type MouseEvent,
    type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
    ArrowClockwiseIcon,
    TrashIcon,
    WarningIcon,
    XIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import styles from './dialog.module.scss';

export interface DialogProps {
    title: string;
    text?: string;
    children?: ReactNode;
    icon?: 'x' | 'trash' | 'warning';
    confirmIcon?: ReactNode;
    extraAction?: { label: string; onClick: () => void };
    confirmLabel: string;
    confirmVariant?: 'primary' | 'danger' | 'dangerSoft';
    onConfirm: () => void;
    cancelLabel: string;
    onClose: () => void;
    disableBackdropClose?: boolean;
    confirmDisabled?: boolean;
    confirmPending?: boolean;
    confirmPendingLabel?: string;
    actionsDisabled?: boolean;
    presentation?: 'dialog' | 'sheet';
    onCancel?: () => void;
    backdrop?: boolean;
    panelClassName?: string;
    mobileLayout?: 'stacked';
}

const ICON_SIZE = 28;
const BUTTON_ICON_SIZE = 20;
const DIALOG_ICONS = {
    trash: TrashIcon,
    x: XIcon,
    warning: WarningIcon,
};

export const Dialog: FC<DialogProps> = ({
    title,
    text,
    children,
    icon,
    confirmIcon,
    extraAction,
    confirmLabel,
    confirmVariant = 'primary',
    onConfirm,
    cancelLabel,
    onClose,
    disableBackdropClose = false,
    confirmDisabled = false,
    confirmPending = false,
    confirmPendingLabel,
    actionsDisabled = false,
    presentation = 'dialog',
    onCancel,
    backdrop = true,
    panelClassName = '',
    mobileLayout,
}: DialogProps) => {
    const titleId = useId();
    const textId = useId();
    const panelRef = useRef<HTMLDivElement>(null);
    const SignIcon = icon ? DIALOG_ICONS[icon] : null;

    useEffect(() => {
        const previous = document.activeElement;
        panelRef.current?.focus();
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
            if (previous instanceof HTMLElement) {
                previous.focus();
            }
        };
    }, []);

    useEffect(() => {
        function handleKey(event: KeyboardEvent) {
            if (event.key === 'Tab') {
                const panel = panelRef.current;
                if (!panel) {
                    return;
                }
                const focusable = [
                    ...panel.querySelectorAll<HTMLElement>(
                        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
                    ),
                    ...document.querySelectorAll<HTMLElement>(
                        '[data-toast-viewport] button:not(:disabled)',
                    ),
                ].filter((el) => el.getClientRects().length > 0);
                event.preventDefault();
                if (!focusable.length) {
                    panel.focus();

                    return;
                }
                const index = focusable.indexOf(
                    document.activeElement as HTMLElement,
                );

                function getNextFocusIndex() {
                    if (index < 0) {
                        if (event.shiftKey) {
                            return focusable.length - 1;
                        }

                        return 0;
                    }

                    return (
                        (index + (event.shiftKey ? -1 : 1) + focusable.length) %
                        focusable.length
                    );
                }

                focusable[getNextFocusIndex()].focus();

                return;
            }
            if (event.key !== 'Escape' || actionsDisabled) {
                return;
            }

            onClose();
        }

        document.addEventListener('keydown', handleKey);

        return () => {
            document.removeEventListener('keydown', handleKey);
        };
    }, [actionsDisabled, onClose]);

    function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
        if (disableBackdropClose || actionsDisabled) {
            return;
        }

        if (event.target !== event.currentTarget) {
            return;
        }

        onClose();
    }

    return createPortal(
        <div
            className={`crm-element crm-layout ${styles.dialog} ${presentation === 'sheet' ? styles.sheet : ''} ${backdrop ? styles.backdrop : ''} ${mobileLayout === 'stacked' ? styles.stacked : ''}`}
            onClick={handleBackdropClick}
        >
            <div
                ref={panelRef}
                className={`crm-element crm-layout ${styles.dialog__panel} ${panelClassName}`}
                role="dialog"
                aria-modal="true"
                aria-owns="crm-action-toasts"
                aria-labelledby={titleId}
                aria-describedby={text ? textId : undefined}
                tabIndex={-1}
            >
                {SignIcon ? (
                    <span
                        className={`crm-element crm-content ${styles.dialog__sign} ${icon === 'warning' ? styles['dialog__sign--warning'] : ''}`}
                    >
                        <SignIcon size={ICON_SIZE} />
                    </span>
                ) : null}
                <Title
                    as="h2"
                    id={titleId}
                    className={`crm-element crm-section-title ${styles.dialog__title}`}
                >
                    {title}
                </Title>
                <button
                    className={`crm-element crm-action crm-control ${styles.close}`}
                    type="button"
                    aria-label={
                        presentation === 'sheet'
                            ? 'Закрыть фильтры'
                            : 'Закрыть окно'
                    }
                    disabled={actionsDisabled}
                    onClick={onClose}
                >
                    <XIcon className="crm-element crm-icon" size={20} />
                </button>
                {text ? (
                    <Text
                        as="p"
                        id={textId}
                        className={`crm-element crm-text ${styles.dialog__text}`}
                    >
                        {text}
                    </Text>
                ) : null}
                {children ? (
                    <div
                        className={`crm-element crm-layout ${styles.dialog__body}`}
                    >
                        {children}
                    </div>
                ) : null}
                <div
                    className={`crm-element crm-layout ${styles.dialog__actions} ${extraAction ? styles['dialog__actions--three'] : ''}`}
                >
                    <Button
                        variant="secondary"
                        disabled={actionsDisabled}
                        onClick={onCancel ?? onClose}
                        icon={
                            presentation === 'sheet' ? (
                                <ArrowClockwiseIcon
                                    className="crm-element crm-icon"
                                    data-refresh-icon
                                    size={20}
                                />
                            ) : undefined
                        }
                    >
                        {cancelLabel}
                    </Button>
                    {extraAction && (
                        <Button
                            variant="secondary"
                            disabled={actionsDisabled}
                            onClick={extraAction.onClick}
                        >
                            {extraAction.label}
                        </Button>
                    )}
                    <Button
                        variant={confirmVariant}
                        pending={confirmPending}
                        pendingLabel={confirmPendingLabel}
                        disabled={confirmDisabled || actionsDisabled}
                        icon={
                            confirmIcon ??
                            (SignIcon ? (
                                <SignIcon size={BUTTON_ICON_SIZE} />
                            ) : undefined)
                        }
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>,
        document.body,
    );
};
