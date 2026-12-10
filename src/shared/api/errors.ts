const STATUS_MESSAGES: Record<number, string> = {
    400: 'Некорректный запрос',
    401: 'Нужно войти',
    403: 'Недостаточно прав',
    404: 'Не найдено',
    409: 'Конфликт',
    502: 'Сервер недоступен',
};

export class ApiError extends Error {
    readonly status: number;
    readonly fields: Readonly<Record<string, string>>;
    readonly details: unknown;

    constructor(
        status: number,
        message: string,
        fields: Record<string, string> = {},
        details?: unknown,
    ) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.fields = fields;
        this.details = details;
    }
}

export async function readApiError(
    response: Response,
    statusMessages?: Partial<Record<number, string>>,
): Promise<ApiError> {
    const fallback =
        statusMessages?.[response.status] ??
        STATUS_MESSAGES[response.status] ??
        `Ошибка ${response.status}`;
    const text = await response.text();
    if (text.trim() === '') {
        return new ApiError(response.status, fallback);
    }

    let body: unknown;
    try {
        body = JSON.parse(text);
    } catch {
        return new ApiError(response.status, fallback);
    }

    if (typeof body === 'string' && body.trim() !== '') {
        return new ApiError(response.status, body, {}, body);
    }

    if (Array.isArray(body)) {
        return new ApiError(
            response.status,
            firstArrayText(body) ?? fallback,
            {},
            body,
        );
    }

    if (typeof body !== 'object' || body === null) {
        return new ApiError(response.status, fallback, {}, body);
    }

    const record = body as Record<string, unknown>;
    const detail = readDetail(record.detail);
    const fields = readFields(record);
    if (detail) {
        return new ApiError(response.status, detail, fields, body);
    }

    const firstField = Object.values(fields)[0];

    return new ApiError(response.status, firstField ?? fallback, fields, body);
}

export async function readErrorMessage(response: Response): Promise<string> {
    const fallback =
        STATUS_MESSAGES[response.status] ?? `Ошибка ${response.status}`;
    const text = await response.text();
    if (text.trim() === '') {
        return fallback;
    }

    let body: unknown;
    try {
        body = JSON.parse(text);
    } catch {
        return fallback;
    }

    if (typeof body === 'string' && body.trim() !== '') {
        return body;
    }

    if (typeof body !== 'object' || body === null) {
        return fallback;
    }

    if (Array.isArray(body)) {
        return firstArrayText(body) ?? fallback;
    }

    const record = body as Record<string, unknown>;
    if (typeof record.detail === 'string' && record.detail.trim() !== '') {
        return record.detail;
    }

    const detailText = firstArrayText(record.detail);
    if (detailText) {
        return detailText;
    }

    for (const value of Object.values(record)) {
        const message = firstArrayText(value);
        if (message) {
            return message;
        }
    }

    return fallback;
}

function readDetail(value: unknown): string | null {
    if (typeof value === 'string' && value.trim() !== '') {
        return value;
    }

    return firstArrayText(value);
}

function readFields(record: Record<string, unknown>): Record<string, string> {
    const fields: Record<string, string> = {};
    for (const [key, value] of Object.entries(record)) {
        if (key === 'detail') {
            continue;
        }

        const message = readFieldMessage(value);
        if (message) {
            fields[key] = message;
        }
    }

    return fields;
}

function readFieldMessage(value: unknown): string | null {
    if (typeof value === 'string' && value.trim() !== '') {
        return value;
    }

    return firstArrayText(value);
}

function firstArrayText(value: unknown): string | null {
    if (!Array.isArray(value)) {
        return null;
    }

    for (const item of value) {
        if (typeof item === 'string' && item.trim() !== '') {
            return item;
        }

        const nested = firstArrayText(item);
        if (nested) {
            return nested;
        }
    }

    return null;
}
