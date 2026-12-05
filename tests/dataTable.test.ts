import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoDataTable, StudeoPagination, messagesKey } from '../index';

type Wrapper = ReturnType<typeof dataTable>;

const defaultSlot = () => [h('table')];

function dataTable(props: Record<string, unknown> = {}, slots: Record<string, unknown> = { default: defaultSlot }, extra: Record<string, unknown> = {}) {
    return mount(StudeoDataTable, { props: { label: 'Users', total: 3, ...props }, slots: slots as Record<string, () => unknown>, ...extra });
}

const part = (wrapper: Wrapper, name: string) => wrapper.find(`[data-studeo-data-table-${name}]`);
const paging = (wrapper: Wrapper, name: string) => wrapper.find(`[data-studeo-pagination-${name}]`);

test('a data table is one region named by its label, with the toolbar, the table, the summary and the paging controls', () => {
    const wrapper = dataTable();

    expect(wrapper.findAll('[data-studeo-data-table]')).toHaveLength(1);
    expect(wrapper.attributes('role')).toBe('region');
    expect(wrapper.attributes('aria-label')).toBe('Users');
    expect(wrapper.findAll('[data-studeo-data-table-toolbar]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-pagination]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-pagination-summary]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-pagination-per-page]')).toHaveLength(1);
    expect(wrapper.findAll('table')).toHaveLength(1);
});

test('a data table is busy and carries the loading state only while it loads', () => {
    expect(dataTable().attributes('aria-busy')).toBeUndefined();
    expect(dataTable().attributes('data-studeo-loading')).toBeUndefined();
    expect(dataTable({ loading: true }).attributes('aria-busy')).toBe('true');
    expect(dataTable({ loading: true }).attributes('data-studeo-loading')).toBe('');
    expect(dataTable({ loading: true }).classes()).toContain('cursor-progress');
    expect(dataTable().classes()).not.toContain('cursor-progress');
});

test('the root is a surface with the radius of a container, a border, the small text and the text colour', () => {
    expect(dataTable().classes()).toEqual(expect.arrayContaining([
        'flex', 'flex-col', 'overflow-hidden', 'rounded-(--studeo-radius-container)', 'border', 'border-(color:--studeo-color-border)',
        'bg-(color:--studeo-color-surface)', 'text-(color:--studeo-color-text)', 'text-sm',
    ]));
});

test('the search form sends a GET request and holds the search field, named Search, with the text that the list was searched for', () => {
    const wrapper = dataTable({ search: 'ada' });
    const field = part(wrapper, 'search');
    const form = wrapper.find('form');

    expect(field.element.tagName).toBe('INPUT');
    expect(field.attributes('type')).toBe('search');
    expect(field.attributes('name')).toBe('search');
    expect(field.attributes('aria-label')).toBe('Search');
    expect((field.element as HTMLInputElement).value).toBe('ada');
    expect(form.attributes('method')).toBe('get');
    expect(form.attributes('role')).toBe('search');
    expect(form.find('[data-studeo-data-table-search]').exists()).toBe(true);
    expect(wrapper.findAll('[data-studeo-input-icon]')).toHaveLength(1);
    expect(field.classes()).toContain('h-7');
});

test('a search text that changes later changes the field', async () => {
    const wrapper = dataTable({ search: 'ada' });

    await wrapper.setProps({ search: 'grace' });

    expect((part(wrapper, 'search').element as HTMLInputElement).value).toBe('grace');
});

test('the search field is left out when the list is not searchable, and the form that the page size belongs to stays', () => {
    const wrapper = dataTable({ searchable: false });
    const select = paging(wrapper, 'per-page');

    expect(part(wrapper, 'search').exists()).toBe(false);
    expect(wrapper.find(`#${select.attributes('form')}`).exists()).toBe(true);
});

test('the sort of the list is kept in the form that searches and resizes it, and no field is written for it without one', () => {
    const hidden = (props: Record<string, unknown>) => dataTable(props).findAll('form input[type="hidden"]').map((input) => [input.attributes('name'), (input.element as HTMLInputElement).value]);

    expect(hidden({ sort: '-name' })).toEqual([['sort', '-name']]);
    expect(hidden({})).toEqual([]);
    expect(hidden({ sort: '' })).toEqual([]);
});

test('a total below zero is no rows: the summary says zero, and the message is shown instead of the table', () => {
    const wrapper = dataTable({ total: -5 });

    expect(paging(wrapper, 'summary').text()).toBe('0 results, page 1 of 1');
    expect(part(wrapper, 'empty').exists()).toBe(true);
    expect(wrapper.findAll('table')).toHaveLength(0);
});

