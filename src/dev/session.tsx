import { useNavigate, useSearchParams } from 'react-router-dom';
import { useServiceSession } from '@/app/use-service-session';
import { runtime } from '@/app/runtime';
import { safeReturnTo } from '@/app/route-map';
export function DemoSession() {
  const { login, pending, issue } = useServiceSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  if (runtime.mode !== 'mock') {
    return (
      <p className="crm-element crm-text">
        Демовход доступен только в режиме mock.
      </p>
    );
  }
  async function enter(role: 'client' | 'admin') {
    const result = await login(role, 'demo');
    if (result.kind === 'ok') {
      navigate(safeReturnTo(result.data.role, params.get('next')), {
        replace: true,
      });
    }
  }
  return (
    <main className="crm-element crm-main" style={{ padding: 32 }}>
      <h1 className="crm-element crm-title">Демосессия</h1>
      <p className="crm-element crm-text">
        ДЕМО · данные в памяти. Это служебный стенд, экран входа — Stage 06.
      </p>
      <button
        className="crm-element crm-action crm-control"
        disabled={pending}
        onClick={() => void enter('client')}
      >
        Войти как клиент
      </button>
      <button
        className="crm-element crm-action crm-control"
        disabled={pending}
        onClick={() => void enter('admin')}
      >
        Войти как администратор
      </button>
      {issue && (
        <p className="crm-element crm-text" role="alert">
          {issue}
        </p>
      )}
    </main>
  );
}
