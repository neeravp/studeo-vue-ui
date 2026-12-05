import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { expect, test, vi } from 'vitest';
import { StudeoPagination, StudeoSelect, messagesKey } from '../index';

type Wrapper = ReturnType<typeof pagination>;

function pagination(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) {
    return mount(StudeoPagination, { props, slots: slots as Record<string, () => unknown>, ...extra });
}

const part = (wrapper: Wrapper, name: string) => wrapper.find(`[data-studeo-pagination-${name}]`);
const controls = (wrapper: Wrapper) => Object.fromEntries(['first', 'previous', 'next', 'last'].map((name) => [name, part(wrapper, name)]));
const summary = (props: Record<string, unknown>) => part(pagination(props), 'summary').text();
const sizes = (props: Record<string, unknown>) => part(pagination(props), 'per-page').findAll('option').map((option) => Number(option.attributes('value')));

test('a pagination is one navigation named Pages, with the summary, the choice of the page size and the four controls', () => {
    const wrapper = pagination({ total: 3 });

    expect(wrapper.findAll('[data-studeo-pagination]')).toHaveLength(1);
    expect(wrapper.element.tagName).toBe('NAV');
    expect(wrapper.attributes('aria-label')).toBe('Pages');
    expect(wrapper.findAll('nav')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-pagination-summary]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-pagination-per-page]')).toHaveLength(1);
    expect(Object.values(controls(wrapper)).every((control) => control.exists())).toBe(true);
});

test('the summary says the rows and the page, in the singular for one row, and is announced politely', () => {
    expect(summary({ total: 60, currentPage: 1, lastPage: 3 })).toBe('60 results, page 1 of 3');
    expect(summary({ total: 60, currentPage: 2, lastPage: 5 })).toBe('60 results, page 2 of 5');
    expect(summary({ total: 1 })).toBe('1 result, page 1 of 1');
    expect(summary({ total: 0 })).toBe('0 results, page 1 of 1');
    expect(summary({ total: -5 })).toBe('0 results, page 1 of 1');
    expect(part(pagination(), 'summary').attributes('aria-live')).toBe('polite');
});

test('the sizes of a page are offered with the size of the list among them and chosen', () => {
    const chosen = (props: Record<string, unknown>) => pagination(props).findComponent(StudeoSelect).props('value');

    expect(sizes({ perPage: 25 })).toEqual([10, 25, 50, 100]);
    expect(sizes({ perPage: 30 })).toEqual([10, 25, 30, 50, 100]);
    expect(sizes({})).toEqual([10, 25, 50, 100]);
    expect(chosen({ perPage: 25 })).toBe(25);
    expect(chosen({ perPage: 30 })).toBe(30);
});

test('the page sizes that the author gives are offered, from small to large, with the size of the list among them', () => {
    expect(sizes({ perPageOptions: [40, 20, 10], perPage: 20 })).toEqual([10, 20, 40]);
    expect(sizes({ perPageOptions: [40, 20, 10], perPage: 25 })).toEqual([10, 20, 25, 40]);
    expect(sizes({ perPageOptions: [5, 15, 15, 0, -3], perPage: 5 })).toEqual([5, 15]);
});

test('an empty list of sizes leaves the choice of the page size out and keeps the summary and the controls', () => {
    const wrapper = pagination({ perPageOptions: [], total: 60 });

    expect(part(wrapper, 'per-page').exists()).toBe(false);
    expect(wrapper.findAll('[data-studeo-select]')).toHaveLength(0);
    expect(part(wrapper, 'summary').exists()).toBe(true);
    expect(Object.values(controls(wrapper)).every((control) => control.exists())).toBe(true);
});

