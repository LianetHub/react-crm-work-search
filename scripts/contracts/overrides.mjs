// Translate Python's Unicode username pattern without changing API fields.
export function applyContractOverrides(spec) {
    // Both create/update examples and the backend contract return null until login.
    spec.components.schemas.RobotaAccount.properties.authorized_at.nullable = true;
    for (const schema of Object.values(spec.components.schemas)) {
        const username = schema.properties?.username;
        if (username?.pattern === '^[\\w.@+-]+$') {
            username.pattern = '^[\\p{L}\\p{N}_.@+\\-]+$';
        }
    }
    // The deployed endpoint returns one group object. Swagger wraps it in an array.
    const response =
        spec.paths['/api/v1/admin/cities/'].get.responses['200'].content[
            'application/json'
        ];
    if (response.schema.type === 'array') {
        response.schema = { anyOf: [response.schema, response.schema.items] };
    }
    return spec;
}
