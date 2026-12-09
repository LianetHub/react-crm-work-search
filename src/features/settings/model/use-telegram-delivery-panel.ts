import { runtime } from '@/app/runtime';
import { DELIVERY_LABELS } from '@/shared/api/settings';
import { useSettingsAction, useTelegramDelivery } from '../model/use-settings';

export function useTelegramDeliveryPanel() {
    const query = useTelegramDelivery();

    const action = useSettingsAction('telegram');

    const data = query.data?.kind === 'ok' ? query.data.data : undefined;

    function getDeliveryLabel() {
        if (query.isPending) {
            return 'Проверяем доставку…';
        }
        if (data) {
            return DELIVERY_LABELS[data.state];
        }

        return 'Статус доставки неизвестен';
    }

    const refresh = () =>
        void action.run(
            () => runtime.services.settings.delivery(),
            'Статус доставки обновлён',
        );

    return { refresh, query, action, data, getDeliveryLabel };
}
