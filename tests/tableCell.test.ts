import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoTableCell } from '../index';

const cell = (extra: Record<string, unknown> = {}, text: string | (() => string) = 'Ada') => mount(StudeoTableCell, { slots: { default: text }, ...extra });

test('a cell is a data cell with its content', () => {
    const wrapper = cell();

    expect(wrapper.element.tagName).toBe('TD');
    expect(wrapper.attributes('data-studeo-table-cell')).toBe('');
    expect(wrapper.text()).toBe('Ada');
});

test('a cell is padded by the steps of the cell and drawn in the small size and the text colour', () => {
    expect(cell().classes()).toEqual(expect.arrayContaining([
        'px-4', 'py-3', 'text-sm', 'text-(color:--studeo-color-text)',
    ]));
});

test('the attributes of the author are on the cell, and its own classes are kept', () => {
    const wrapper = cell({ attrs: { id: 'name', class: 'extra' } });

    expect(wrapper.attributes('id')).toBe('name');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['extra', 'px-4']));
});

test('the text of a cell is text, never markup', () => {
    const wrapper = cell({}, () => '<script>x</script>');

    expect(wrapper.text()).toBe('<script>x</script>');
    expect(wrapper.findAll('script')).toHaveLength(0);
});
