import fs from 'node:fs';
import path from 'node:path';
import { compile } from 'sass';

const root = path.resolve('src');
const files = fs
    .readdirSync(root, { recursive: true })
    .filter((file) => /\.(s?css)$/.test(file));
const failures = [];
let rules = 0;

function selectors(css, visit) {
    const stack = [];
    let start = 0;
    let quote = '';
    let comment = false;
    for (let i = 0; i < css.length; i++) {
        const c = css[i];
        const next = css[i + 1];
        if (comment) {
            if (c === '*' && next === '/') {
                comment = false;
                i++;
                start = i + 1;
            }
            continue;
        }
        if (quote) {
            if (c === quote && css[i - 1] !== '\\') quote = '';
            continue;
        }
        if (c === '/' && next === '*') {
            comment = true;
            i++;
            continue;
        }
        if (c === '"' || c === "'") {
            quote = c;
            continue;
        }
        if (c === '{') {
            const selector = css.slice(start, i).trim();
            if (
                !selector.startsWith('@') &&
                !stack.some((s) => /^@(?:-\w+-)?keyframes\b/.test(s))
            ) {
                visit(selector, stack);
            }
            stack.push(selector);
            start = i + 1;
        } else if (c === '}') {
            stack.pop();
            start = i + 1;
        } else if (c === ';') {
            start = i + 1;
        }
    }
}

function hasTag(selector) {
    return selector
        .replace(/\[[^\]]*\]/g, '')
        .replace(/:nth(?:-last)?-(?:child|of-type)\([\d\s+n-]+\)/g, '')
        .replace(/\.[\w-]+|::?[\w-]+/g, '')
        .replace(/\b(?:odd|even|n)\b/g, '')
        .match(/[a-zA-Z][\w-]*/)?.[0];
}

function remSteps(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return false;
    return Math.abs(number * 4 - Math.round(number * 4)) < 1e-9;
}

function checkSpacing(css, file) {
    for (const match of css.matchAll(/([\w-]+)\s*:\s*([^;{}]+);/g)) {
        const [, property, value] = match;
        // Hairlines, focus strokes and shadows are drawing primitives, not layout units.
        if (
            (property.startsWith('border') && !property.endsWith('radius')) ||
            ['outline', 'outline-width', 'box-shadow', 'text-shadow'].includes(
                property,
            )
        ) {
            continue;
        }
        if (['width', 'height'].includes(property) && value.trim() === '1px')
            continue;

        for (const length of value.matchAll(/(?<![\w.])(-?\d+(?:\.\d+)?)px/g)) {
            const px = Number(length[1]);
            if (px === 1) continue;
            failures.push(
                `${file}: prefer rem for ${property}: ${value}; keep only hairlines/focus/shadows in px`,
            );
        }

        for (const length of value.matchAll(
            /(?<![\w.])(-?\d+(?:\.\d+)?)rem/g,
        )) {
            if (!remSteps(length[1])) {
                failures.push(
                    `${file}: off-grid ${property}: ${value}; use a multiple of 0.25rem`,
                );
            }
        }
    }
}

for (const file of files) {
    const absolute = path.join(root, file);
    const source = fs
        .readFileSync(absolute, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
    if (/(?:^|[;{}])\s*font\s*:/m.test(source)) {
        failures.push(
            `${file}: expand font shorthand into explicit font-family, font-size, font-weight, font-style and line-height properties`,
        );
    }
    const css = compile(absolute, { style: 'expanded' }).css;
    checkSpacing(css, file);
    selectors(css, (selector) => {
        rules++;
        const tag = hasTag(selector);
        if (tag) failures.push(`${file}: type selector ${tag}: ${selector}`);
        if (/\[class\s*[*^$]=/.test(selector)) {
            failures.push(
                `${file}: generated class-name matching: ${selector}`,
            );
        }
        if (/[*&#]/.test(selector.replace(/\[[^\]]*\]/g, ''))) {
            failures.push(`${file}: use an explicit class: ${selector}`);
        }
        if (!selector.includes('.'))
            failures.push(`${file}: missing class: ${selector}`);
    });
}

for (const file of fs
    .readdirSync(root, { recursive: true })
    .filter((file) => file.endsWith('.tsx'))) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    for (const match of source.matchAll(
        /\b(size|width|height|menuWidth)=\{([^{}]+)\}/g,
    )) {
        for (const number of match[2].matchAll(
            /(?:^|[?:])\s*(\d+)\s*(?=[:)]|$)/g,
        )) {
            if (Number(number[1]) % 4) {
                failures.push(`${file}: off-grid JSX ${match[1]}=${number[1]}`);
            }
        }
    }
}

if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
} else {
    console.log(
        `Styles: ${files.length} files, ${rules} rules; class selectors only; rem 0.25 grid and JSX dimensions checked.`,
    );
}
