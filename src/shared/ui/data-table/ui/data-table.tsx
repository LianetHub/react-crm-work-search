import { Text } from '@/shared/ui/typography';
import type { FC, ReactNode } from 'react';
import styles from './data-table.module.scss';

export interface TableRowProps {
    cells: ReactNode[];
    widths: readonly number[];
    selected?: boolean;
    onClick?: () => void;
    className?: string;
}
export function TableRow({
    cells,
    widths,
    selected,
    onClick,
    className: extraClass = '',
}: TableRowProps) {
    const content = cells.map((cell, index) => (
        <span
            key={index}
            className={`crm-element crm-content ${styles['data-table__cell']}`}
            style={{
                flex:
                    index === 0
                        ? `0 0 ${widths[index]}px`
                        : `${widths[index]} 1 0`,
                minWidth: 0,
            }}
        >
            {cell}
        </span>
    ));
    const className = `${styles['data-table__row']} ${selected ? styles['data-table__row--selected'] : ''} ${extraClass}`;

    return onClick ? (
        <button
            type="button"
            className={`crm-element crm-action crm-control ${className ?? ''}`}
            aria-pressed={selected}
            onClick={onClick}
        >
            {content}
        </button>
    ) : (
        <div className={`crm-element crm-layout ${className ?? ''}`}>
            {content}
        </div>
    );
}

export interface DataTableProps {
    header: ReactNode;
    rows?: ReactNode;
    emptyText: string;
    flush?: boolean;
}

export const DataTable: FC<DataTableProps> = ({
    header,
    rows,
    emptyText,
    flush = false,
}: DataTableProps) => {
    const className = flush
        ? `${styles['data-table']} ${styles['data-table--flush']}`
        : styles['data-table'];

    return (
        <section className={`crm-element crm-section ${className ?? ''}`}>
            <div
                className={`crm-element crm-layout ${styles['data-table__header']}`}
            >
                {header}
            </div>
            {rows != null ? (
                <div
                    className={`crm-element crm-layout ${styles['data-table__body']}`}
                >
                    {rows}
                </div>
            ) : (
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles['data-table__empty']}`}
                >
                    {emptyText}
                </Text>
            )}
        </section>
    );
};
