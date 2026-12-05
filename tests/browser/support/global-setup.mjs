import { buildGallery } from './gallery.mjs';

/** The gallery is built once for the whole run, before any project starts; the workers only serve it. */
export default function buildTheGalleryOnce() {
    buildGallery();
}
