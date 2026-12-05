import { mount } from '@vue/test-utils';
import { Comment, h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoTable, StudeoTableCell, StudeoTableColumn, StudeoTableRow } from '../index';

const head = () => [h(StudeoTableColumn, null, () => 'Name')];
const rows = () => [h(StudeoTableRow, null, () => [h(StudeoTableCell, null, () => 'Ada')])];

interface Options { props?: Record<string, unknown>; head?: boolean; rows?: boolean; caption?: string; empty?: string; attrs?: Record<string, unknown> }

function table(options: Options = {}) {
    const slots: Record<string, unknown> = {};

    if (options.head ?? true) {
        slots.head = head;
    }

    if (options.rows ?? true) {
        slots.default = rows;
    }

    if (options.caption !== undefined) {
        slots.caption = options.caption;
    }

    if (options.empty !== undefined) {
        slots.empty = options.empty;
    }

    return mount(StudeoTable, { props: options.props ?? {}, slots: slots as Record<string, string>, attrs: options.attrs ?? {} });
}

const bodyClasses = (props: Record<string, unknown> = {}) => table({ props }).find('[data-studeo-table-body]').classes();

test('a table is a native table with its head, its body, its rows and its cells', () => {
    const wrapper = table();

    expect(wrapper.element.tagName).toBe('TABLE');
    expect(wrapper.attributes('data-studeo-table')).toBe('');
    expect(wrapper.find('[data-studeo-table-head]').element.tagName).toBe('THEAD');
    expect(wrapper.find('[data-studeo-table-body]').element.tagName).toBe('TBODY');
    expect(wrapper.findAll('th')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-table-row]')).toHaveLength(1);
    expect(wrapper.findAll('[data-studeo-table-cell]')).toHaveLength(1);
});

test('the columns that it is given are in one row of its head', () => {
    const header = table().find('[data-studeo-table-head]');

    expect(header.findAll('tr')).toHaveLength(1);
    expect(header.text()).toBe('Name');
    expect(header.find('tr').classes()).toEqual(expect.arrayContaining(['*:border-b', '*:border-(color:--studeo-color-border)']));
});

test('the parts come in this order: caption, head, body (or the message)', () => {
    const order = (wrapper: ReturnType<typeof table>) => [...wrapper.element.children].map((child) => child.tagName);

    expect(order(table({ caption: 'Users' }))).toEqual(['CAPTION', 'THEAD', 'TBODY']);
    expect(order(table({ caption: 'Users', rows: false, empty: 'None.' }))).toEqual(['CAPTION', 'THEAD', 'TBODY']);
});

test('the caption is written only when it has one', () => {
    const caption = table({ caption: 'Users' }).find('[data-studeo-table-caption]');

    expect(caption.element.tagName).toBe('CAPTION');
    expect(caption.text()).toBe('Users');
    expect(caption.classes()).toEqual(expect.arrayContaining(['px-4', 'py-3', 'text-left', 'text-(color:--studeo-color-text-muted)']));
    expect(table().findAll('[data-studeo-table-caption]')).toHaveLength(0);
});

test('the head is not written without columns, nor for columns that show nothing', () => {
    expect(table({ head: false }).findAll('[data-studeo-table-head]')).toHaveLength(0);
    expect(mount(StudeoTable, { slots: { head: () => [h(Comment, 'x')] } }).findAll('[data-studeo-table-head]')).toHaveLength(0);
});

test('with no rows the message is in one cell across the table, and there is no body', () => {
    const wrapper = table({ rows: false, empty: 'No users yet.' });
    const empty = wrapper.find('[data-studeo-table-empty]');

    expect(empty.element.tagName).toBe('TBODY');
    expect(empty.text()).toBe('No users yet.');
    expect(empty.find('td').attributes('colspan')).toBe('1000');
    expect(empty.find('td').classes()).toEqual(expect.arrayContaining(['p-4', 'text-center', 'text-(color:--studeo-color-text-muted)']));
    expect(wrapper.findAll('[data-studeo-table-body]')).toHaveLength(0);
});

test('the message is not shown while there are rows', () => {
    const wrapper = table({ empty: 'No users yet.' });

    expect(wrapper.findAll('[data-studeo-table-empty]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-table-body]')).toHaveLength(1);
});

test('rows that show nothing are no rows', () => {
    const wrapper = mount(StudeoTable, { slots: { default: () => [h(Comment, 'x')], empty: 'None.' } });

    expect(wrapper.findAll('[data-studeo-table-body]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-table-empty]')).toHaveLength(1);
});

test('with no rows and no message there is neither a body nor a message', () => {
    const wrapper = table({ rows: false });

    expect(wrapper.findAll('[data-studeo-table-body]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-table-empty]')).toHaveLength(0);
});

test('a table is busy and in the loading state while the rows are replaced, and neither otherwise', () => {
    const loading = table({ props: { loading: true } });
    const idle = table();

    expect(loading.attributes('aria-busy')).toBe('true');
    expect(loading.attributes('data-studeo-loading')).toBe('');
    expect(idle.attributes('aria-busy')).toBeUndefined();
    expect(idle.attributes('data-studeo-loading')).toBeUndefined();
});

test('the rows of a table that is loading are drawn in the muted text colour', () => {
    expect(bodyClasses({ loading: true })).toContain('*:*:text-(color:--studeo-color-text-muted)');
    expect(bodyClasses().join(' ')).not.toContain('text-(color');
});

test('every second row of a striped table has the subtle accent colour, and no row of a plain one', () => {
    expect(bodyClasses({ variant: 'striped' })).toContain('*:even:bg-(color:--studeo-color-accent-subtle)');
    expect(bodyClasses({ variant: 'plain' }).join(' ')).not.toContain('even');
    expect(bodyClasses({ variant: 'loud' }).join(' ')).not.toContain('even');
    expect(bodyClasses().join(' ')).not.toContain('even');
});

test('a table is a surface with the radius of a container, the small text and the text colour, as wide as its place', () => {
    expect(table().classes()).toEqual(expect.arrayContaining([
        'bg-(color:--studeo-color-surface)', 'rounded-(--studeo-radius-container)', 'text-sm', 'text-(color:--studeo-color-text)',
        'w-full', 'border-separate', 'border-spacing-0', 'overflow-hidden',
    ]));
});

test('the attributes of the author are on the table, and its own classes are kept', () => {
    const wrapper = table({ attrs: { id: 'users', class: 'extra' } });

    expect(wrapper.attributes('id')).toBe('users');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', 'bg-(color:--studeo-color-surface)']));
});

test('the text of the caption and of the message is text, never markup', () => {
    const wrapper = mount(StudeoTable, { slots: { caption: () => '<script>x</script>', empty: () => '<script>y</script>' } });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(wrapper.find('[data-studeo-table-caption]').text()).toBe('<script>x</script>');
    expect(wrapper.find('[data-studeo-table-empty]').text()).toBe('<script>y</script>');
});