test('the page size is drawn with the select component: its control carries the part attribute, it is small and the size of the list is chosen', () => {
    const wrapper = pagination({ perPage: 50 });
    const control = part(wrapper, 'per-page');

    expect(wrapper.findAll('[data-studeo-select]')).toHaveLength(1);
    expect(control.attributes('data-studeo-select-control')).toBe('');
    expect(control.classes()).toContain('h-7');
    expect(wrapper.findAll('[data-studeo-select-chevron]')).toHaveLength(1);
    expect(wrapper.findComponent(StudeoSelect).props('value')).toBe(50);
    expect(wrapper.findComponent(StudeoSelect).props('size')).toBe('sm');
});

test('the page size is a native select named Rows per page', () => {
    const select = part(pagination(), 'per-page');

    expect(select.element.tagName).toBe('SELECT');
    expect(select.attributes('name')).toBe('per_page');
    expect(select.attributes('aria-label')).toBe('Rows per page');
});

test('a pagination that is given no form makes a form of its own, by the method get, that the page size belongs to', () => {
    const wrapper = pagination();
    const form = wrapper.find('form');

    expect(wrapper.findAll('form')).toHaveLength(1);
    expect(form.attributes('method')).toBe('get');
    expect(part(wrapper, 'per-page').attributes('form')).toBe(form.attributes('id'));
    expect(form.attributes('id')).not.toBe('');
});

test('the fields of the slot hidden are in the form that the pagination makes, so that a change of the page size keeps them', () => {
    const wrapper = pagination({}, { hidden: () => [h('input', { type: 'hidden', name: 'status', value: 'active' })] });
    const inputs = wrapper.findAll('form input');

    expect(inputs).toHaveLength(1);
    expect(inputs[0]?.attributes('name')).toBe('status');
    expect((inputs[0]?.element as HTMLInputElement).value).toBe('active');
});

test('the page size is sent with the form that the pagination is given, and the pagination makes no form of its own', () => {
    const wrapper = pagination({ form: 'users-filter' });

    expect(part(wrapper, 'per-page').attributes('form')).toBe('users-filter');
    expect(wrapper.findAll('form')).toHaveLength(0);
});

test('choosing a page size sends the form at once', async () => {
    const wrapper = pagination({}, {}, { attachTo: document.body });
    const form = wrapper.find('form').element as HTMLFormElement;
    const submit = vi.fn();

    form.requestSubmit = submit;
    await part(wrapper, 'per-page').setValue('50');

    expect(submit).toHaveBeenCalledTimes(1);

    wrapper.unmount();
});

test('every paging control is a link that looks like a button, and the ones without an address are disabled links', () => {
    const all = controls(pagination({ nextUrl: '/d' }));

    for (const [name, control] of Object.entries(all)) {
        expect(control.attributes('data-studeo-link'), name).toBe('');
        expect(control.classes(), name).toEqual(expect.arrayContaining(['h-9', 'border']));
    }

    expect(all.next?.classes()).toContain('border-(color:--studeo-color-border-strong)');
    expect(all.first?.classes()).toEqual(expect.arrayContaining(['pointer-events-none', 'bg-(color:--studeo-color-border)']));
});

test('the controls that have an address are links to it, and the others are disabled links that have no address', () => {
    const all = controls(pagination({ nextUrl: '/users?page=2', lastUrl: '/users?page=3' }));

    expect(all.next?.element.tagName).toBe('A');
    expect(all.next?.attributes('href')).toBe('/users?page=2');
    expect(all.last?.attributes('href')).toBe('/users?page=3');

    for (const name of ['first', 'previous']) {
        expect(all[name]?.element.tagName, name).toBe('A');
        expect(all[name]?.attributes('aria-disabled'), name).toBe('true');
        expect(all[name]?.attributes('data-studeo-disabled'), name).toBe('');
        expect(all[name]?.attributes('href'), name).toBeUndefined();
    }

    for (const name of ['next', 'last']) {
        expect(all[name]?.attributes('data-studeo-disabled'), name).toBeUndefined();
        expect(all[name]?.attributes('aria-disabled'), name).toBeUndefined();
    }
});

