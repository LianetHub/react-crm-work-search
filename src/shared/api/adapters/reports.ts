import type { WireClient } from '../wire';
import { unavailable, type Services } from '../contracts';
import { apiSource } from '../query';
import { map, missing, page, knownSource } from '../mappers';

export function createReportsServices(
  wire: WireClient,
): Pick<Services, 'statistics' | 'audit'> {
  return {
    statistics: {
      read: async (q) => {
        if (
          !Number.isFinite(Date.parse(q.startAt)) ||
          !Number.isFinite(Date.parse(q.endAt)) ||
          Date.parse(q.startAt) >= Date.parse(q.endAt)
        ) {
          return {
            kind: 'error',
            code: 'validation',
            message: 'Нужен корректный явный интервал.',
          };
        }
        return map(
          await wire('admin_resumes_statistics_retrieve', {
            query: {
              source: q.source === 'all' ? 'all' : apiSource(q.source),
              start_at: q.startAt,
              end_at: q.endAt,
            },
          }),
          (d) => ({
            source: d.source === 'all' ? 'all' : knownSource(d.source),
            startAt: d.start_at,
            endAt: d.end_at,
            manual: d.manually_approved,
            automatic: d.automatically_approved,
            pending: d.pending_approval,
            total: d.total_approved,
          }),
        );
      },
    },
    audit: {
      employees: missing('A14', 'Справочник сотрудников ещё не описан.'),
      summary: missing(
        'A14',
        'Сводка активности и статус доставки ещё не описаны.',
      ),
      list: async (q) => {
        const SUPPORTED_EVENTS = [
          'resume.created',
          'resume.imported',
          'resume.pending_deleted',
          'resume.approved',
          'resume.rejected',
          'resume.trashed',
          'city.created',
          'city.updated',
        ] as const;
        const event = SUPPORTED_EVENTS.find((event) => event === q.event);
        const objectType = (
          ['resume', 'resume_collection', 'city'] as const
        ).find((value) => value === q.objectType);
        const hasUnsupportedFilter =
          q.system || (q.event && !event) || (q.objectType && !objectType);
        if (hasUnsupportedFilter) {
          return unavailable('A14', 'Этот фильтр журнала ещё не описан в API.');
        }
        return map(
          await wire('admin_audit_logs_list', {
            query: {
              page: q.page,
              page_size: q.pageSize,
              start_at: q.startAt,
              end_at: q.endAt,
              event,
              object_type: objectType,
              object_id: q.objectId,
              user_id: q.userId,
              username: q.username,
              request_id: q.requestId,
            },
          }),
          (d) =>
            page(d, (row) => ({
              id: row.id,
              occurredAt: row.occurred_at,
              user: row.user,
              event: row.event,
              objectType: row.object_type,
              objectId: row.object_id,
              requestId: row.request_id,
              body: row.body,
            })),
        );
      },
    },
  };
}
