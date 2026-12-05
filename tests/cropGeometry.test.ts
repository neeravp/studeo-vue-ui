import { expect, test } from 'vitest';
import { clamp, coverScale, home, pan, part, zoomAt, zoomLimit } from '../components/cropGeometry';
import { keyAction } from '../components/cropKeys';
import { gestureOf } from '../components/cropPointer';
import { boxes, placement, stageLayout } from '../components/cropStage';
import { isAccepted, sizeText } from '../components/fileRules';

// The arithmetic of the crop and the rules of the file input, which need no browser.
const picture = { width: 400, height: 300 };
const frame = { width: 200, height: 200 };
const output = { width: 100, height: 100 };

test('the smallest scale covers the frame on the side that is the shorter', () => {
    expect(coverScale(picture, frame)).toBeCloseTo(200 / 300);
    expect(coverScale({ width: 300, height: 400 }, frame)).toBeCloseTo(200 / 300);
    expect(coverScale({ width: 100, height: 100 }, { width: 300, height: 100 })).toBeCloseTo(3);
});

test('the zoom stops where the part inside the frame would have fewer pixels than the file, and at the limit of the author, and is never below one', () => {
    expect(zoomLimit(picture, frame, output, 4)).toBeCloseTo(3);
    expect(zoomLimit(picture, frame, output, 2)).toBeCloseTo(2);
    expect(zoomLimit({ width: 100, height: 100 }, frame, { width: 256, height: 256 }, 4)).toBe(1);
});

test('the home view shows the middle of the picture at the smallest scale', () => {
    expect(home(picture)).toEqual({ zoom: 1, cx: 200, cy: 150 });
});

test('moving the picture keeps it covering the frame, whichever way it is pushed, and the picture follows the pointer', () => {
    const limit = zoomLimit(picture, frame, output, 4);

    expect(pan(home(picture), picture, frame, limit, -5000, 0).cx).toBeCloseTo(250);
    expect(pan(home(picture), picture, frame, limit, 5000, 0).cx).toBeCloseTo(150);
    expect(pan(home(picture), picture, frame, limit, 0, 5000).cy).toBeCloseTo(150);
    expect(pan(home(picture), picture, frame, 3, -30, 0).cx).toBeCloseTo(200 + 30 / (200 / 300));
});

test('zooming around a point keeps the point of the picture under it where it was, and is clamped to one and to the limit', () => {
    const view = { zoom: 1.5, cx: 210, cy: 150 };
    const cover = coverScale(picture, frame);
    const under = (v: typeof view) => [v.cx + 40 / (cover * v.zoom), v.cy - 20 / (cover * v.zoom)];
    const next = zoomAt(view, picture, frame, 3, 2.2, 40, -20);

    expect(next.zoom).toBeCloseTo(2.2);
    expect(under(next)[0]).toBeCloseTo(under(view)[0]);
    expect(under(next)[1]).toBeCloseTo(under(view)[1]);
    expect(zoomAt(home(picture), picture, frame, 3, 9, 0, 0).zoom).toBe(3);
    expect(zoomAt({ zoom: 2, cx: 200, cy: 150 }, picture, frame, 3, 0.2, 0, 0).zoom).toBe(1);
    expect(clamp({ zoom: 3, cx: -500, cy: 9000 }, picture, frame, 3)).toMatchObject({ cx: 50, cy: 250 });
});

test('the part is the visible part of the picture, in the size that was asked for, and never larger than it has pixels', () => {
    const whole = part(home(picture), picture, frame, output);
    const little = part(home({ width: 100, height: 100 }), { width: 100, height: 100 }, { width: 300, height: 100 }, { width: 300, height: 100 });

    expect([whole.sx, whole.sw, whole.width, whole.height]).toEqual([50, 300, 100, 100]);
    expect([little.width, little.height]).toEqual([100, 33]);
});

test('the size of a file is written in megabytes with one decimal, rounded up, and in kilobytes below a megabyte', () => {
    expect([1048576, 1048577, 1572864, 5 * 1048576, 327681, 1].map(sizeText)).toEqual(['1 MB', '1.1 MB', '1.5 MB', '5 MB', '321 KB', '1 KB']);
});

test('a file is accepted when its type, its group of types or its extension is in the list, and anything goes when there is no list', () => {
    const png = { name: 'Holiday.PNG', type: 'image/png' } as File;
    const text = { name: 'notes.txt', type: 'text/plain' } as File;

    expect([isAccepted(png, ''), isAccepted(png, 'image/*'), isAccepted(png, 'image/png, image/jpeg'), isAccepted(png, '.png')]).toEqual([true, true, true, true]);
    expect([isAccepted(png, 'application/pdf,.pdf'), isAccepted(text, 'image/*')]).toEqual([false, false]);
    expect(isAccepted({ name: 'x.pdf', type: '' } as File, '.PDF')).toBe(true);
});

test('the keys move the picture a twentieth of the frame, a fifth with Shift, scale it by a tenth, put it back and crop', () => {
    expect(keyAction('ArrowLeft', false, frame)).toEqual({ kind: 'move', dx: -10, dy: 0 });
    expect(keyAction('ArrowDown', true, frame)).toEqual({ kind: 'move', dx: 0, dy: 40 });
    expect(keyAction('+', false, frame)).toEqual({ kind: 'zoom', factor: 1.1 });
    expect(keyAction('=', false, frame)).toEqual({ kind: 'zoom', factor: 1.1 });
    expect(keyAction('-', false, frame)).toEqual({ kind: 'zoom', factor: 1 / 1.1 });
    expect([keyAction('0', false, frame), keyAction('Home', false, frame), keyAction('Enter', false, frame), keyAction('q', false, frame)]).toEqual([{ kind: 'home' }, { kind: 'home' }, { kind: 'crop' }, null]);
});

test('one pointer drags the picture and two pointers pinch it', () => {
    const centre = { x: 100, y: 100 };

    expect(gestureOf({ x: 0, y: 0 }, { x: 5, y: -3 }, null, centre)).toEqual({ dx: 5, dy: -3, factor: 1, anchor: { x: 0, y: 0 } });

    const pinch = gestureOf({ x: 80, y: 100 }, { x: 60, y: 100 }, { x: 120, y: 100 }, centre);

    expect(pinch.factor).toBeCloseTo(60 / 40);
    expect(pinch.dx).toBeCloseTo(-10);
    expect(pinch.anchor).toEqual({ x: -10, y: 0 });
});

test('the stage keeps the shape of the frame, stays inside its width, and puts the picture where the frame is', () => {
    const layout = stageLayout(600, { width: 300, height: 100 }, 800);

    expect(layout.frameWidth / layout.frameHeight).toBeCloseTo(3);
    expect(layout.left + layout.frameWidth + layout.left).toBeCloseTo(600);
    expect(boxes(layout).frame).toMatchObject({ left: `${layout.left}px`, top: '24px' });
    expect(placement(picture, layout, home(picture)).x + placement(picture, layout, home(picture)).width / 2).toBeCloseTo(300);
});
