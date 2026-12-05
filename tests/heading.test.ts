import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoHeading } from '../index';

const heading = (props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => mount(StudeoHeading, { props, slots: { default: 'Account settings' }, ...extra });

test('a heading is a heading of level two and medium size, with its text', () => {
    const wrapper = heading();

    expect(wrapper.element.tagName).toBe('H2');
    expect(wrapper.attributes('data-studeo-heading')).toBe('');
    expect(wrapper.text()).toBe('Account settings');
    expect(wrapper.classes()).toContain('text-lg');
});

test('the element comes from the level', () => {
    for (const [level, tag] of [[1, 'H1'], [2, 'H2'], [3, 'H3'], [4, 'H4'], [5, 'H5'], [6, 'H6'], ['3', 'H3'], [3.9, 'H3']] as Array<[number | string, string]>) {
        expect(heading({ level }).element.tagName, String(level)).toBe(tag);
    }
});

test('a level that is not from one to six is level two, and the value is never written into the tag', () => {
    for (const level of [0, 7, -1, 'big', '1><script>', null, Number.NaN, '']) {
        const wrapper = heading({ level });

        expect(wrapper.element.tagName, String(level)).toBe('H2');
        expect(wrapper.text()).toBe('Account settings');
        expect(wrapper.findAll('script')).toHaveLength(0);
    }
});

test('a heading is drawn by its size and not by its level', () => {
    const sizes: Array<[Record<string, unknown>, string]> = [
        [{ size: 'sm' }, 'text-base'],
        [{ size: 'md' }, 'text-lg'],
        [{ size: 'lg' }, 'text-xl'],
        [{ size: 'xl' }, 'text-2xl'],
        [{ level: 1, size: 'sm' }, 'text-base'],
        [{ level: 6, size: 'xl' }, 'text-2xl'],
    ];

    for (const [props, expected] of sizes) {
        expect(heading(props).classes(), JSON.stringify(props)).toContain(expected);
    }
});

test('a size that it does not know gives no size class, and the heading still renders', () => {
    const wrapper = heading({ size: 'huge' });

    expect(wrapper.element.tagName).toBe('H2');
    expect(wrapper.classes().filter((name) => name.startsWith('text-(length:'))).toEqual([]);
});

test('a heading is drawn in the text colour, semibold, with tight leading', () => {
    expect(heading().classes()).toEqual(expect.arrayContaining([
        'text-(color:--studeo-color-text)', 'font-semibold', 'leading-tight',
    ]));
});

test('the attributes of the author are on the heading, and its own classes are kept', () => {
    const wrapper = heading({}, { attrs: { id: 'top', class: 'extra' } });

    expect(wrapper.attributes('id')).toBe('top');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', 'font-semibold']));
});

test('the text of a heading is text, never markup', () => {
    const wrapper = mount(StudeoHeading, { slots: { default: () => '<script>x</script>' } });

    expect(wrapper.findAll('script')).toHaveLength(0);
    expect(wrapper.html()).toContain('&lt;script&gt;');
});
