<script lang="ts">
import { defineComponent, h, useAttrs, useId, type PropType, type Slots, type VNode } from 'vue';
import StudeoLink from './StudeoLink.vue';
import StudeoSelect from './StudeoSelect.vue';
import { useMessages, type MessageKey } from './messages';

type Message = (key: MessageKey) => string;

interface Props {
    currentPage: number;
    lastPage: number;
    perPage: number;
    perPageOptions?: number[];
    total: number;
    firstUrl?: string;
    lastUrl?: string;
    previousUrl?: string;
    nextUrl?: string;
    form?: string;
}

const ROOT = 'flex flex-wrap items-center justify-between gap-3 text-sm';
const GROUP = 'flex flex-wrap items-center gap-3';
const SUMMARY = 'text-(color:--studeo-color-text-muted)';
const CONTROLS_BOX = 'flex items-center gap-2';
const DEFAULT_SIZES = [10, 25, 50, 100];
const CONTROLS = ['first', 'previous', 'next', 'last'] as const;

/** The sizes of a page: the ones that are given (or the four of the default), the size of the list among them, whole numbers above zero, each once, from small to large. */
function sizesOf(props: Props): number[] {
    const all = [...(props.perPageOptions ?? DEFAULT_SIZES), props.perPage].map((size) => Math.trunc(Number(size))).filter((size) => size > 0);

    return [...new Set(all)].sort((first, second) => first - second);
}

/** An empty list of sizes leaves the choice out; a list that is left out is the default list. */
function hasSizes(props: Props): boolean {
    return props.perPageOptions === undefined || props.perPageOptions.length > 0;
}

/** A total below zero is no rows. */
function totalOf(props: Props): number {
    return Math.max(0, Math.trunc(Number(props.total)));
}

function summaryOf(props: Props, message: Message): string {
    const total = totalOf(props);
    const pattern = message(total === 1 ? 'pagination.summary-one' : 'pagination.summary');

    return pattern.replace(':total', String(total)).replace(':page', String(Math.trunc(props.currentPage))).replace(':last', String(Math.trunc(props.lastPage)));
}

/** Choosing a size sends the form at once, which asks the server for the first page of that size. */
function resize(event: Event): void {
    (event.target as HTMLSelectElement).form?.requestSubmit();
}

/** A paging control is a link that looks like a button; without an address that is used it is a disabled link. */
function control(name: (typeof CONTROLS)[number], url: string | undefined, message: Message): VNode {
    const part: Record<string, string> = { [`data-studeo-pagination-${name}`]: '' };

    return h(StudeoLink, { ...part, 'aria-label': message(`pagination.${name}`), variant: 'button', href: url }, () => message(`pagination.${name}-short`));
}

function controls(props: Props, message: Message): VNode {
    const urls = { first: props.firstUrl, previous: props.previousUrl, next: props.nextUrl, last: props.lastUrl };

    return h('div', { class: CONTROLS_BOX }, CONTROLS.map((name) => control(name, urls[name], message)));
}

function pageSize(props: Props, formId: string, message: Message): VNode {
    return h(StudeoSelect, {
        'data-studeo-pagination-per-page': '', form: formId, name: 'per_page', 'aria-label': message('pagination.per-page'), onChange: resize,
        size: 'sm', options: sizesOf(props), value: props.perPage,
    });
}

/** Without the id of a form, the pagination makes a form of its own. */
function makesOwnForm(props: Props): boolean {
    return props.form === undefined || props.form === '';
}

function render(slots: Slots, props: Props, id: string, message: Message): VNode {
    const ownForm = makesOwnForm(props);
    const formId = ownForm ? `${id}-form` : (props.form as string);
    const form = ownForm ? h('form', { id: formId, method: 'get', class: 'hidden' }, slots.hidden?.()) : null;
    const summary = h('p', { 'data-studeo-pagination-summary': '', 'aria-live': 'polite', class: SUMMARY }, summaryOf(props, message));
    const right = h('div', { class: GROUP }, [hasSizes(props) ? pageSize(props, formId, message) : null, controls(props, message)] as VNode[]);

    return h('nav', { 'data-studeo-pagination': '', id, 'aria-label': message('pagination.pagination'), class: ROOT }, [form, summary, right] as VNode[]);
}

export default defineComponent({
    name: 'StudeoPagination',
    props: {
        currentPage: { type: Number, default: 1 },
        lastPage: { type: Number, default: 1 },
        perPage: { type: Number, default: 25 },
        perPageOptions: { type: Array as PropType<number[]>, default: undefined },
        total: { type: Number, default: 0 },
        firstUrl: { type: String, default: undefined },
        lastUrl: { type: String, default: undefined },
        previousUrl: { type: String, default: undefined },
        nextUrl: { type: String, default: undefined },
        form: { type: String, default: undefined },
    },
    setup(props, { slots }) {
        const message = useMessages();
        const attrs = useAttrs();
        const generated = `studeo-pagination-${useId()}`;

        return () => render(slots, props, typeof attrs.id === 'string' ? attrs.id : generated, message);
    },
});
</script>
