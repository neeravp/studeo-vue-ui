<script lang="ts">
import { defineComponent, h, useAttrs, useId, type PropType, type Slots, type VNode } from 'vue';
import StudeoInput from './StudeoInput.vue';
import StudeoPagination from './StudeoPagination.vue';
import { hasContent } from './fieldControl';
import { useMessages, type MessageKey } from './messages';

type Message = (key: MessageKey) => string;

interface Props {
    label: string;
    search?: string;
    searchable: boolean;
    sort?: string;
    currentPage: number;
    lastPage: number;
    perPage: number;
    perPageOptions?: number[];
    total: number;
    firstUrl?: string;
    lastUrl?: string;
    previousUrl?: string;
    nextUrl?: string;
    loading: boolean;
}

const ROOT = 'flex flex-col overflow-hidden rounded-(--studeo-radius-container) border border-(color:--studeo-color-border) bg-(color:--studeo-color-surface) text-(color:--studeo-color-text) text-sm';
const TOOLBAR = 'flex flex-wrap items-center gap-3 border-b border-(color:--studeo-color-border) p-4';
const FORM = 'flex items-center gap-2';
const GROUP = 'flex flex-wrap items-center gap-3';
const EMPTY = 'p-4 text-center text-(color:--studeo-color-text-muted)';
const FOOTER = 'border-t border-(color:--studeo-color-border) p-4';

/** A total below zero is no rows. */
function totalOf(props: Props): number {
    return Math.max(0, Math.trunc(Number(props.total)));
}

function isFilled(value?: string): boolean {
    return typeof value === 'string' && value !== '';
}

function searchForm(props: Props, formId: string, message: Message): VNode {
    const sort = isFilled(props.sort) ? h('input', { type: 'hidden', name: 'sort', value: props.sort }) : null;
    const field = props.searchable
        ? h(StudeoInput, { 'data-studeo-data-table-search': '', type: 'search', name: 'search', value: props.search, 'aria-label': message('data-table.search'), size: 'sm', icon: 'search' })
        : null;

    return h('form', { id: formId, method: 'get', role: 'search', class: FORM }, [sort, field] as VNode[]);
}

function group(slots: Slots, name: string, classes: string): VNode | null {
    const nodes = slots[name]?.();

    return hasContent(nodes) ? h('div', { class: classes }, nodes) : null;
}

function toolbar(slots: Slots, props: Props, formId: string, message: Message): VNode {
    return h('div', { 'data-studeo-data-table-toolbar': '', class: TOOLBAR }, [
        searchForm(props, formId, message),
        group(slots, 'filters', GROUP),
        group(slots, 'actions', 'ml-auto flex items-center gap-3'),
    ] as VNode[]);
}

/** The message that stands in place of the table while there are no rows: the slot, or the words of the package. */
function emptyPart(slots: Slots, message: Message): VNode {
    const nodes = slots.empty?.();

    return h('div', { 'data-studeo-data-table-empty': '', class: EMPTY }, hasContent(nodes) ? nodes : message('data-table.empty'));
}

function footer(props: Props, formId: string): VNode {
    const paging = h(StudeoPagination, {
        currentPage: props.currentPage, lastPage: props.lastPage, perPage: props.perPage, perPageOptions: props.perPageOptions, total: props.total,
        firstUrl: props.firstUrl, lastUrl: props.lastUrl, previousUrl: props.previousUrl, nextUrl: props.nextUrl, form: formId,
    });

    return h('div', { class: FOOTER }, [paging]);
}

function render(slots: Slots, props: Props, id: string, message: Message): VNode {
    const formId = `${id}-search`;
    const body = totalOf(props) === 0 ? [emptyPart(slots, message)] : (slots.default?.() ?? []);
    const state = props.loading ? { 'aria-busy': 'true', 'data-studeo-loading': '' } : {};
    const parts = [toolbar(slots, props, formId, message), ...body, footer(props, formId)];

    return h('div', { 'data-studeo-data-table': '', id, role: 'region', 'aria-label': props.label, ...state, class: [ROOT, props.loading ? 'cursor-progress' : ''] }, parts);
}

export default defineComponent({
    name: 'StudeoDataTable',
    props: {
        label: { type: String, required: true },
        search: { type: String, default: undefined },
        searchable: { type: Boolean, default: true },
        sort: { type: String, default: undefined },
        currentPage: { type: Number, default: 1 },
        lastPage: { type: Number, default: 1 },
        perPage: { type: Number, default: 25 },
        perPageOptions: { type: Array as PropType<number[]>, default: undefined },
        total: { type: Number, default: 0 },
        firstUrl: { type: String, default: undefined },
        lastUrl: { type: String, default: undefined },
        previousUrl: { type: String, default: undefined },
        nextUrl: { type: String, default: undefined },
        loading: { type: Boolean, default: false },
    },
    setup(props, { slots }) {
        const message = useMessages();
        const attrs = useAttrs();
        const generated = `studeo-data-table-${useId()}`;

        return () => render(slots, props, typeof attrs.id === 'string' ? attrs.id : generated, message);
    },
});
</script>
