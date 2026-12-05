import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const mounts = {
    '/fixtures/': path.join(root, 'tests/browser/fixtures'),
    '/dist/': path.join(root, 'dist'),
    '/node_modules/': path.join(root, 'node_modules'),
    '/css/': path.join(root, 'resources/css'),
};

const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
};

/**
 * Starts a static server on a free port of the loopback address. It serves
 * only the fixtures folder, the built script folder, the stylesheet folder and node_modules, and
 * refuses any other path.
 */
export async function startServer() {
    const server = http.createServer((request, response) => {
        const url = new URL(request.url ?? '/', 'http://127.0.0.1');
        let file = null;

        for (const [prefix, folder] of Object.entries(mounts)) {
            if (url.pathname.startsWith(prefix)) {
                const candidate = path.resolve(folder, decodeURIComponent(url.pathname.slice(prefix.length)));
                if (candidate.startsWith(folder + path.sep)) {
                    file = candidate;
                }
            }
        }

        if (file === null || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
            response.statusCode = 404;
            response.end('Not found');
            return;
        }

        response.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream');
        fs.createReadStream(file).pipe(response);
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();

    return {
        baseUrl: `http://127.0.0.1:${address.port}`,
        close: () => new Promise((resolve) => server.close(resolve)),
    };
}
