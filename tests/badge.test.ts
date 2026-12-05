import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoBadge } from '../index';

const badge = (props: Record<string, unknown> = {}, slots: Record<string, string> = { default: 'Active' }, extra: Record<string, unknown> = {}) => mount(StudeoBadge, { props, slots, ...extra });

test('a badge is a small inline label that holds its words', () => {
    const wrapper = badge();

    expect(wrapper.element.tagName).toBe('SPAN');
    expect(wrapper.text()).toBe('Active');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['inline-flex', 'rounded-(--studeo-radius-pill)']));
});

test.each([
    ['neutral', 'field', 'text-muted'],
    ['accent', 'accent-subtle', 'accent-text'],
    ['info', 'info-subtle', 'info-text'],
    ['success', 'success-subtle', 'success-text'],
    ['warning', 'warning-subtle', 'warning-text'],
    ['danger', 'danger-subtle', 'danger-text'],
])('the %s badge reads the %s fill and the %s text colour', (variant, fill, text) => {
    expect(badge({ variant }).classes()).toEqual(expect.arrayContaining([`bg-(color:--studeo-color-${fill})`, `text-(color:--studeo-color-${text})`]));
});

test('a badge is neutral and of the middle height by default, and takes the smaller height', () => {
    expect(badge().classes()).toEqual(expect.arrayContaining(['bg-(color:--studeo-color-field)', 'h-6']));
    expect(badge({ size: 'sm' }).classes()).toContain('h-5');
    expect(badge({ size: 'sm' }).classes()).not.toContain('h-6');
});

test('a dot stands before the text only when it is asked for, hidden from assistive technology', () => {
    const dot = badge({ dot: true }).find('[data-studeo-badge-dot]');

    expect(dot.exists()).toBe(true);
    expect(dot.attributes('aria-hidden')).toBe('true');
    expect(badge().find('[data-studeo-badge-dot]').exists()).toBe(false);
});

test('an icon stands before the text, from the name or from the slot, and none otherwise', () => {
    const named = badge({ icon: 'warning' }).find('[data-studeo-badge-icon]');
    const slotted = badge({}, { default: 'Active', icon: '<b>!</b>' }).find('[data-studeo-badge-icon]');

    expect(named.exists()).toBe(true);
    expect(named.findAll('svg')).toHaveLength(1);
    expect(slotted.text()).toContain('!');
    expect(badge().find('[data-studeo-badge-icon]').exists()).toBe(false);
});

test('a badge has no role of its own', () => {
    expect(badge().attributes('role')).toBeUndefined();
});

test('the attributes and the class of the author are on the root', () => {
    const wrapper = badge({}, { default: 'Active' }, { attrs: { class: 'ml-2', 'data-test': 'x' } });

    expect(wrapper.classes()).toContain('ml-2');
    expect(wrapper.attributes('data-test')).toBe('x');
});
