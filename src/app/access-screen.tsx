import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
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
      <p className={`crm-element crm-text ${styles.brand}`}>
        <span className={`crm-element crm-content ${styles.mark}`}>//</span>
        <span className={`crm-element crm-content ${styles.name}`}>
          CRM / Резюме
        </span>
      </p>
      <div className={`crm-element crm-layout ${styles.body}`} data-error-body>
        <p className={`crm-element crm-text ${styles.code}`}>{code}</p>
        <h1 className={`crm-element crm-title ${styles.title}`}>{title}</h1>
        <p className={`crm-element crm-text ${styles.text}`}>{text}</p>
        <div className={`crm-element crm-layout ${styles.actions}`}>
          <Button
            className={styles.primary}
            variant="primary"
            icon={actionIcon}
            onClick={() =>
              onAction ? onAction() : navigate(actionTo ?? '/login')
            }
          >
            {actionLabel}
          </Button>
          <Button
            className={styles.secondary}
            variant="secondary"
            onClick={() =>
              onSecondary
                ? onSecondary()
                : window.history.state?.idx > 0
                  ? navigate(-1)
                  : navigate(actionTo ?? '/login')
            }
          >
            {secondaryLabel}
          </Button>
        </div>
        {note && (
          <p className={`crm-element crm-text ${styles.note}`}>{note}</p>
        )}
      </div>
    </main>
  );
}
