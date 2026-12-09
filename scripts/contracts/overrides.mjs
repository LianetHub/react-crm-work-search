// Corrections backed by the live acceptance on 2026-12-07.
// Preserve the downloaded OpenAPI so backend inconsistencies stay visible.
export function applyContractOverrides(spec) {
    spec.components.schemas.AuthTokenPair = {
        type: 'object',
        required: ['access', 'refresh'],
        properties: {
            access: { type: 'string', minLength: 1 },
            refresh: { type: 'string', minLength: 1 },
        },
    };
    spec.paths['/api/v1/token/'].post.responses['200'].content[
        'application/json'
    ].schema = {
        $ref: '#/components/schemas/AuthTokenPair',
    };
    // Python's Unicode-aware \w differs from JavaScript's ASCII-only \w.
    spec.components.schemas.CurrentUser.properties.username.pattern =
        '^[\\p{L}\\p{N}_.@+\\-]+$';
    return spec;
}
