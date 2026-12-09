import type { FC, CSSProperties } from 'react';
import styles from './skeleton.module.scss';

export interface SkeletonProps {
    variant: 'list' | 'card' | 'preview' | 'stats' | 'form';
    label?: string;
}

export function SkeletonRow() {
    return (
        <div
            className={`crm-element crm-layout ${styles.skeleton__row}`}
            aria-hidden="true"
        >
            <span
                className={`crm-element crm-content ${styles.skeleton__bar} ${styles['skeleton__bar--avatar']}`}
            />
            <span
                className={`crm-element crm-content ${styles.skeleton__lines}`}
            >
                <span
                    className={`crm-element crm-content ${styles.skeleton__bar} ${styles['skeleton__bar--name']}`}
                />
                <span
                    className={`crm-element crm-content ${styles.skeleton__bar} ${styles['skeleton__bar--meta']}`}
                />
            </span>
            {[184, 120, 92, 140].map((width) => (
                <span
                    key={width}
                    className={`crm-element crm-content ${styles.skeleton__bar}`}
                    style={{ width, height: 16, flexShrink: 0 }}
                />
            ))}
        </div>
    );
}

const LIST_ROWS = [0, 1, 2, 3, 4];
const STAT_BLOCKS = [0, 1, 2, 3];
const bar = (width: number, height = 16, key?: number) => (
    <span
        key={key}
        className={`crm-element crm-content ${styles.skeleton__bar}`}
        style={{ width, height, flexShrink: 0 }}
    />
);

export const Skeleton: FC<SkeletonProps> = ({
    variant,
    label = 'Загрузка',
}: SkeletonProps) => {
    return (
        <div
            className={`crm-element crm-layout ${styles.skeleton} ${variant === 'preview' ? styles['skeleton--preview'] : ''}`}
            aria-busy="true"
            aria-label={label}
        >
            <span
                className={`crm-element crm-content ${styles.skeleton__progress}`}
                aria-hidden="true"
            >
                <span className="crm-element crm-content" />
            </span>
            {variant === 'list'
                ? LIST_ROWS.map((row) => <SkeletonRow key={row} />)
                : null}
            {variant === 'preview' && (
                <div
                    className={`crm-element ${styles.preview}`}
                    aria-hidden="true"
                >
                    <div className={`crm-element ${styles.preview__profile}`}>
                        <span
                            className={`crm-element ${styles.preview__portrait}`}
                        />
                        <div
                            className={`crm-element ${styles.preview__identity}`}
                        >
                            {bar(260, 28)}
                            {bar(220)}
                            {bar(160)}
                            {bar(220, 44)}
                        </div>
                    </div>
                    {bar(360, 48)}
                    {bar(400, 48)}
                    <span
                        className={`crm-element ${styles.preview__divider}`}
                    />
                    {bar(180, 20)}
                    {bar(480, 132)}
                    <div className={`crm-element ${styles.preview__contacts}`}>
                        {[0, 1, 2].map((item) => bar(160, 44, item))}
                    </div>
                </div>
            )}
            {variant === 'card' ? (
                <div
                    className={`crm-element crm-layout ${styles.skeleton__card}`}
                    aria-hidden="true"
                >
                    <div
                        className={`crm-element crm-layout ${styles.skeleton__profile}`}
                    >
                        <div
                            className={`crm-element crm-layout ${styles.skeleton__identity}`}
                        >
                            <span
                                className={`crm-element crm-content ${styles.skeleton__portrait}`}
                            />
                            <div
                                className={`crm-element crm-layout ${styles.skeleton__identityText}`}
                            >
                                {bar(292, 24)}
                                {bar(220)}
                            </div>
                        </div>
                        {[640, 580, 612, 432, 580].map((width, i) =>
                            bar(width, 16, i),
                        )}
                    </div>
                    <div
                        className={`crm-element crm-layout ${styles.skeleton__note}`}
                    >
                        {bar(332, 20)}
                        {bar(400, 44)}
                        {bar(180)}
                        {bar(400, 120)}
                        {bar(220, 44)}
                    </div>
                </div>
            ) : null}
            {variant === 'stats' ? (
                <>
                    <div
                        className={`crm-element crm-layout ${styles.skeleton__metrics}`}
                    >
                        {STAT_BLOCKS.map((block) => (
                            <div
                                key={block}
                                className={`crm-element crm-layout ${styles.skeleton__metric}`}
                            >
                                {bar(190)}
                                {bar(120, 42)}
                                {bar(160, 10)}
                            </div>
                        ))}
                    </div>
                    <SkeletonRow />
                    <SkeletonRow />
                </>
            ) : null}
            {variant === 'form' ? (
                <div
                    className={`crm-element crm-layout ${styles.skeleton__form}`}
                    aria-hidden="true"
                >
                    <div
                        className={`crm-element crm-layout ${styles.skeleton__fields}`}
                    >
                        {bar(240, 20)}
                        {bar(540, 44)}
                        {bar(180)}
                        {bar(540, 44)}
                        {bar(200, 44)}
                    </div>
                    <div
                        className={`crm-element crm-layout ${styles.skeleton__explanation}`}
                    >
                        {bar(432, 20)}
                        {bar(460)}
                        {bar(420)}
                        {bar(340)}
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export function SkeletonBar({
    width = '70%',
    height = 16,
}: {
    width?: CSSProperties['width'];
    height?: number;
}) {
    return (
        <span
            aria-hidden="true"
            className={`crm-element crm-content ${styles.skeleton__bar}`}
            style={{ width, maxWidth: '100%', height, flexShrink: 0 }}
        />
    );
}
export function SkeletonTable({
    columns,
    rows = 4,
    widths,
}: {
    columns: readonly string[];
    rows?: number;
    widths?: readonly number[];
}) {
    return (
        <table
            className="crm-element crm-table"
            aria-busy="true"
            aria-label="Загрузка"
        >
            {widths && (
                <colgroup className="crm-element crm-table-columns">
                    {widths.map((width, i) => (
                        <col
                            className="crm-element crm-table-column"
                            key={i}
                            style={{
                                width:
                                    (width /
                                        widths.reduce((sum, n) => sum + n, 0)) *
                                        100 +
                                    '%',
                            }}
                        />
                    ))}
                </colgroup>
            )}
            <thead className="crm-element crm-table-head">
                <tr className="crm-element crm-table-row">
                    {columns.map((label) => (
                        <th
                            className="crm-element crm-table-heading"
                            key={label}
                            scope="col"
                        >
                            {label}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="crm-element crm-table-body">
                {Array.from({ length: rows }, (_, i) => (
                    <tr className="crm-element crm-table-row" key={i}>
                        {columns.map((label, j) =>
                            j === 0 ? (
                                <th
                                    className="crm-element crm-table-heading"
                                    key={label}
                                >
                                    <SkeletonBar />
                                </th>
                            ) : (
                                <td
                                    className="crm-element crm-table-cell"
                                    key={label}
                                >
                                    <SkeletonBar width="65%" />
                                </td>
                            ),
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
