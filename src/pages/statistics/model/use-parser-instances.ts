import { useState } from 'react';
import { runtime } from '@/app/runtime';
import type { Source } from '@/shared/api/contracts';
import type { ParserInstance, ParserType } from '@/shared/api/parsers';
import { useParserList } from './use-parser-list';
import { instanceTitle, statuses, time } from './parser-display';

export function useParserInstances() {
    const service = runtime.services.parsers;
    const list = useParserList('instances', service.instances);
    const [source, setSource] = useState<Source>('work');
    const [parserType, setParserType] = useState<ParserType>('city');
    const [selected, select] = useState<ParserInstance | null>(null);

    function start() {
        void list.run(
            () => service.start({ source, parserType }),
            'Запрос на запуск принят',
            'add',
        );
    }
    async function stop() {
        if (
            selected &&
            (await list.run(
                () => service.stop(selected.id),
                'Экземпляр удалён',
                'remove',
            ))
        ) {
            select(null);
        }
    }

    return {
        list,
        source,
        parserType,
        start,
        stop,
        changeSource: (value: string) =>
            setSource(value === 'work' ? 'work' : 'robotaua'),
        changeType: (value: string) =>
            setParserType(value === 'city' ? 'city' : 'resume'),
        selectedTitle: selected ? instanceTitle(selected) : null,
        close: () => select(null),
        rows: list.data?.items.map((item) => ({
            id: item.id,
            title: instanceTitle(item),
            pid: item.pid ?? '—',
            badge: statuses[item.status],
            started: time(item.startedAt),
            heartbeat: time(item.lastHeartbeatAt),
            action: item.status === 'stopped' ? 'Удалить' : 'Остановить',
            select: () => select(item),
        })),
    };
}
