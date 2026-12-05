import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import { StudeoAvatarUpload } from '../index';

const upload = (props: Record<string, unknown> = {}, extra: Record<string, unknown> = {}) => mount(StudeoAvatarUpload, { props: { name: 'Ada Lovelace', outputWidth: 256, outputHeight: 256, ...props }, ...extra });
const part = (wrapper: ReturnType<typeof upload>, name: string) => wrapper.find(`[data-studeo-avatar-upload-${name}]`);

test('an avatar upload shows the initials of the name when there is no picture, and the picture when there is one', () => {
    const without = upload();
    const withPicture = upload({ src: '/avatars/ada.png', srcset: '/avatars/ada-2x.png 2x' });

    expect(without.find('[data-studeo-avatar-initials]').text()).toBe('AL');
    expect(without.find('[data-studeo-avatar-image]').exists()).toBe(false);
    expect(withPicture.find('[data-studeo-avatar-image]').attributes('src')).toBe('/avatars/ada.png');
    expect(withPicture.find('[data-studeo-avatar-image]').attributes('srcset')).toBe('/avatars/ada-2x.png 2x');
});

test('an avatar upload offers the removal only when it is removable', () => {
    expect(part(upload({ src: '/a.png' }), 'remove').exists()).toBe(false);
    expect(part(upload({ src: '/a.png', removable: true }), 'remove').text()).toBe('Remove the picture');
});

test('an avatar upload tells the host by an event and by an event that bubbles when the removal is pressed, and changes nothing else', async () => {
    const host = document.createElement('div');

    document.body.append(host);

    const wrapper = upload({ src: '/a.png', removable: true }, { attachTo: host });
    const heard: boolean[] = [];

    host.addEventListener('studeo-avatar-upload-remove', (event) => heard.push((event.target as HTMLElement).hasAttribute('data-studeo-avatar-upload-remove')));
    await part(wrapper, 'remove').trigger('click');

    expect(heard).toEqual([true]);
    expect(wrapper.emitted('remove')).toHaveLength(1);
    expect(part(wrapper, 'remove').exists()).toBe(true);
    wrapper.unmount();
    host.remove();
});

test('an avatar upload keeps the attributes of the author for the file input of the crop and gives it the part that the specification names', () => {
    const wrapper = upload({}, { attrs: { 'data-x': '1' } });
    const control = part(wrapper, 'control');

    expect(control.element.tagName).toBe('INPUT');
    expect(control.attributes('type')).toBe('file');
    expect(control.attributes('data-studeo-image-crop-control')).toBeDefined();
    expect(control.attributes('data-x')).toBe('1');
    expect(wrapper.findAll('[data-studeo-avatar-upload-control]')).toHaveLength(1);
});

test('an avatar upload hands the size, the limit and the error to the crop, and is invalid with an error', () => {
    const wrapper = upload({ maxSize: 5242880, error: 'The picture is too large' });

    expect(wrapper.find('[data-studeo-image-crop]').attributes('data-studeo-invalid')).toBeDefined();
    expect(wrapper.find('[data-studeo-file-input]').attributes('data-studeo-invalid')).toBeDefined();
    expect(wrapper.find('[data-studeo-avatar-upload]').attributes('data-studeo-invalid')).toBeDefined();
    expect(upload().find('[data-studeo-avatar-upload]').attributes('data-studeo-invalid')).toBeUndefined();
});

test('an avatar upload is loading below one hundred, shows the bar and switches the removal and the crop off', () => {
    const wrapper = upload({ src: '/a.png', removable: true, progress: 40 });

    expect(wrapper.find('[data-studeo-avatar-upload]').attributes('data-studeo-loading')).toBeDefined();
    expect(part(wrapper, 'remove').attributes('disabled')).toBeDefined();
    expect(wrapper.find('[data-progress]').attributes('aria-valuenow')).toBe('40');
    expect(wrapper.find('[data-studeo-image-crop-submit]').attributes('disabled')).toBeDefined();
});

test('an avatar upload carries the disabled state to the removal and the crop', () => {
    const wrapper = upload({ src: '/a.png', removable: true, disabled: true });

    expect(wrapper.find('[data-studeo-avatar-upload]').attributes('data-studeo-disabled')).toBeDefined();
    expect(part(wrapper, 'remove').attributes('disabled')).toBeDefined();
    expect(wrapper.find('[data-studeo-image-crop]').attributes('data-studeo-disabled')).toBeDefined();
});

test('an avatar upload merges the classes of the author into the root, the current picture and the crop', () => {
    const wrapper = upload({ currentClass: 'cur', cropClass: 'crp' }, { attrs: { class: 'mine' } });

    expect(wrapper.find('[data-studeo-avatar-upload]').classes()).toContain('mine');
    expect(part(wrapper, 'current').classes()).toContain('cur');
    expect(wrapper.find('[data-studeo-image-crop]').classes()).toContain('crp');
});

test('an avatar upload passes the file that the crop makes up as its own model', () => {
    const wrapper = upload();
    const file = new File(['x'], 'a.jpg', { type: 'image/jpeg' });

    wrapper.findComponent({ name: 'StudeoImageCrop' }).vm.$emit('update:modelValue', file);

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([file]);
});
