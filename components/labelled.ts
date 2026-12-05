/** A label names a component for assistive technology; an empty label is no label. */
export function hasLabel(label?: string): boolean {
    return typeof label === 'string' && label !== '';
}
