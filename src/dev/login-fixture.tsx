import { useSearchParams } from 'react-router-dom';
import { LoginForm, type LoginState } from '@/features/auth';
export function LoginFixture() {
  const [params] = useSearchParams();
  const states: LoginState[] = [
    'default',
    'loading',
    'credentials',
    'invalid',
    'server',
    'expired',
  ];
  const state = states.find((s) => s === params.get('state')) ?? 'default';
  const filled = ['loading', 'credentials', 'server'].includes(state);
  return (
    <LoginForm
      state={state}
      username={filled ? 'alexey' : ''}
      password={filled ? 'demopass' : ''}
      usernameError={state === 'invalid' ? 'Введите логин' : undefined}
      passwordError={state === 'invalid' ? 'Введите пароль' : undefined}
      onUsername={() => {}}
      onPassword={() => {}}
      onSubmit={() => {}}
    />
  );
}
