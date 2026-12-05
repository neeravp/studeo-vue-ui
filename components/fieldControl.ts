import { Comment, Fragment, Text, cloneVNode, isVNode, type VNode } from 'vue';

// A component that is a control of the package says so with the option `studeoControl`.
declare module 'vue' {
    interface ComponentCustomOptions {
        studeoControl?: boolean;
    }
}

/** The attribute that a field gives to a control of the package: the control reads it and never writes it. */
export const WIRING = 'studeoWiring';

export interface Wiring {
    id: string;
    describedBy: string[];
    invalid: boolean;
}

export interface Wired {
    nodes: unknown[];
    id: string | null;
}

const CONTROL_TAGS = ['input', 'select', 'textarea'];

function isHiddenInput(node: VNode): boolean {
    return node.type === 'input' && node.props?.type === 'hidden';
}

function isNativeControl(node: VNode): boolean {
    return typeof node.type === 'string' && CONTROL_TAGS.includes(node.type) && !isHiddenInput(node);
}

function isPackageControl(node: VNode): boolean {
    return typeof node.type === 'object' && (node.type as { studeoControl?: boolean }).studeoControl === true;
}

/** Whether the vnodes of a slot show anything: a comment, a text of white space or an empty fragment do not. */
export function hasContent(nodes: VNode[] | undefined): boolean {
    return nodes !== undefined && nodes.some(isContent);
}

function isContent(node: VNode): boolean {
    if (node.type === Comment) {
        return false;
    }

    if (node.type === Text) {
        return String(node.children).trim() !== '';
    }

    return node.type === Fragment ? hasContent(Array.isArray(node.children) ? node.children.filter(isVNode) : []) : true;
}

function isFilledString(value: unknown): value is string {
    return typeof value === 'string' && value !== '';
}

function existingId(control: VNode): string | null {
    const id = control.props?.id;

    return isFilledString(id) ? id : null;
}

function isControl(node: VNode): boolean {
    return isNativeControl(node) || isPackageControl(node);
}

function namesOf(control: VNode, id: string, hint: boolean, error: boolean): string[] {
    const present = String(control.props?.['aria-describedby'] ?? '').split(/\s+/).filter((name) => name !== '');
    const shown = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter((name): name is string => name !== null);

    return [...present, ...shown.filter((name) => !present.includes(name))];
}

function extrasOf(control: VNode, id: string, hint: boolean, error: boolean): Record<string, unknown> {
    const names = namesOf(control, id, hint, error);

    if (isPackageControl(control)) {
        return { [WIRING]: { id, describedBy: names, invalid: error } satisfies Wiring };
    }

    return { id, ...(names.length > 0 ? { 'aria-describedby': names.join(' ') } : {}), ...(error ? { 'aria-invalid': 'true' } : {}) };
}

interface Walk {
    nodes: unknown[];
    done: boolean;
}

function replaceIn(node: unknown, wire: (control: VNode) => VNode): VNode | null {
    if (!isVNode(node)) {
        return null;
    }

    if (isControl(node)) {
        return wire(node);
    }

    return Array.isArray(node.children) ? withChildren(node, replaceFirst(node.children, wire)) : null;
}

function withChildren(node: VNode, children: unknown[] | null): VNode | null {
    if (children === null) {
        return null;
    }

    const clone = cloneVNode(node);

    clone.children = children as VNode[];

    return clone;
}

function step(walk: Walk, node: unknown, wire: (control: VNode) => VNode): Walk {
    const replaced = walk.done ? null : replaceIn(node, wire);

    return { nodes: [...walk.nodes, replaced ?? node], done: replaced === null ? walk.done : true };
}

function replaceFirst(nodes: unknown[], wire: (control: VNode) => VNode): unknown[] | null {
    const walk = nodes.reduce<Walk>((state, node) => step(state, node, wire), { nodes: [], done: false });

    return walk.done ? walk.nodes : null;
}

/**
 * Ties the first control of the vnodes of a slot to the hint and the error of its field: the control gets an identifier
 * when it has none, the names of the hint and the error that show in `aria-describedby` (after the names it already
 * has), and `aria-invalid` while the error shows. A native `input` (not hidden), `select` or `textarea` is cloned with
 * these attributes; a control of the package gets them through the attribute `WIRING`, which it reads itself.
 */
export function wireControl(nodes: VNode[], hint: boolean, error: boolean, fallbackId: string): Wired {
    let id: string | null = null;
    const wire = (control: VNode): VNode => {
        id = existingId(control) ?? fallbackId;

        return cloneVNode(control, extrasOf(control, id, hint, error));
    };
    const replaced = replaceFirst(nodes, wire);

    return { nodes: replaced ?? nodes, id };
}
