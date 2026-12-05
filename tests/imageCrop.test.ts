import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoImageCrop } from '../index';

const crop = (props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => mount(StudeoImageCrop, { props: { outputWidth: 256, outputHeight: 128, ...props }, ...extra });
const part = (wrapper: ReturnType<typeof crop>, name: string) => wrapper.find(`[data-studeo-image-crop-${name}]`);

test('an image crop holds the chooser, a file input without the name, and keeps the name and the attributes of the author for the file input that holds the result', () => {
    const wrapper = crop({ name: 'avatar', label: 'Picture' }, { attrs: { 'data-x': '1' } });
    const chooser = wrapper.find('[data-studeo-file-input-control]');

    expect(part(wrapper, 'control').attributes('type')).toBe('file');
    expect(part(wrapper, 'control').attributes('name')).toBe('avatar');
    expect(part(wrapper, 'control').attributes('data-x')).toBe('1');
    expect(chooser.attributes('name')).toBeUndefined();
    expect(chooser.attributes('data-x')).toBeUndefined();
});

test('an image crop lets the chooser take the kinds of picture that the browser can show, and the author change them', () => {
    expect(crop().find('[data-studeo-file-input-control]').attributes('accept')).toBe('image/jpeg,image/png,image/webp,image/gif');
    expect(crop({ accept: 'image/png' }).find('[data-studeo-file-input-control]').attributes('accept')).toBe('image/png');
    expect(part(crop({ accept: 'image/png' }), 'control').attributes('accept')).toBe('image/png');
});

test('an image crop hides the stage, the zoom and the buttons until a picture is chosen, and names the stage and the zoom', () => {
    const wrapper = crop();
    const stage = part(wrapper, 'stage');
    const zoom = part(wrapper, 'zoom');

    expect(stage.attributes('hidden')).toBeDefined();
    expect(stage.attributes('role')).toBe('group');
    expect(stage.attributes('tabindex')).toBe('0');
    expect(stage.attributes('aria-label')).toBe('Crop area');
    expect(wrapper.find(`#${stage.attributes('aria-describedby')}`).text()).toContain('Arrow keys move the picture');
    expect(zoom.attributes('type')).toBe('range');
    expect(zoom.attributes('aria-label')).toBe('Zoom');
    expect(zoom.attributes('aria-valuetext')).toBe('100%');
    expect(part(wrapper, 'submit').text()).toBe('Crop');
    expect(part(wrapper, 'change').text()).toBe('Choose another picture');
    expect(part(wrapper, 'zoom-in').attributes('aria-label')).toBe('Zoom in');
    expect(part(wrapper, 'zoom-out').attributes('aria-label')).toBe('Zoom out');
});

test('an image crop draws on a canvas and writes no address of a picture', () => {
    const html = crop().html();

    expect(html).toContain('<canvas');
    expect(html).not.toContain('blob:');
});

test('an image crop is invalid with an error, and takes the focus out of the stage while it is disabled', () => {
    expect(crop({ error: 'Could not be saved' }).find('[data-studeo-image-crop]').attributes('data-studeo-invalid')).toBeDefined();

    const disabled = crop({ disabled: true });

    expect(disabled.find('[data-studeo-image-crop]').attributes('data-studeo-disabled')).toBeDefined();
    expect(part(disabled, 'stage').attributes('tabindex')).toBe('-1');
    expect(part(disabled, 'control').attributes('disabled')).toBeDefined();
});

test('an image crop merges the classes of the author into the root, the stage and the file input of the result', () => {
    const wrapper = crop({ stageClass: 's-1', controlClass: 'c-1' }, { attrs: { class: 'r-1' } });

    expect(wrapper.find('[data-studeo-image-crop]').classes()).toContain('r-1');
    expect(part(wrapper, 'stage').classes()).toContain('s-1');
    expect(part(wrapper, 'control').classes()).toContain('c-1');
});

test('an image crop says the words of choosing a picture in the place that is clicked, and has an empty status and no error at first', () => {
    const wrapper = crop();

    expect(wrapper.find('[data-studeo-file-input-zone]').text()).toContain('Drag a picture here or click to choose');
    expect(part(wrapper, 'status').attributes('role')).toBe('status');
    expect(part(wrapper, 'status').text()).toBe('');
    expect(part(wrapper, 'error').exists()).toBe(false);
});

test('an image crop says from the start that it is idle', () => {
    expect(crop().find('[data-studeo-image-crop]').attributes('aria-busy')).toBe('false');
});

test('an image crop shows the progress that the host gives as a bar with a name, is loading and switches its buttons off below one hundred', () => {
    const wrapper = crop({ progress: 40 });
    const bar = wrapper.find('[data-progress]');

    expect(bar.attributes('role')).toBe('progressbar');
    expect(bar.attributes('aria-label')).toBe('Uploading');
    expect(bar.attributes('aria-valuenow')).toBe('40');
    expect(wrapper.find('[data-studeo-image-crop]').attributes('data-studeo-loading')).toBeDefined();
    expect(part(wrapper, 'submit').attributes('disabled')).toBeDefined();
    expect(part(wrapper, 'change').attributes('disabled')).toBeDefined();
});

test('an image crop shows no bar and no loading state without progress, and a full bar is not loading', () => {
    const without = crop();
    const full = crop({ progress: 100 });

    expect(without.find('[data-progress]').exists()).toBe(false);
    expect(without.find('[data-studeo-image-crop]').attributes('data-studeo-loading')).toBeUndefined();
    expect(full.find('[data-progress]').attributes('aria-valuenow')).toBe('100');
    expect(full.find('[data-studeo-image-crop]').attributes('data-studeo-loading')).toBeUndefined();
    expect(part(full, 'submit').attributes('disabled')).toBeUndefined();
});
