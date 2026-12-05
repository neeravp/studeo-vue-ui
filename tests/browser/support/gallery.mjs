import { execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const galleryFolder = path.join(root, 'build/gallery');

/**
 * The names of the components that are implemented: those that have a file in `components/`
 * (`StudeoCodeInput.vue` is `code-input`). The page of the gallery uses the same rule.
 */
export function implementedComponents(folder = path.join(root, 'components')) {
    if (!fs.existsSync(folder)) {
        return [];
    }

    return fs
        .readdirSync(folder)
        .filter((name) => /^Studeo[A-Za-z0-9]+\.vue$/.test(name))
        .map((name) => name.slice('Studeo'.length, -'.vue'.length).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase())
        .sort();
}

/** Builds the gallery: the stylesheet (Tailwind CLI) first, then the page (Vite), which copies the stylesheet. */
export function buildGallery() {
    fs.rmSync(galleryFolder, { recursive: true, force: true });
    fs.rmSync(path.join(root, 'build/gallery-public'), { recursive: true, force: true });

    const options = { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] };

    execFileSync(path.join(root, 'node_modules/.bin/tailwindcss'), ['-i', 'gallery/gallery.css', '-o', 'build/gallery-public/studeo.css'], options);
    execFileSync(path.join(root, 'node_modules/.bin/vite'), ['build', '-c', 'vite.gallery.config.ts'], options);
}

/** The names of the fixtures that a fixture refers to: the fixtures in its slots and the fixture that holds it. */
function references(fixture) {
    const names = [];

    for (const slot of Object.values(fixture.slots)) {
        for (const item of Array.isArray(slot) ? slot : [slot]) {
            if (typeof item === 'object' && item !== null && typeof item.fixture === 'string') {
                names.push(item.fixture);
            }
        }
    }

    if (fixture.in !== undefined) {
        names.push(fixture.in.fixture);
    }

    return names;
}

/**
 * What is wrong with the implemented components: a component that is not in the specification, a
 * fixture that refers to a fixture of a component that is not implemented (the gallery cannot show
 * it), a component without a scenario, a scenario whose fixture is not a fixture of its component.
 * An empty list is right.
 *
 * @param {{components: Array, scenarios: Array, implemented: string[]}} input
 * @returns {string[]}
 */
export function guardProblems({ components, scenarios, implemented }) {
    const problems = [];
    const available = new Set(components.filter((component) => implemented.includes(component.name)).flatMap((component) => component.fixtures.map((fixture) => `${component.name}.${fixture.name}`)));

    for (const name of implemented) {
        const component = components.find((candidate) => candidate.name === name);

        if (component === undefined) {
            problems.push(`${name} has a file but is not in the specification`);
            continue;
        }

        for (const fixture of component.fixtures) {
            for (const reference of references(fixture)) {
                if (!available.has(reference)) {
                    problems.push(`the fixture ${name}.${fixture.name} refers to ${reference}, which does not exist or belongs to a component that is not implemented`);
                }
            }
        }

        if (!scenarios.some((scenario) => scenario.component === name)) {
            problems.push(`the component ${name} has no scenario`);
        }

        for (const scenario of scenarios.filter((candidate) => candidate.component === name)) {
            if (!component.fixtures.some((fixture) => `${name}.${fixture.name}` === scenario.fixture)) {
                problems.push(`the scenario ${scenario.id} names the fixture ${scenario.fixture}, which ${name} does not have`);
            }
        }
    }

    return problems;
}

/** The address of the page of a fixture on a gallery server. */
export function fixtureUrl(baseUrl, fixture) {
    return `${baseUrl}/index.html?fixture=${fixture}`;
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

/** The file of a request path, or null: the page, the page of the contrast, their scripts and the stylesheet, nothing else. */
export function galleryFile(pathname) {
    if (pathname === '/' || pathname === '/index.html') {
        return path.join(galleryFolder, 'index.html');
    }

    if (pathname === '/contrast.html') {
        return path.join(galleryFolder, 'contrast.html');
    }

    if (pathname === '/studeo.css') {
        return path.join(galleryFolder, 'studeo.css');
    }

    const asset = /^\/assets\/([A-Za-z0-9_.-]+\.js)$/.exec(pathname);

    return asset === null ? null : path.join(galleryFolder, 'assets', asset[1]);
}

/** Starts a static server on a free port of the loopback address that serves the built gallery. */
export async function startGalleryServer() {
    const server = http.createServer((request, response) => {
        const file = galleryFile(new URL(request.url ?? '/', 'http://127.0.0.1').pathname);

        if (file === null || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
            response.statusCode = 404;
            response.end('Not found');

            return;
        }

        response.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream');
        fs.createReadStream(file).pipe(response);
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

    return {
        baseUrl: `http://127.0.0.1:${server.address().port}`,
        close: () => new Promise((resolve) => server.close(resolve)),
    };
}
