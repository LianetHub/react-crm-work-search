import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { useId, type FC } from 'react';
import { SelectField } from '@/shared/ui/select-field';
import { pageTokens } from '../model/page-tokens';
import styles from './pagination.module.scss';

export interface PaginationProps {
    page: number;
    pageCount: number;
    pageSize: number;
    pageSizes?: readonly number[];
    disabled?: boolean;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
}

export const Pagination: FC<PaginationProps> = ({
    page,
    pageCount,
    pageSize,
    pageSizes = [5, 10, 20, 50, 100],
    disabled = false,
    onPageChange,
    onPageSizeChange,
}: PaginationProps) => {
    const pageSizeLabelId = useId();
    const tokens = pageTokens(page, pageCount);
    if (pageCount <= 1 && !onPageSizeChange) {
        return null;
    }

    return (
        <div className={`crm-element crm-layout ${styles.pagination}`}>
            <div
                className={`crm-element crm-layout ${styles.pagination__size}`}
            >
                <span className="crm-element crm-content" id={pageSizeLabelId}>
                    Показывать по:
                </span>
                {onPageSizeChange ? (
                    <SelectField
                        id={`${pageSizeLabelId}-select`}
                        label="Показывать по:"
                        hideLabel
                        size="compact"
                        value={String(pageSize)}
                        disabled={disabled}
                        onChange={(value) => onPageSizeChange(Number(value))}
                        options={pageSizes.map((size) => ({
                            value: String(size),
                            label: String(size),
                        }))}
                    />
                ) : (
                    <span
                        className={`crm-element crm-content ${styles.pagination__sizeValue}`}
                    >
                        {pageSize}
                    </span>
                )}
            </div>
            {pageCount > 1 && (
                <div
                    className={`crm-element crm-layout ${styles.pagination__pages}`}
                >
                    <button
                        className={`crm-element crm-action crm-control ${styles.pagination__page}`}
                        type="button"
                        aria-label="Назад"
                        disabled={disabled || page <= 1}
                        onClick={() => {
                            onPageChange(page - 1);
                        }}
                    >
                        <CaretLeftIcon
                            className="crm-element crm-icon"
                            size={20}
                        />
                    </button>
                    {tokens.map((token) => {
                        if (token.kind === 'gap') {
                            return (
                                <span
                                    key={token.id}
                                    className={`crm-element crm-content ${styles.pagination__gap}`}
                                    aria-hidden="true"
                                >
                                    …
                                </span>
                            );
                        }

                        const isCurrent = token.page === page;
                        const className = isCurrent
                            ? `${styles.pagination__page} ${styles['pagination__page--current']}`
                            : styles.pagination__page;

                        return (
                            <button
                                key={token.page}
                                className={`crm-element crm-action crm-control ${className ?? ''}`}
                                type="button"
                                aria-label={`Страница ${token.page}`}
                                aria-current={isCurrent ? 'page' : undefined}
                                disabled={disabled}
                                onClick={() => {
                                    onPageChange(token.page);
                                }}
                            >
                                {token.page}
                            </button>
                        );
                    })}
                    <button
                        className={`crm-element crm-action crm-control ${styles.pagination__page}`}
                        type="button"
                        aria-label="Вперёд"
                        disabled={disabled || page >= pageCount}
                        onClick={() => {
                            onPageChange(page + 1);
                        }}
                    >
                        <CaretRightIcon
                            className="crm-element crm-icon"
                            size={20}
                        />
                    </button>
                </div>
            )}
        </div>
    );
};
