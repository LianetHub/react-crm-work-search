import { messengerTarget, type Messenger } from '@/entities/candidate';
import { candidatePreviewStyles as styles } from '@/widgets/candidate-preview/styles';

export function CandidateContacts({
    onContact,
    phone,
    className,
}: {
    onContact?: (service: Messenger) => void;
    phone: string | null;
    className?: string;
}) {
    const services = (['telegram', 'whatsapp', 'viber'] as const).filter(
        (service) => 'url' in messengerTarget(phone, service),
    );
    if (!onContact || services.length === 0) {
        return null;
    }
    const labels = {
        telegram: 'Telegram',
        whatsapp: 'WhatsApp',
        viber: 'Viber',
    };

    return (
        <div
            className={`crm-element crm-layout ${styles.contacts} ${className ?? ''}`}
        >
            {services.map((service) => (
                <button
                    type="button"
                    key={service}
                    className={`crm-element crm-action crm-control ${styles[service]}`}
                    onClick={() => onContact(service)}
                >
                    <img
                        className="crm-element crm-image"
                        src={`/design/candidates/${service}.svg`}
                        alt=""
                    />
                    <span className="crm-element crm-content">
                        {labels[service]}
                    </span>
                </button>
            ))}
        </div>
    );
}
