import {
    createContext,
    useContext,
    type FC,
    type MouseEvent,
    type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import styles from './sidebar.module.scss';

const SidebarCollapsedContext = createContext(false);

export interface SidebarProps {
    children: ReactNode;
    collapsed?: boolean;
    fill?: boolean;
}

export const Sidebar: FC<SidebarProps> = ({
    children,
    collapsed = false,
    fill = false,
}: SidebarProps) => {
    const className = [
        styles.sidebar,
        collapsed ? styles['sidebar--collapsed'] : '',
        fill ? styles['sidebar--fill'] : '',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <SidebarCollapsedContext.Provider value={collapsed}>
            <nav className={`crm-element crm-navigation ${className ?? ''}`}>
                {children}
            </nav>
        </SidebarCollapsedContext.Provider>
    );
};

export interface SidebarItemProps {
    label: string;
    isActive?: boolean;
    isNested?: boolean;
    count?: number;
    icon?: ReactNode;
    to?: string;
    onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export const SidebarItem: FC<SidebarItemProps> = ({
    label,
    isActive = false,
    isNested = false,
    count,
    icon,
    to,
    onClick,
}: SidebarItemProps) => {
    const collapsed = useContext(SidebarCollapsedContext);
    const className = [
        styles.sidebar__item,
        isActive ? styles['sidebar__item--active'] : '',
        isNested ? styles['sidebar__item--nested'] : '',
        collapsed ? styles['sidebar__item--collapsed'] : '',
    ]
        .filter(Boolean)
        .join(' ');

    const content = (
        <>
            {icon ? (
                <span
                    className={`crm-element crm-content ${styles.sidebar__icon}`}
                >
                    {icon}
                </span>
            ) : null}
            {collapsed ? null : (
                <span
                    className={`crm-element crm-content ${styles.sidebar__label}`}
                >
                    {label}
                </span>
            )}
            {count !== undefined ? (
                <span
                    className={`crm-element crm-content ${styles.sidebar__count}`}
                >
                    {count}
                </span>
            ) : null}
        </>
    );

    const collapsedProps = collapsed ? { 'aria-label': label } : {};

    if (to) {
        return (
            <Link
                className={`crm-element crm-link ${className ?? ''}`}
                to={to}
                aria-current={isActive ? 'page' : undefined}
                onClick={onClick}
                {...collapsedProps}
            >
                {content}
            </Link>
        );
    }

    return (
        <button
            className={`crm-element crm-action crm-control ${className ?? ''}`}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={onClick}
            {...collapsedProps}
        >
            {content}
        </button>
    );
};
