import type { Messenger } from '@/entities/candidate';
import { candidatePreviewStyles as styles } from '@/widgets/candidate-preview/styles';
export function CandidateContacts({
  onContact,
  disabled,
  className,
}: {
  onContact?: (service: Messenger) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`crm-element crm-layout ${styles.contacts} ${className ?? ''}`}
    >
      {(['telegram', 'whatsapp', 'viber'] as const).map((service, index) => (
        <button
          type="button"
          key={service}
          className={`crm-element crm-action crm-control ${styles[service]}`}
          onClick={() => onContact?.(service)}
          aria-disabled={disabled || !onContact}
        >
          <img
            className="crm-element crm-image"
            src={`/design/candidates/${service}.svg`}
            alt=""
          />
          <span className="crm-element crm-content">
            {['Telegram', 'WhatsApp', 'Viber'][index]}
          </span>
        </button>
      ))}
    </div>
  );
}
