import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoIcon } from '../index';
import { icons } from '../components/icons';

test('an icon without a label only decorates: it is hidden from assistive technology and has no role', () => {
    const icon = mount(StudeoIcon, { props: { name: 'eye' } });

    expect(icon.element.tagName.toLowerCase()).toBe('svg');
    expect(icon.attributes('data-studeo-icon')).toBe('');
    expect(icon.attributes('aria-hidden')).toBe('true');
    expect(icon.attributes('role')).toBeUndefined();
    expect(icon.attributes('aria-label')).toBeUndefined();
});

test('an icon with a label is an image with that name and is not hidden', () => {
    const icon = mount(StudeoIcon, { props: { name: 'check', label: 'Saved' } });

    expect(icon.attributes('role')).toBe('img');
    expect(icon.attributes('aria-label')).toBe('Saved');
    expect(icon.attributes('aria-hidden')).toBeUndefined();
});

test('an empty label is no label', () => {
    const icon = mount(StudeoIcon, { props: { name: 'check', label: '' } });

    expect(icon.attributes('aria-hidden')).toBe('true');
    expect(icon.attributes('role')).toBeUndefined();
});

test('each size reads its own size token, and the default size is the middle one', () => {
    expect(mount(StudeoIcon, { props: { name: 'eye', size: 'sm' } }).classes()).toContain('size-3.5');
    expect(mount(StudeoIcon, { props: { name: 'eye', size: 'lg' } }).classes()).toContain('size-5');
    expect(mount(StudeoIcon, { props: { name: 'eye' } }).classes()).toContain('size-4');
});

test('every icon of the specification draws its paths with the rounding of the set', () => {
    for (const [name, data] of Object.entries(icons)) {
        const drawn = mount(StudeoIcon, { props: { name } }).findAll('path');

        expect(drawn.map((path) => path.attributes('d')), name).toEqual(data);
        expect(drawn.every((path) => path.attributes('stroke-linecap') === 'round' && path.attributes('stroke-linejoin') === 'round'), name).toBe(true);
    }
});

test('a name that is not an icon of the specification is refused', () => {
    expect(() => mount(StudeoIcon, { props: { name: 'rocket' } })).toThrow(/not an icon of the specification/);
});

test('attributes and classes of the host fall through to the root and keep ours', () => {
    const icon = mount(StudeoIcon, { props: { name: 'eye' }, attrs: { 'data-testid': 'eye', class: 'host-class' } });

    expect(icon.attributes('data-testid')).toBe('eye');
    expect(icon.classes()).toContain('host-class');
    expect(icon.classes()).toContain('shrink-0');
    expect(icon.attributes('data-studeo-icon')).toBe('');
});
