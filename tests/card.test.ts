import { mount } from '@vue/test-utils';
import { Comment, h } from 'vue';
import { expect, test } from 'vitest';
import { StudeoCard } from '../index';

const card = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = { default: 'Body' }, extra: Record<string, unknown> = {}) => mount(StudeoCard, { props, slots: slots as Record<string, string>, ...extra });
const full = (props: Record<string, unknown> = {}) => card(props, { default: 'Body', header: 'Head', footer: 'Foot' });

test('a card shows its body, and its header and footer when it has them, each in its own part', () => {
    const wrapper = full();

    expect(wrapper.attributes('data-studeo-card')).toBe('');
    expect(wrapper.find('[data-studeo-card-header]').text()).toBe('Head');
    expect(wrapper.find('[data-studeo-card-body]').text()).toBe('Body');
    expect(wrapper.find('[data-studeo-card-footer]').text()).toBe('Foot');
    expect([...wrapper.element.children].map((child) => child.getAttribute('data-studeo-card-header') ?? child.getAttribute('data-studeo-card-body') ?? child.getAttribute('data-studeo-card-footer')).length).toBe(3);
});

test('the parts come in this order: header, body, footer', () => {
    const order = [...full().element.children].map((child) => [...child.getAttributeNames()].find((name) => name.startsWith('data-studeo-card-')));

    expect(order).toEqual(['data-studeo-card-header', 'data-studeo-card-body', 'data-studeo-card-footer']);
});

test('without a header and a footer there is no header part and no footer part, and always a body', () => {
    const wrapper = card();

    expect(wrapper.findAll('[data-studeo-card-header]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-card-footer]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-card-body]')).toHaveLength(1);
    expect(card({}, {}).findAll('[data-studeo-card-body]')).toHaveLength(1);
});

test('a header or a footer that shows nothing is no part', () => {
    const wrapper = card({}, { default: 'Body', header: '  ', footer: () => [h(Comment, 'comment')] });

    expect(wrapper.findAll('[data-studeo-card-header]')).toHaveLength(0);
    expect(wrapper.findAll('[data-studeo-card-footer]')).toHaveLength(0);
});

test('a card is a surface with the radius of a container, set off by a border by default and by a shadow when raised', () => {
    const outline = card().classes();
    const raised = card({ variant: 'raised' }).classes();

    expect(outline).toEqual(expect.arrayContaining(['bg-(color:--studeo-color-surface)', 'rounded-(--studeo-radius-container)', 'border', 'border-(color:--studeo-color-border)']));
    expect(outline.join(' ')).not.toContain('shadow');
    expect(raised).toEqual(expect.arrayContaining(['bg-(color:--studeo-color-surface)', 'rounded-(--studeo-radius-container)', 'shadow-xs']));
    expect(raised.join(' ')).not.toContain('border');
});

test('a variant that it does not know gives no variant class, and the card still renders', () => {
    const classes = card({ variant: 'loud' }).classes();

    expect(classes).toContain('bg-(color:--studeo-color-surface)');
    expect(classes.join(' ')).not.toContain('shadow');
    expect(classes.join(' ')).not.toContain('border');
});

test('the body is padded by the large step, the header and the footer by the small one, and they are set off by a line', () => {
    const wrapper = full();

    expect(wrapper.find('[data-studeo-card-body]').classes()).toContain('p-6');
    expect(wrapper.find('[data-studeo-card-header]').classes()).toEqual(expect.arrayContaining(['p-4', 'border-b', 'border-(color:--studeo-color-border)']));
    expect(wrapper.find('[data-studeo-card-footer]').classes()).toEqual(expect.arrayContaining(['p-4', 'border-t', 'border-(color:--studeo-color-border)']));
});

test('the attributes of the author are on the root element, and its own classes are kept', () => {
    const wrapper = card({}, { default: 'Body' }, { attrs: { id: 'settings', class: 'extra' } });

    expect(wrapper.attributes('id')).toBe('settings');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', 'bg-(color:--studeo-color-surface)']));
});

test('the text of the slots is text, never markup', () => {
    const wrapper = card({}, { default: () => '<script>x</script>', header: () => '<script>x</script>', footer: () => '<script>x</script>' });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(wrapper.html()).toContain('&lt;script&gt;');
});
