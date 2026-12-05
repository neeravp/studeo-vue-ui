/**
 * The arithmetic of the image crop, with no browser in it: where the picture is, how far it may be scaled, which part of it
 * lies inside the frame and how large the file made from that part is. Lengths of the frame are in pixels of the screen, lengths
 * of the picture and of the part in pixels of the picture. The view is the scale (a multiple of the smallest scale that covers
 * the frame) and the point of the picture that lies in the middle of the frame.
 */
export interface Size {
    width: number;
    height: number;
}

export interface View {
    zoom: number;
    cx: number;
    cy: number;
}

export interface Part {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
    width: number;
    height: number;
}

/** The smallest scale at which the picture covers the frame. */
export function coverScale(source: Size, frame: Size): number {
    return Math.max(frame.width / source.width, frame.height / source.height);
}

/**
 * The largest zoom: the limit of the author, and never so large that the part inside the frame has fewer pixels than the file to
 * make. A picture that is smaller than the file cannot be zoomed.
 */
export function zoomLimit(source: Size, frame: Size, output: Size, maxZoom: number): number {
    const cover = coverScale(source, frame);
    const guard = Math.min(frame.width / (cover * output.width), frame.height / (cover * output.height));

    return Math.max(1, Math.min(maxZoom, guard));
}

/** The view that shows the middle of the picture at the smallest scale. */
export function home(source: Size): View {
    return { zoom: 1, cx: source.width / 2, cy: source.height / 2 };
}

/** The view moved so that the picture still covers the frame. */
export function clamp(view: View, source: Size, frame: Size, limit: number): View {
    const zoom = Math.min(Math.max(view.zoom, 1), limit);
    const scale = coverScale(source, frame) * zoom;
    const halfWidth = Math.min(frame.width / scale, source.width) / 2;
    const halfHeight = Math.min(frame.height / scale, source.height) / 2;

    return {
        zoom,
        cx: Math.min(Math.max(view.cx, halfWidth), source.width - halfWidth),
        cy: Math.min(Math.max(view.cy, halfHeight), source.height - halfHeight),
    };
}

/** The view after the picture is dragged by a distance on the screen: the picture follows the pointer. */
export function pan(view: View, source: Size, frame: Size, limit: number, dx: number, dy: number): View {
    const scale = coverScale(source, frame) * view.zoom;

    return clamp({ ...view, cx: view.cx - dx / scale, cy: view.cy - dy / scale }, source, frame, limit);
}

/** The view at a new zoom, with the point of the picture under the anchor (its distance from the middle of the frame) kept where it is. */
export function zoomAt(view: View, source: Size, frame: Size, limit: number, zoom: number, ax: number, ay: number): View {
    const cover = coverScale(source, frame);
    const next = Math.min(Math.max(zoom, 1), limit);
    const px = view.cx + ax / (cover * view.zoom);
    const py = view.cy + ay / (cover * view.zoom);

    return clamp({ zoom: next, cx: px - ax / (cover * next), cy: py - ay / (cover * next) }, source, frame, limit);
}

/** The part of the picture that lies inside the frame, and the size of the file that is made from it: never larger than the part has pixels. */
export function part(view: View, source: Size, frame: Size, output: Size): Part {
    const scale = coverScale(source, frame) * view.zoom;
    const sw = frame.width / scale;
    const sh = frame.height / scale;
    const shrink = Math.min(1, sw / output.width, sh / output.height);

    return {
        sx: view.cx - sw / 2,
        sy: view.cy - sh / 2,
        sw,
        sh,
        width: Math.max(1, Math.round(output.width * shrink)),
        height: Math.max(1, Math.round(output.height * shrink)),
    };
}
