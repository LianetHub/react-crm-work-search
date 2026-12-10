import { Text, Title } from '@/shared/ui/typography';
import type { Source } from '@/shared/api/contracts';
import { ResultState } from '@/shared/ui/result-state';
import { sourceName } from '@/features/subscriptions';
import { subscriptionsPanelStyles as styles } from '@/widgets/subscriptions-panel/styles';

export function SubscriptionAccessView({
    source,
    onSubscriptions,
}: {
    source: Source | 'all';
    onSubscriptions: () => void;
}) {
    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            data-subscriptions
        >
            <header className="crm-element crm-header">
                <Title
                    as="h1"
                    className={`crm-element crm-title ${styles.headingTitle}`}
                >
                    Доступ по подписке
                </Title>
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles.headingText}`}
                >
                    {source === 'all'
                        ? 'Нет доступных источников'
                        : `${sourceName(source)} — подписка не подключена`}
                </Text>
            </header>
            <div className={`crm-element crm-layout ${styles.result}`}>
                <ResultState
                    title={
                        source === 'all'
                            ? 'Нет доступа к резюме'
                            : 'Нет доступа к источнику'
                    }
                    text="Для новых резюме нужна активная подписка. Ранее полученной базы нет. Другой источник можно выбрать в меню."
                    actionLabel="Посмотреть подписки"
                    onAction={onSubscriptions}
                />
            </div>
        </section>
    );
}
