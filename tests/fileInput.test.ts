import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoFileInput } from '../index';
import { chooseFiles, fileWords, type Rules } from '../components/fileChoice';
import { defaultMessages } from '../components/messages';

const input = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}, extra: Record<string, unknown> = {}) => mount(StudeoFileInput, { props, slots, ...extra });
const part = (wrapper: ReturnType<typeof input>, name: string) => wrapper.find(`[data-studeo-file-input-${name}]`);

test('a file input is a file input inside the label that is the place to click, with the name, the kinds and the number that the author gives', () => {
    const wrapper = input({ name: 'docs', accept: 'image/*,.pdf', multiple: true });
    const control = part(wrapper, 'control');

    expect(control.attributes('type')).toBe('file');
    expect(control.attributes('name')).toBe('docs');
    expect(control.attributes('accept')).toBe('image/*,.pdf');
    expect(control.attributes('multiple')).toBeDefined();
    expect(part(wrapper, 'zone').element.tagName).toBe('LABEL');
    expect(part(wrapper, 'zone').element.contains(control.element)).toBe(true);
});

test('a file input says in its own words that one file or several can be dragged there, and lets the author say other words', () => {
    expect(part(input(), 'zone').text()).toContain('Drag a file here or click to choose');
    expect(part(input({ multiple: true }), 'zone').text()).toContain('Drag files here or click to choose');
    expect(part(input({}, { default: 'Add your file' }), 'zone').text()).toBe('Add your file');
});

test('a file input ties the hint and the error to the control, and marks it invalid while the error shows', () => {
    const wrapper = input({ label: 'Attachment', hint: 'PDF only', error: 'Could not be saved', id: 'f' });
    const control = part(wrapper, 'control');

    expect(control.attributes('aria-invalid')).toBe('true');
    expect(control.attributes('aria-describedby')).toBe('f-hint f-error');
    expect(wrapper.find('[data-studeo-file-input]').attributes('data-studeo-invalid')).toBeDefined();
    expect(part(wrapper, 'error').text()).toContain('Could not be saved');
    expect(wrapper.findAll('label')).toHaveLength(2);
});

test('a file input shows the progress that the host gives as a bar with a name, and is loading while it is below one hundred', () => {
    const loading = input({ progress: 40 });
    const bar = part(loading, 'progress');

    expect(bar.attributes('role')).toBe('progressbar');
    expect(bar.attributes('aria-valuenow')).toBe('40');
    expect(bar.attributes('aria-label')).toBe('Uploading');
    expect(loading.find('[data-studeo-file-input]').attributes('data-studeo-loading')).toBeDefined();
    expect(input({ progress: 100 }).find('[data-studeo-file-input]').attributes('data-studeo-loading')).toBeUndefined();
    expect(part(input(), 'progress').exists()).toBe(false);
});

test('a file input is disabled in the control and in the state together, and merges the classes of the author', () => {
    const wrapper = input({ disabled: true, controlClass: 'c-1', zoneClass: 'z-1' }, {}, { attrs: { class: 'r-1' } });

    expect(part(wrapper, 'control').attributes('disabled')).toBeDefined();
    expect(wrapper.find('[data-studeo-file-input]').attributes('data-studeo-disabled')).toBeDefined();
    expect(wrapper.find('[data-studeo-file-input]').classes()).toContain('r-1');
    expect(part(wrapper, 'control').classes()).toContain('c-1');
    expect(part(wrapper, 'zone').classes()).toContain('z-1');
});

test('a file input sends the attributes of the author to the control and never writes the dragging state or a style attribute at first', () => {
    const wrapper = input({ progress: 40 }, {}, { attrs: { 'data-x': '1' } });

    expect(part(wrapper, 'control').attributes('data-x')).toBe('1');
    expect(wrapper.find('[data-studeo-file-input]').attributes('data-studeo-dragging')).toBeUndefined();
    expect(wrapper.html()).not.toMatch(/<(?!div class="h-full)[^>]* style=/);
});

const file = (name: string, type: string, size = 10) => new File([new Uint8Array(size)], name, { type });
const rules: Rules = { multiple: false, accept: 'image/*', maxSize: 100, maxFiles: 2 };
const words = fileWords((key) => defaultMessages[key]);

test('a choice holds the file that passes, and refuses a kind that is not allowed and a file that is too large, each with its reason', () => {
    const ok = file('a.png', 'image/png');
    const wrong = chooseFiles([file('n.txt', 'text/plain')], [], rules, words);
    const large = chooseFiles([file('b.png', 'image/png', 500)], [], rules, words);

    expect(chooseFiles([ok], [], rules, words)).toMatchObject({ held: [ok], refused: [], changed: true });
    expect(wrong.held).toEqual([]);
    expect(wrong.refused[0].text).toBe('n.txt is not a kind of file that can be used');
    expect(large.refused[0].text).toBe('b.png is larger than 1 KB');
});

test('a control for one file holds the last file that passed, and keeps the old one when the new one is refused', () => {
    const first = file('a.png', 'image/png');
    const second = file('b.png', 'image/png');

    expect(chooseFiles([second], [first], rules, words).held).toEqual([second]);

    const refused = chooseFiles([file('n.txt', 'text/plain')], [first], rules, words);

    expect(refused.held).toEqual([first]);
    expect(refused.changed).toBe(false);
});

test('a control for several files adds the new files to those held, refuses the ones beyond the most, and does not add a file twice', () => {
    const several: Rules = { ...rules, multiple: true };
    const a = file('a.png', 'image/png');
    const b = file('b.png', 'image/png');
    const c = file('c.png', 'image/png');
    const choice = chooseFiles([b, c], [a], several, words);

    expect(choice.held).toEqual([a, b]);
    expect(choice.refused.map((refusal) => refusal.text)).toEqual(['Only 2 files can be added']);
    expect(chooseFiles([a], [a], several, words).changed).toBe(false);
    expect(chooseFiles([b], [a], { ...several, maxFiles: 1 }, words).refused[0].text).toBe('Only 1 file can be added');
});
