/** Match contract paths regardless of the deployment prefix in the API base URL. */
export function apiPath(url: string | URL): string {
    const path = new URL(url).pathname;
    const start = path.indexOf('/api/v1/');

    return start === -1 ? path : path.slice(start);
}
