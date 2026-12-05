<script lang="ts">
import { defineComponent, h, type PropType, type Slots, type VNode } from 'vue';
import StudeoIcon from './StudeoIcon.vue';
import { isSafeUrl } from './safeUrl';

const BASE = 'text-left text-sm font-medium p-3';
const LINK = 'inline-flex items-center gap-2 rounded-(--studeo-radius-control) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)';
const CHEVRONS: Record<string, string> = { ascending: 'chevron-up', descending: 'chevron-down' };

/** Only the two directions of the specification count; any other value is no direction. */
function directionOf(sorted: unknown): string | null {
    return typeof sorted === 'string' && sorted in CHEVRONS ? sorted : null;
}

/** The name of the column and, while the list is sorted by it, the chevron that shows the direction. */
function content(slots: Slots, direction: string | null): VNode[] {
    const chevron = direction === null ? null : h(StudeoIcon, { name: CHEVRONS[direction], size: 'sm', class: 'size-3.5' });

    return [...(slots.default?.() ?? []), chevron] as VNode[];
}

function render(slots: Slots, props: { href?: string; sorted?: string }): VNode {
    const direction = directionOf(props.sorted);
    const inner = content(slots, direction);
    const children = isSafeUrl(props.href) ? [h('a', { 'data-studeo-table-column-link': '', href: props.href, class: LINK }, inner)] : inner;

    return h('th', { 'data-studeo-table-column': '', scope: 'col', 'aria-sort': direction ?? undefined, class: [BASE, direction === null ? 'text-(color:--studeo-color-text-muted)' : 'text-(color:--studeo-color-text)'] }, children);
}

export default defineComponent({
    name: 'StudeoTableColumn',
    props: {
        href: { type: String, default: undefined },
        sorted: { type: String as PropType<'ascending' | 'descending'>, default: undefined },
    },
    setup(props, { slots }) {
        return () => render(slots, props);
    },
});
</script>
