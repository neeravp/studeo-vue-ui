import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoSpinner } from '../index';

test('a spinner without a label is hidden from assistive technology', () => {
    const spinner = mount(StudeoSpinner);

    expect(spinner.element.tagName.toLowerCase()).toBe('svg');
    expect(spinner.attributes('data-studeo-spinner')).toBe('');
    expect(spinner.attributes('aria-hidden')).toBe('true');
    expect(spinner.attributes('role')).toBeUndefined();
    expect(spinner.attributes('aria-label')).toBeUndefined();
});

test('a spinner with a label is a status with that name', () => {
    const spinner = mount(StudeoSpinner, { props: { label: 'Loading' } });

    expect(spinner.attributes('role')).toBe('status');
    expect(spinner.attributes('aria-label')).toBe('Loading');
    expect(spinner.attributes('aria-hidden')).toBeUndefined();
});

test('an empty label is no label', () => {
    const spinner = mount(StudeoSpinner, { props: { label: '' } });

    expect(spinner.attributes('aria-hidden')).toBe('true');
    expect(spinner.attributes('aria-label')).toBeUndefined();
});

test('a label is written as text, never as markup', () => {
    const spinner = mount(StudeoSpinner, { props: { label: 'a "b" <c>' } });

    expect(spinner.attributes('aria-label')).toBe('a "b" <c>');
    expect(spinner.find('c').exists()).toBe(false);
});

test('each size reads the variable of its size, and the middle one is the default', () => {
    expect(mount(StudeoSpinner).classes()).toContain('size-4');
    expect(mount(StudeoSpinner, { props: { size: 'sm' } }).classes()).toContain('size-3.5');
    expect(mount(StudeoSpinner, { props: { size: 'lg' } }).classes()).toContain('size-5');
});

test('a size that it does not know has no size class, and the spinner still renders', () => {
    const spinner = mount(StudeoSpinner, { props: { size: 'huge' as never } });

    expect(spinner.classes().filter((name) => name.startsWith('size-('))).toEqual([]);
    expect(spinner.attributes('data-studeo-spinner')).toBe('');
});

test('a spinner turns only for a user who has not asked for less motion', () => {
    const classes = mount(StudeoSpinner).classes();

    expect(classes).toContain('motion-safe:animate-spin');
    expect(classes).not.toContain('animate-spin');
});

test('a spinner draws a track and an arc, in the colour of the text', () => {
    const spinner = mount(StudeoSpinner);

    expect(spinner.findAll('circle')).toHaveLength(1);
    expect(spinner.findAll('path')).toHaveLength(1);
    expect(spinner.attributes('stroke')).toBe('currentColor');
});

test('attributes and classes of the host fall through to the root and keep ours', () => {
    const spinner = mount(StudeoSpinner, { attrs: { class: 'extra', 'data-x': '1' } });

    expect(spinner.classes()).toContain('extra');
    expect(spinner.classes()).toContain('shrink-0');
    expect(spinner.attributes('data-x')).toBe('1');
});