test('the message for no rows takes the place of the table, and the table takes the place of the message otherwise', () => {
    const own = dataTable({ total: 0 }, { default: defaultSlot, empty: 'No users match your search.' });
    const plain = dataTable({ total: 0 });
    const rows = dataTable({ total: 3 }, { default: defaultSlot, empty: 'Nothing.' });

    expect(part(own, 'empty').text()).toContain('No users match your search.');
    expect(own.findAll('table')).toHaveLength(0);
    expect(part(plain, 'empty').text()).toContain('No results.');
    expect(part(rows, 'empty').exists()).toBe(false);
    expect(rows.findAll('table')).toHaveLength(1);
});

test('an empty message that shows nothing is replaced by the words of the package', () => {
    expect(part(dataTable({ total: 0 }, { default: defaultSlot, empty: '  ' }), 'empty').text()).toBe('No results.');
});

test('the filters and the actions are in the toolbar, only while they are given', () => {
    const given = dataTable({}, { default: defaultSlot, filters: 'Status: all', actions: 'Add user' });
    const bare = dataTable();

    expect(part(given, 'toolbar').text()).toContain('Status: all');
    expect(part(given, 'toolbar').text()).toContain('Add user');
    expect(part(given, 'toolbar').findAll('div').some((group) => group.classes().includes('ml-auto'))).toBe(true);
    expect(part(bare, 'toolbar').text()).not.toContain('Status');
    expect(part(bare, 'toolbar').findAll('div').length).toBeLessThan(part(given, 'toolbar').findAll('div').length);
});

test('the words of the data table come from the messages of the host, in English by default', () => {
    const dutch = dataTable({ total: 0 }, { default: defaultSlot }, {
        global: { provide: { [messagesKey as symbol]: { 'data-table.search': 'Zoeken', 'data-table.empty': 'Geen resultaten.' } } },
    });

    expect(part(dutch, 'search').attributes('aria-label')).toBe('Zoeken');
    expect(part(dutch, 'empty').text()).toBe('Geen resultaten.');
});

test('the paging is handed to the pagination, with the page, the sizes and the addresses that it is given, and the form of the search', () => {
    const wrapper = dataTable({ total: 60, currentPage: 2, lastPage: 3, perPage: 50, perPageOptions: [25, 50], nextUrl: '/users?page=3', previousUrl: '/users?page=1' });
    const pagination = wrapper.findComponent(StudeoPagination);

    expect(pagination.props()).toMatchObject({ total: 60, currentPage: 2, lastPage: 3, perPage: 50, perPageOptions: [25, 50], nextUrl: '/users?page=3', previousUrl: '/users?page=1', form: wrapper.find('form').attributes('id') });
    expect(paging(wrapper, 'summary').text()).toBe('60 results, page 2 of 3');
    expect(paging(wrapper, 'per-page').attributes('form')).toBe(wrapper.find('form').attributes('id'));
    expect(wrapper.findAll('form')).toHaveLength(1);
    expect(part(wrapper, 'summary').exists()).toBe(false);
    expect(part(wrapper, 'first').exists()).toBe(false);
});

test('the identifier of the author is written once, and the attributes and the class of the author are on the root', () => {
    const wrapper = dataTable({}, { default: defaultSlot }, { attrs: { id: 'users', 'data-test': 'x', class: 'mt-4' } });

    expect(wrapper.attributes('id')).toBe('users');
    expect(wrapper.html().split(' id="users"').length - 1).toBe(1);
    expect(wrapper.find('form').attributes('id')).toBe('users-search');
    expect(wrapper.attributes('data-test')).toBe('x');
    expect(wrapper.classes()).toContain('mt-4');
});

test('two data tables in one page that give no identifier get different ones, and their forms follow', () => {
    const both = defineComponent({ render: () => h('div', [h(StudeoDataTable, { label: 'A' }), h(StudeoDataTable, { label: 'B' })]) });
    const [first, second] = mount(both).findAll('[data-studeo-data-table]');

    expect(first.attributes('id')).not.toBe('');
    expect(first.attributes('id')).not.toBe(second.attributes('id'));
    expect(first.find('form').attributes('id')).toBe(`${first.attributes('id')}-search`);
});

test('the filters and the actions that are given are text, never markup', () => {
    const wrapper = dataTable({}, { default: defaultSlot, filters: () => '<script>x</script>', actions: () => '<script>y</script>' });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(part(wrapper, 'toolbar').text()).toContain('<script>x</script>');
});
