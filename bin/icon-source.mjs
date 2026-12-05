import fs from 'node:fs';
import path from 'node:path';

/** The name of each icon of the specification and the name of its file in the 24 pixel outline set of Heroicons (MIT). */
export const NAMES = {
    'check': 'check',
    'chevron-down': 'chevron-down',
    'chevron-up': 'chevron-up',
    'close': 'x-mark',
    'eye': 'eye',
    'eye-off': 'eye-slash',
    'info': 'information-circle',
    'minus': 'minus',
    'plus': 'plus',
    'search': 'magnifying-glass',
    'upload': 'arrow-up-tray',
    'warning': 'exclamation-triangle',
};

const ROUNDED_PATH = /<path stroke-linecap="round" stroke-linejoin="round" d="([^"']+)"\s*\/>/g;

function isEveryPathRounded(rounded, svg) {
    return rounded.length > 0 && rounded.length === (svg.match(/<path\b/g) ?? []).length;
}

/** The path data of an icon file. Every path must be a rounded one: the component writes the rounding itself. */
export function pathsOf(svg, name) {
    const paths = [...svg.matchAll(ROUNDED_PATH)].map((match) => match[1]);

    if (!isEveryPathRounded(paths, svg)) {
        throw new Error(`The icon [${name}] has a path that is not a rounded path.`);
    }

    return paths;
}

function readText(file) {
    if (!fs.existsSync(file)) {
        throw new Error(`The file [${file}] cannot be read.`);
    }

    return fs.readFileSync(file, 'utf8');
}

function entry([name, source], folder) {
    const paths = pathsOf(readText(path.join(folder, `${source}.svg`)), name);

    return `    '${name}': [${paths.map((data) => `'${data}'`).join(', ')}],`;
}

/** The source of `components/icons.ts` made from the icons of the Heroicons package, and the licence text of that package. */
export function generate(packageFolder) {
    const folder = path.join(packageFolder, '24/outline');

    return {
        icons: [
            '// Generated from the icons of the specification by bin/build-icons.mjs: do not edit.',
            '/** The paths of each icon of the specification, from the 24 pixel outline set. */',
            'export const icons: Record<string, string[]> = {',
            ...Object.entries(NAMES).map((pair) => entry(pair, folder)),
            '};',
            '',
        ].join('\n'),
        license: readText(path.join(packageFolder, 'LICENSE')),
    };
}
