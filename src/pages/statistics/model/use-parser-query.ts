import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useServiceSession } from '@/app/hooks';
import type { Task } from '@/shared/api/contracts';
import { failure } from './parser-display';

export function useParserQuery<T>(
    key: unknown[],
    read: () => Task<T>,
    preserve = false,
) {
    const { profile } = useServiceSession();
    const query = useQuery({
        queryKey: ['parsers', profile?.id, ...key],
        enabled: profile?.canManageParsers === true,
        queryFn: () => read(),
        retry: false,
        refetchOnWindowFocus: false,
        placeholderData: preserve ? keepPreviousData : undefined,
    });
    const result = query.data;
    let message: string | undefined;
    if (query.isError) {
        message = 'Не удалось загрузить данные.';
    } else if (result && result.kind !== 'ok') {
        message = failure(result);
    }
    return {
        data: result?.kind === 'ok' ? result.data : undefined,
        message,
        loading: query.isPending,
        updating: query.isFetching,
        retry: () => void query.refetch(),
    };
}
