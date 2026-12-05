import { h, type Slots, type VNode } from 'vue';
import StudeoButton from './StudeoButton.vue';
import StudeoIcon from './StudeoIcon.vue';
import { hasContent } from './fieldControl';

export const KINDS = ['info', 'success', 'warning', 'danger'] as const;

/** For each variant: the background, the colour of the accent, and the icon that shows when the author names none. */
const VARIANTS: Record<string, [string, string, string]> = {
    info: ['bg-(color:--studeo-color-info-subtle)', 'text-(color:--studeo-color-info-text)', 'info'],
    success: ['bg-(color:--studeo-color-success-subtle)', 'text-(color:--studeo-color-success-text)', 'check'],
    warning: ['bg-(color:--studeo-color-warning-subtle)', 'text-(color:--studeo-color-warning-text)', 'warning'],
    danger: ['bg-(color:--studeo-color-danger-subtle)', 'text-(color:--studeo-color-danger-text)', 'warning'],
};

const ICON = 'inline-flex shrink-0 items-center justify-center size-4';
const TITLE = 'font-medium';

/** The variant that is drawn: a variant that is not one of the four is an information message. */
export function kindOf(variant: unknown): (typeof KINDS)[number] {
    return KINDS.find((kind) => kind === variant) ?? 'info';
}

/** The background, the colour of the accent and the icon of a variant. */
export function variantOf(variant: string): [string, string, string] {
    return VARIANTS[kindOf(variant)];
}

function isFilled(value?: string): boolean {
    return typeof value === 'string' && value !== '';
}

/** The icon slot replaces the icon of the prop, and the prop replaces the icon of the variant. */
function iconNodes(slots: Slots, icon: string | undefined, fallback: string): VNode[] {
    const given = slots.icon?.();

    if (hasContent(given)) {
        return given as VNode[];
    }

    return [h(StudeoIcon, { name: isFilled(icon) ? (icon as string) : fallback })];
}

function titleOf(kind: string, slots: Slots, accent: string): VNode | null {
    const nodes = slots.title?.();

    return hasContent(nodes) ? h('p', { [`data-studeo-${kind}-title`]: '', class: [TITLE, accent] }, nodes) : null;
}

/** The button that hides a notice, named by the words of the host. */
export function dismissButton(kind: string, label: string, onDismiss: () => void): VNode {
    return h(
        StudeoButton,
        { [`data-studeo-${kind}-dismiss`]: '', variant: 'ghost', size: 'sm', 'aria-label': label, class: 'shrink-0 focus-visible:outline-(color:--studeo-color-focus-ring)', onClick: onDismiss },
        () => [h(StudeoIcon, { name: 'close', size: 'sm' })],
    );
}

/** The three parts that an alert and a toast share: the icon, the text (title and body) and, when it is given, the dismiss button. */
export function noticeParts(kind: string, slots: Slots, props: { variant: string; icon?: string }, dismiss: VNode | null): VNode[] {
    const [, accent, fallback] = variantOf(props.variant);
    const text = h('div', { class: 'flex min-w-0 grow flex-col gap-2' }, [titleOf(kind, slots, accent), h('div', { [`data-studeo-${kind}-body`]: '' }, slots.default?.())] as VNode[]);

    return [h('span', { [`data-studeo-${kind}-icon`]: '', class: [ICON, accent] }, iconNodes(slots, props.icon, fallback)), text, dismiss] as VNode[];
}
