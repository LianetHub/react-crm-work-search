import type { Source } from '@/shared/api/contracts';
export interface QueueLocation {
  source: Source | 'all';
  status: 'pending' | 'skipped';
  page: number;
}
export const QUEUE_PAGE_SIZE = 20;
export function parseQueueLocation(search: string): QueueLocation {
  const params = new URLSearchParams(search),
    source = params.get('source'),
    page = Number(params.get('page'));
  return {
    source: source === 'work' || source === 'robotaua' ? source : 'all',
    status: params.get('status') === 'skipped' ? 'skipped' : 'pending',
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}
export function queueUrl(location: QueueLocation, id?: number) {
  const params = new URLSearchParams({
    source: location.source,
    status: location.status,
  });
  if (location.page > 1) {
    params.set('page', String(location.page));
  }
  return '/admin/resumes' + (id ? '/' + id : '') + '?' + params.toString();
}

export const sourceLabel = (source: Source | 'all' | 'manual') =>
  source === 'work'
    ? 'Work.ua'
    : source === 'robotaua'
      ? 'Robota.ua'
      : source === 'manual'
        ? 'Вручную'
        : 'Все источники';
