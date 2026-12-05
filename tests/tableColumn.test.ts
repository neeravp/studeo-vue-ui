import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoTableColumn } from '../index';
import { icons } from '../components/icons';

const column = (props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => mount(StudeoTableColumn, { props, slots: { default: 'Name' }, ...extra });
const links = (props: Record<string, unknown> = {}) => column(props).findAll('[data-studeo-table-column-link]');
const paths = (props: Record<string, unknown>) => column(props).findAll('svg path').map((path) => path.attributes('d'));

test('a column is a header cell of a column with its name', () => {
    const wrapper = column();

    expect(wrapper.element.tagName).toBe('TH');
    expect(wrapper.attributes('data-studeo-table-column')).toBe('');
    expect(wrapper.attributes('scope')).toBe('col');
    expect(wrapper.text()).toBe('Name');
});

test('a column is not a link without an address, and not a link for an address that is not used', () => {
    expect(links()).toHaveLength(0);
    expect(links({ href: 'javascript:alert(1)' })).toHaveLength(0);
    expect(links({ href: '' })).toHaveLength(0);
});

test('a column with an address is a link to the address that sorts the list', () => {
    const wrapper = column({ href: '/users?sort=name' });
    const link = wrapper.find('[data-studeo-table-column-link]');

    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('/users?sort=name');
    expect(link.text()).toBe('Name');
    expect(link.classes()).toEqual(expect.arrayContaining(['focus-visible:outline-(color:--studeo-color-focus-ring)', 'rounded-(--studeo-radius-control)', 'inline-flex']));
});

test('a column says in which direction the list is sorted, and shows the chevron of that direction and no other', () => {
    for (const [direction, icon, other] of [['ascending', 'chevron-up', 'chevron-down'], ['descending', 'chevron-down', 'chevron-up']]) {
        const wrapper = column({ href: '/users', sorted: direction });

        expect(wrapper.attributes('aria-sort'), direction).toBe(direction);
        expect(paths({ href: '/users', sorted: direction }), direction).toEqual(icons[icon]);
        expect(paths({ href: '/users', sorted: direction }), direction).not.toEqual(icons[other]);
        expect(wrapper.find('[data-studeo-table-column-link]').findAll('svg')).toHaveLength(1);
    }
});

test('a column says nothing about the direction and shows no chevron while the list is not sorted by it', () => {
    const wrapper = column({ href: '/users' });

    expect(wrapper.attributes('aria-sort')).toBeUndefined();
    expect(wrapper.findAll('svg')).toHaveLength(0);
});

test('a direction that it does not know is ignored', () => {
    const wrapper = column({ href: '/users', sorted: 'sideways' });

    expect(wrapper.attributes('aria-sort')).toBeUndefined();
    expect(wrapper.findAll('svg')).toHaveLength(0);
});

test('a column that is not a link says the direction and shows the chevron too', () => {
    const wrapper = column({ sorted: 'ascending' });

    expect(wrapper.attributes('aria-sort')).toBe('ascending');
    expect(wrapper.findAll('svg path').map((path) => path.attributes('d'))).toEqual(icons['chevron-up']);
    expect(wrapper.findAll('[data-studeo-table-column-link]')).toHaveLength(0);
    expect(wrapper.find('svg').classes()).toContain('size-3.5');
});

test('a column is drawn in the text colour while the list is sorted by it, and in the muted colour otherwise', () => {
    const sorted = column({ sorted: 'descending' }).classes();
    const plain = column().classes();

    expect(sorted).toContain('text-(color:--studeo-color-text)');
    expect(sorted).not.toContain('text-(color:--studeo-color-text-muted)');
    expect(plain).toContain('text-(color:--studeo-color-text-muted)');
    expect(plain).not.toContain('text-(color:--studeo-color-text)');
    expect(plain).toEqual(expect.arrayContaining(['font-medium', 'text-sm', 'p-3', 'text-left']));
});

test('the attributes of the author are on the column, and its own classes are kept', () => {
    const wrapper = column({}, { attrs: { id: 'name', class: 'extra' } });

    expect(wrapper.attributes('id')).toBe('name');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', 'font-medium']));
});

test('the name of a column is text, never markup', () => {
    const wrapper = mount(StudeoTableColumn, { slots: { default: () => '<script>x</script>' } });

    expect(wrapper.text()).toBe('<script>x</script>');
    expect(wrapper.findAll('script')).toHaveLength(0);
});
