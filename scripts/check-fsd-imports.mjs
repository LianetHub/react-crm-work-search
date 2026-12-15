import fs from 'node:fs';
import path from 'node:path';

const roots = ['src', 'tests'].map((dir) => path.resolve(dir));
const aliasDeep =
    /from\s+['"](@\/(?:pages|widgets|features|entities|shared\/ui)\/[a-z0-9-]+)(\/[^'"]+)['"]/g;
const relativeDeep =
    /from\s+['"]((?:\.\.\/)+(?:pages|widgets|features|entities|shared\/ui)\/[a-z0-9-]+)(\/[^'"]+)['"]/g;
const failures = [];

function isPublicEntry(rest) {
    return (
        rest === '/styles' ||
        rest === '/styles.ts' ||
        rest === '/types' ||
        rest === '/types.ts'
    );
}

function sliceRootFromBarrel(barrel) {
    return 'src/' + barrel.slice(2) + '/';
}

function walk(dir) {
    if (!fs.existsSync(dir)) {
        return;
    }
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walk(full);
            continue;
        }
        if (!/\.(tsx?)$/.test(entry.name)) {
            continue;
        }
        const text = fs.readFileSync(full, 'utf8');
        const relative = path
            .relative(process.cwd(), full)
            .split(path.sep)
            .join('/');
        for (const match of text.matchAll(aliasDeep)) {
            const barrel = match[1];
            const rest = match[2];
            if (isPublicEntry(rest)) {
                continue;
            }
            const kitRoot = sliceRootFromBarrel(barrel);
            if (relative.startsWith(kitRoot)) {
                continue;
            }
            failures.push(relative + ': deep import of ' + match[0].slice(5));
        }
        for (const match of text.matchAll(relativeDeep)) {
            const kitPath = match[1];
            const rest = match[2];
            if (isPublicEntry(rest)) {
                continue;
            }
            const parts = kitPath.split('/');
            let idx = parts.findIndex((part) =>
                ['pages', 'widgets', 'features', 'entities'].includes(part),
            );
            if (idx === -1) {
                idx = parts.findIndex(
                    (part, index) =>
                        part === 'shared' && parts[index + 1] === 'ui',
                );
                if (idx !== -1) {
                    const slice = parts[idx + 2];
                    const kitRoot = 'src/shared/ui/' + slice + '/';
                    if (!relative.startsWith(kitRoot)) {
                        failures.push(
                            relative + ': deep import of ' + match[0].slice(5),
                        );
                    }
                    continue;
                }
            }
            if (idx === -1) {
                continue;
            }
            const layer = parts[idx];
            const slice = parts[idx + 1];
            const kitRoot = 'src/' + layer + '/' + slice + '/';
            if (relative.startsWith(kitRoot)) {
                continue;
            }
            failures.push(relative + ': deep import of ' + match[0].slice(5));
        }
    }
}

for (const root of roots) {
    walk(root);
}

if (failures.length > 0) {
    console.error('FSD import check failed:');
    for (const failure of failures) {
        console.error('- ' + failure);
    }
    process.exit(1);
}

console.log('FSD import check passed.');
