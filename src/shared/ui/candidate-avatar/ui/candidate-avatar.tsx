import { useState } from 'react';
import { UserIcon } from '@phosphor-icons/react';

/** Use the same fallback in the list, preview and full candidate card. */
export function CandidateAvatar({
    name,
    src,
    className,
}: {
    name: string | null;
    src: string | null;
    className?: string;
}) {
    const [failed, setFailed] = useState<string>();
    const initials = name
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => Array.from(part)[0] ?? '')
        .join('')
        .toLocaleUpperCase();

    return (
        <span
            className={`crm-element crm-content ${className ?? ''}`}
            data-candidate-avatar
            aria-hidden="true"
        >
            {src && failed !== src ? (
                <img
                    className="crm-element crm-image"
                    src={src}
                    alt=""
                    onError={() => setFailed(src)}
                />
            ) : (
                initials || (
                    <UserIcon className="crm-element crm-icon" size={28} />
                )
            )}
        </span>
    );
}
