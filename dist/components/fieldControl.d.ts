import { type VNode } from 'vue';
declare module 'vue' {
    interface ComponentCustomOptions {
        studeoControl?: boolean;
    }
}
/** The attribute that a field gives to a control of the package: the control reads it and never writes it. */
export declare const WIRING = "studeoWiring";
export interface Wiring {
    id: string;
    describedBy: string[];
    invalid: boolean;
}
export interface Wired {
    nodes: unknown[];
    id: string | null;
}
/** Whether the vnodes of a slot show anything: a comment, a text of white space or an empty fragment do not. */
export declare function hasContent(nodes: VNode[] | undefined): boolean;
/**
 * Ties the first control of the vnodes of a slot to the hint and the error of its field: the control gets an identifier
 * when it has none, the names of the hint and the error that show in `aria-describedby` (after the names it already
 * has), and `aria-invalid` while the error shows. A native `input` (not hidden), `select` or `textarea` is cloned with
 * these attributes; a control of the package gets them through the attribute `WIRING`, which it reads itself.
 */
export declare function wireControl(nodes: VNode[], hint: boolean, error: boolean, fallbackId: string): Wired;
