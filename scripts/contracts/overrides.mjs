// Translate Python's Unicode username pattern without changing API fields.
export function applyContractOverrides(spec) {
    for (const schema of Object.values(spec.components.schemas)) {
        const username = schema.properties?.username;
        if (username?.pattern === '^[\\w.@+-]+$') {
            username.pattern = '^[\\p{L}\\p{N}_.@+\\-]+$';
        }
    }
    return spec;
}
