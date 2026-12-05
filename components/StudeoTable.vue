<script lang="ts">
import { defineComponent, h, type PropType, type Slots, type VNode } from 'vue';
import { hasContent } from './fieldControl';

const ROOT = 'w-full border-separate border-spacing-0 overflow-hidden rounded-(--studeo-radius-container) bg-(color:--studeo-color-surface) text-sm text-(color:--studeo-color-text)';
const CAPTION = 'px-4 py-3 text-left text-(color:--studeo-color-text-muted)';
const HEAD_ROW = '*:border-b *:border-(color:--studeo-color-border)';
const EMPTY = 'p-4 text-center text-(color:--studeo-color-text-muted)';

type Props = { variant: string; loading: boolean };

/** A part of the table that is written only while its slot shows something. */
function given(slots: Slots, name: string): VNode[] | null {
    const nodes = slots[name]?.();

    return hasContent(nodes) ? (nodes as VNode[]) : null;
}

function captionOf(nodes: VNode[] | null): VNode | null {
    return nodes === null ? null : h('caption', { 'data-studeo-table-caption': '', class: CAPTION }, nodes);
}

function headOf(nodes: VNode[] | null): VNode | null {
    return nodes === null ? null : h('thead', { 'data-studeo-table-head': '' }, [h('tr', { class: HEAD_ROW }, nodes)]);
}

function bodyOf(rows: VNode[], props: Props): VNode {
    const striped = props.variant === 'striped' ? '*:even:bg-(color:--studeo-color-accent-subtle)' : '';

    return h('tbody', { 'data-studeo-table-body': '', class: [striped, props.loading ? '*:*:text-(color:--studeo-color-text-muted)' : ''] }, rows);
}

/** One cell across the table, shown instead of the body while there are no rows. */
function emptyOf(nodes: VNode[] | null): VNode | null {
    return nodes === null ? null : h('tbody', { 'data-studeo-table-empty': '' }, [h('tr', [h('td', { colspan: 1000, class: EMPTY }, nodes)])]);
}

function render(slots: Slots, props: Props): VNode {
    const rows = given(slots, 'default');
    const parts = [captionOf(given(slots, 'caption')), headOf(given(slots, 'head')), rows === null ? emptyOf(given(slots, 'empty')) : bodyOf(rows, props)];
    const state = props.loading ? { 'aria-busy': 'true', 'data-studeo-loading': '' } : {};

    return h('table', { 'data-studeo-table': '', ...state, class: ROOT }, parts as VNode[]);
}

export default defineComponent({
    name: 'StudeoTable',
    props: {
        variant: { type: String as PropType<'plain' | 'striped'>, default: 'plain' },
        loading: { type: Boolean, default: false },
    },
    setup(props, { slots }) {
        return () => render(slots, props);
    },
});
</script>
