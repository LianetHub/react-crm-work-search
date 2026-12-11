import type { Source } from '../api/contracts';

export interface ResumeLink {
    source: Source;
    externalId: string;
    url: string;
}

export function buildResumeUrl(
    source: Source | 'manual',
    externalId: string,
): string | undefined {
    if (!/^[1-9]\d*$/.test(externalId)) {
        return undefined;
    }
    if (source === 'work') {
        return `https://www.work.ua/resumes/${externalId}/`;
    }
    if (source === 'robotaua') {
        return `https://robota.ua/candidates/${externalId}`;
    }
    return undefined;
}

/** Local address validation only. The service fetches the source and checks availability. */
export function parseResumeLink(value: string): ResumeLink | null {
    try {
        const url = new URL(value.trim());
        const hasCredentials = Boolean(url.username || url.password);

        if (url.protocol !== 'https:' || hasCredentials || url.port) {
            return null;
        }

        const host = url.hostname.toLowerCase();

        function getSource(): 'work' | 'robotaua' | null {
            if (host === 'work.ua' || host === 'www.work.ua') {
                return 'work';
            }
            if (host === 'robota.ua' || host === 'www.robota.ua') {
                return 'robotaua';
            }

            return null;
        }

        const source = getSource();

        if (!source) {
            return null;
        }

        const pattern =
            source === 'work'
                ? /^\/resumes\/([1-9]\d*)\/?$/
                : /^\/candidates\/([1-9]\d*)\/?$/;
        const match = url.pathname.match(pattern);

        if (!match) {
            return null;
        }

        const externalId = match[1];
        const canonicalUrl =
            source === 'work'
                ? `https://www.work.ua/resumes/${externalId}/`
                : `https://robota.ua/candidates/${externalId}`;

        return {
            source,
            externalId,
            url: canonicalUrl,
        };
    } catch {
        return null;
    }
}
