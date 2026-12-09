import { Text, Title } from '@/shared/ui/typography';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { Logo } from '@/shared/ui/logo';
import styles from './access-screen.module.scss';

export interface AccessScreenProps {
    code: string;
    title: string;
    text: string;
    note?: string;
    actionLabel: string;
    actionIcon: ReactNode;
    actionTo?: string;
    onAction?: () => void;
    secondaryLabel?: string;
    onSecondary?: () => void;
}
export function AccessScreen({
    code,
    title,
    text,
    note,
    actionLabel,
    actionIcon,
    actionTo,
    onAction,
    secondaryLabel = 'Назад',
    onSecondary,
}: AccessScreenProps) {
    const navigate = useNavigate();

    return (
        <main
            className={`crm-element crm-main ${styles.screen}`}
            data-error-code={code}
        >
            <Logo variant="large" className={styles.brand} />
            <div
                className={`crm-element crm-layout ${styles.body}`}
                data-error-body
            >
                <Text as="p" className={`crm-element crm-text ${styles.code}`}>
                    {code}
                </Text>
                <Title
                    as="h1"
                    className={`crm-element crm-title ${styles.title}`}
                >
                    {title}
                </Title>
                <Text as="p" className={`crm-element crm-text ${styles.text}`}>
                    {text}
                </Text>
                <div className={`crm-element crm-layout ${styles.actions}`}>
                    <Button
                        className={styles.primary}
                        variant="primary"
                        icon={actionIcon}
                        onClick={() =>
                            onAction
                                ? onAction()
                                : navigate(actionTo ?? '/login')
                        }
                    >
                        {actionLabel}
                    </Button>
                    <Button
                        className={styles.secondary}
                        variant="secondary"
                        onClick={() => {
                            if (onSecondary) {
                                return onSecondary();
                            }
                            if (window.history.state?.idx > 0) {
                                return navigate(-1);
                            }

                            return navigate(actionTo ?? '/login');
                        }}
                    >
                        {secondaryLabel}
                    </Button>
                </div>
                {note && (
                    <Text
                        as="p"
                        className={`crm-element crm-text ${styles.note}`}
                    >
                        {note}
                    </Text>
                )}
            </div>
        </main>
    );
}
