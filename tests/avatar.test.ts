import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoAvatar } from '../index';

const avatar = (props: { name: string } & Record<string, unknown>, extra: Record<string, unknown> = {}) => mount(StudeoAvatar, { props, ...extra });
const initials = (name: string) => avatar({ name }).find('[data-studeo-avatar-initials]').text();

test('an avatar is an image named by the name of the person', () => {
    const wrapper = avatar({ name: 'Ada Lovelace' });

    expect(wrapper.attributes('role')).toBe('img');
    expect(wrapper.attributes('aria-label')).toBe('Ada Lovelace');
    expect(wrapper.attributes('aria-hidden')).toBeUndefined();
});

test('a decorative avatar is hidden from assistive technology and names nothing', () => {
    const wrapper = avatar({ name: 'Ada Lovelace', decorative: true });

    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('aria-label')).toBeUndefined();
});

test('the initials come from the first and the last word of the name, in capitals', () => {
    expect(initials('Ada Lovelace')).toBe('AL');
    expect(initials('ada')).toBe('A');
    expect(initials('Ada Augusta King Lovelace')).toBe('AL');
    expect(initials('  ada   lovelace  ')).toBe('AL');
    expect(initials('émile zola')).toBe('ÉZ');
});

test('the picture lies over the initials, has no words of its own, and the pictures of other widths are kept', () => {
    const wrapper = avatar({ name: 'Ada Lovelace', src: '/avatars/ada.png', srcset: '/avatars/ada-2x.webp 2x' });
    const image = wrapper.find('[data-studeo-avatar-image]');

    expect(image.element.tagName).toBe('IMG');
    expect(image.attributes('src')).toBe('/avatars/ada.png');
    expect(image.attributes('srcset')).toBe('/avatars/ada-2x.webp 2x');
    expect(image.attributes('alt')).toBe('');
    expect(image.classes()).toEqual(expect.arrayContaining(['absolute', 'inset-0']));
    expect(wrapper.findAll('[data-studeo-avatar-initials]')).toHaveLength(1);
});

test('there is no picture without an address, or with an address that could run script', () => {
    expect(avatar({ name: 'Ada' }).find('[data-studeo-avatar-image]').exists()).toBe(false);
    expect(avatar({ name: 'Ada', src: 'javascript:alert(1)' }).find('[data-studeo-avatar-image]').exists()).toBe(false);
});

test('an avatar is a circle or a square with the corners of a control, and reads the colours of the brand', () => {
    expect(avatar({ name: 'Ada' }).classes()).toEqual(expect.arrayContaining(['rounded-(--studeo-radius-pill)', 'bg-(color:--studeo-color-accent)', 'text-(color:--studeo-color-accent-foreground)']));
    expect(avatar({ name: 'Ada', shape: 'square' }).classes()).toContain('rounded-(--studeo-radius-control)');
    expect(avatar({ name: 'Ada', shape: 'square' }).classes()).not.toContain('rounded-(--studeo-radius-pill)');
});

test('the attributes and the class of the author are on the root', () => {
    const wrapper = avatar({ name: 'Ada' }, { attrs: { class: 'ring-2', 'data-test': 'x' } });

    expect(wrapper.classes()).toContain('ring-2');
    expect(wrapper.attributes('data-test')).toBe('x');
});
