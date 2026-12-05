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
export declare function coverScale(source: Size, frame: Size): number;
/**
 * The largest zoom: the limit of the author, and never so large that the part inside the frame has fewer pixels than the file to
 * make. A picture that is smaller than the file cannot be zoomed.
 */
export declare function zoomLimit(source: Size, frame: Size, output: Size, maxZoom: number): number;
/** The view that shows the middle of the picture at the smallest scale. */
export declare function home(source: Size): View;
/** The view moved so that the picture still covers the frame. */
export declare function clamp(view: View, source: Size, frame: Size, limit: number): View;
/** The view after the picture is dragged by a distance on the screen: the picture follows the pointer. */
export declare function pan(view: View, source: Size, frame: Size, limit: number, dx: number, dy: number): View;
/** The view at a new zoom, with the point of the picture under the anchor (its distance from the middle of the frame) kept where it is. */
export declare function zoomAt(view: View, source: Size, frame: Size, limit: number, zoom: number, ax: number, ay: number): View;
/** The part of the picture that lies inside the frame, and the size of the file that is made from it: never larger than the part has pixels. */
export declare function part(view: View, source: Size, frame: Size, output: Size): Part;
