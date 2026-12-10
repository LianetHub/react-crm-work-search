import { ArrowLeftIcon } from '@phosphor-icons/react';
import { AccessScreen } from './access-screen';

export function RouteError({ code, home }: { code: 403 | 404; home: string }) {
    return (
        <AccessScreen
            code={String(code)}
            title={
                code === 403
                    ? 'Нет доступа к этому разделу'
                    : 'Страница не найдена'
            }
            text={
                code === 403
                    ? 'Этот раздел недоступен для вашей роли. Вернитесь в свой кабинет или обратитесь к администратору.'
                    : 'Возможно, ссылка устарела или в адресе есть ошибка. Вернитесь в свой кабинет, чтобы продолжить работу.'
            }
            actionLabel={code === 403 ? 'В мой кабинет' : 'В кабинет'}
            actionIcon={
                <ArrowLeftIcon className="crm-element crm-icon" size={20} />
            }
            actionTo={home}
        />
    );
}
