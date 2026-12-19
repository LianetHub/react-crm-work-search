import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useServiceSession } from '@/app/hooks';
import { useToasts } from '@/shared/ui/toasts';
import type { Page, PageQuery, Task } from '@/shared/api/contracts';
import { failure } from './parser-display';
import { useParserQuery } from './use-parser-query';

export function useParserList<T>(
    name: 'accounts' | 'instances',
    read: (q: PageQuery) => Task<Page<T>>,
) {
    const { profile } = useServiceSession();
    const client = useQueryClient();
    const { notify } = useToasts();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(9);
    const lock = useRef(false);
    const [pending, setPending] = useState(false);
    const query = useParserQuery([name, page, pageSize], () =>
        read({ page, pageSize }),
    );
    const [fields, setFields] = useState<Readonly<Record<string, string>>>({});

    async function run(
        action: () => Task<unknown>,
        success: string,
        change: 'add' | 'remove' | 'edit',
    ) {
        if (lock.current || !profile?.canManageParsers) {
            return false;
        }
        lock.current = true;
        setPending(true);
        setFields({});
        try {
            const result = await action();
            if (result.kind !== 'ok') {
                if (result.kind === 'error') {
                    setFields(result.fields ?? {});
                }
                notify({ tone: 'danger', title: failure(result) });
                return false;
            }
            notify({ tone: 'success', title: success });
            let target = page;
            if (change === 'add') {
                target = 1;
            } else if (
                change === 'remove' &&
                query.data?.items.length === 1 &&
                page > 1
            ) {
                target = page - 1;
            }
            setPage(target);
            await client.invalidateQueries({
                queryKey: ['parsers', profile.id, name],
                refetchType: target === page ? 'active' : 'none',
            });
            return true;
        } finally {
            lock.current = false;
            setPending(false);
        }
    }

    return {
        ...query,
        run,
        pending,
        fields,
        clearFields: () => setFields({}),
        pagination: {
            page,
            pageSize,
            pageCount: query.data?.totalPages ?? 1,
            pageSizes: [9, 25, 50, 100],
            disabled: pending || query.updating,
            onPageChange: setPage,
            onPageSizeChange: (size: number) => {
                setPageSize(size);
                setPage(1);
            },
        },
        firstPage: () => setPage(1),
    };
}
