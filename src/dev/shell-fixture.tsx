import { useSearchParams } from 'react-router-dom';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { Shell } from '@/widgets/shell';
import { RouteError } from '@/app/route-error';
import { AccessScreen } from '@/app/access-screen';
import { ArrowClockwise } from '@phosphor-icons/react';
export function ShellFixture() {
  const narrow = useNarrowViewport();
  const [params] = useSearchParams();
  const admin = params.get('role') === 'admin';
  const code = params.get('error');
  if (code === '403' || code === '404') {
    return <RouteError code={Number(code) as 403 | 404} home="/__dev/shell" />;
  }
  if (code === '500') {
    return (
      <AccessScreen
        code="500"
        title="Не удалось загрузить страницу"
        text="Сервис временно недоступен. Попробуйте ещё раз через некоторое время."
        note="Если ошибка повторяется, обратитесь к администратору"
        actionLabel="Попробовать снова"
        actionIcon={
          <ArrowClockwise
            className="crm-element crm-icon"
            data-refresh-icon
            size={20}
          />
        }
        secondaryLabel="В кабинет"
      />
    );
  }
  return (
    <Shell
      activePath={admin ? '/admin/resumes' : '/app/candidates/1'}
      profile={{
        id: admin && narrow ? '002' : '001',
        username: admin ? 'figma-admin' : 'figma-client',
        displayName: admin ? (narrow ? 'Администратор' : 'Ирина') : 'Алексей',
        role: admin ? 'admin' : 'client',
      }}
      avatarLabel={admin ? 'ИС' : 'АЛ'}
      newCount={3}
      onLogout={() => {}}
    >
      <h1
        className="crm-element crm-title"
        style={{ margin: 0, fontSize: 24, lineHeight: '36px' }}
      >
        Кандидаты
      </h1>
    </Shell>
  );
}
