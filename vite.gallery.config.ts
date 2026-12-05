import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'node:path';

// The gallery: one page that mounts a fixture of the specification, named in the address (`?fixture=button.default`), and the page of the contrast of the colours in force.
// The stylesheet is compiled first into build/gallery-public and copied by Vite as a public file.
export default defineConfig({
    root: resolve(import.meta.dirname, 'gallery'),
    plugins: [vue()],
    publicDir: resolve(import.meta.dirname, 'build/gallery-public'),
    build: {
        outDir: resolve(import.meta.dirname, 'build/gallery'),
        emptyOutDir: true,
        rollupOptions: { input: { index: resolve(import.meta.dirname, 'gallery/index.html'), contrast: resolve(import.meta.dirname, 'gallery/contrast.html') } },
    },
});
