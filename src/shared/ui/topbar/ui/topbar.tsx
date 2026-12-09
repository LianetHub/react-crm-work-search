import { Text } from '@/shared/ui/typography';
import type { ReactNode } from 'react';
import styles from './topbar.module.scss';

export interface TopbarProps {
    title: ReactNode;
    actions?: ReactNode;
    themeSwitch?: ReactNode;
    notification?: ReactNode;
    menu?: ReactNode;
    userLabel: string;
    userId?: string;
    avatarLabel?: string;
}
export function Topbar({
    title,
    actions,
    themeSwitch,
    notification,
    menu,
    userLabel,
    userId,
    avatarLabel,
}: TopbarProps) {
    return (
        <header
            className={`crm-element crm-header ${styles.topbar}`}
            data-shell-topbar
        >
            <div className={`crm-element crm-layout ${styles.title}`}>
                {title}
            </div>
            <div className={`crm-element crm-layout ${styles.actions}`}>
                {actions}
                {actions && (
                    <span
                        className={`crm-element crm-content ${styles.divider}`}
                    />
                )}
                {themeSwitch}
                {notification}
                <div className={`crm-element crm-layout ${styles.profile}`}>
                    <span
                        className={`crm-element crm-content ${styles.avatar}`}
                        aria-hidden="true"
                    >
                        {avatarLabel ?? userLabel.slice(0, 2).toUpperCase()}
                    </span>
                    <div
                        className={`crm-element crm-layout ${styles.identity}`}
                    >
                        <span className="crm-element crm-content">
                            {userLabel}
                        </span>
                        {userId && (
                            <Text
                                as="small"
                                className="crm-element crm-metadata"
                            >
                                {userId}
                            </Text>
                        )}
                    </div>
                </div>
                {menu}
            </div>
        </header>
    );
}