test('the disabled state is on exactly the controls that have no address, and not on the pagination', () => {
    const count = (props: Record<string, unknown>) => Object.values(controls(pagination(props))).filter((control) => control.attributes('data-studeo-disabled') !== undefined).length;

    expect(count({})).toBe(4);
    expect(count({ firstUrl: '/a', lastUrl: '/b', previousUrl: '/c', nextUrl: '/d' })).toBe(0);
    expect(count({ nextUrl: '/d' })).toBe(3);
    expect(pagination().attributes('data-studeo-disabled')).toBeUndefined();
});

test('an address that could run a script is not made a link', () => {
    const next = controls(pagination({ nextUrl: 'javascript:alert(1)' })).next;

    expect(next?.element.tagName).toBe('A');
    expect(next?.attributes('href')).toBeUndefined();
    expect(next?.attributes('data-studeo-disabled')).toBe('');
});

test('every paging control is named for assistive technology, with or without an address', () => {
    const named = controls(pagination({ firstUrl: '/a', lastUrl: '/b', previousUrl: '/c', nextUrl: '/d' }));
    const disabled = controls(pagination());

    expect(named.first?.attributes('aria-label')).toBe('First page');
    expect(named.previous?.attributes('aria-label')).toBe('Previous page');
    expect(named.next?.attributes('aria-label')).toBe('Next page');
    expect(named.last?.attributes('aria-label')).toBe('Last page');
    expect(disabled.first?.attributes('aria-label')).toBe('First page');
    expect(disabled.last?.attributes('aria-label')).toBe('Last page');
});

test('the visible words of the paging controls are short', () => {
    const wrapper = pagination({ firstUrl: '/a', previousUrl: '/c' });

    expect(wrapper.findAll('nav a').map((control) => control.text())).toEqual(['First', 'Previous', 'Next', 'Last']);
});

test('the words of the pagination come from the messages of the host, in English by default', () => {
    const dutch = pagination({ total: 60, lastPage: 3, nextUrl: '/p2' }, {}, {
        global: {
            provide: {
                [messagesKey as symbol]: {
                    'pagination.per-page': 'Rijen per pagina', 'pagination.next': 'Volgende pagina', 'pagination.summary': ':total resultaten, pagina :page van :last',
                    'pagination.pagination': 'Pagina’s', 'pagination.next-short': 'Volgende',
                },
            },
        },
    });

    expect(part(dutch, 'per-page').attributes('aria-label')).toBe('Rijen per pagina');
    expect(part(dutch, 'next').attributes('aria-label')).toBe('Volgende pagina');
    expect(part(dutch, 'next').text()).toBe('Volgende');
    expect(part(dutch, 'summary').text()).toBe('60 resultaten, pagina 1 van 3');
    expect(dutch.attributes('aria-label')).toBe('Pagina’s');
});

test('the identifier of the author is written once, and the attributes and the class of the author are on the root', () => {
    const wrapper = pagination({}, {}, { attrs: { id: 'pages', 'data-test': 'x', class: 'mt-4' } });

    expect(wrapper.attributes('id')).toBe('pages');
    expect(wrapper.html().split(' id="pages"').length - 1).toBe(1);
    expect(wrapper.find('form').attributes('id')).toBe('pages-form');
    expect(wrapper.attributes('data-test')).toBe('x');
    expect(wrapper.classes()).toContain('mt-4');
});

test('two paginations in one page that give no identifier get different ones, and their forms follow', () => {
    const both = defineComponent({ render: () => h('div', [h(StudeoPagination), h(StudeoPagination)]) });
    const [first, second] = mount(both).findAll('[data-studeo-pagination]');

    expect(first?.attributes('id')).not.toBe('');
    expect(first?.attributes('id')).not.toBe(second?.attributes('id'));
    expect(first?.find('form').attributes('id')).toBe(`${first?.attributes('id')}-form`);
});
