import zlib from 'node:zlib';

/**
 * The sample files that the scenarios give to a control. The specification says what each one holds; this module makes them, so that no
 * binary file is kept. A png is written by hand (an image header, one data chunk, an end chunk); the jpeg is drawn and encoded by the
 * page, and the mark of the camera is added to it here.
 */
const RED = [255, 0, 0, 255];
const GREEN = [0, 255, 0, 255];
const BLUE = [0, 0, 255, 255];
const YELLOW = [255, 255, 0, 255];
const CLEAR = [0, 0, 0, 0];

const CRC = (() => {
    const table = new Uint32Array(256);

    for (let n = 0; n < 256; n++) {
        let c = n;

        for (let k = 0; k < 8; k++) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }

        table[n] = c >>> 0;
    }

    return table;
})();

function crc32(bytes) {
    let c = 0xffffffff;

    for (const byte of bytes) {
        c = CRC[(c ^ byte) & 0xff] ^ (c >>> 8);
    }

    return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const length = Buffer.alloc(4);
    const check = Buffer.alloc(4);

    length.writeUInt32BE(data.length);
    check.writeUInt32BE(crc32(body));

    return Buffer.concat([length, body, check]);
}

/** A png of the given size whose colour at each pixel is given by `colour(x, y)` as [r, g, b, a]. */
function png(width, height, colour) {
    const rows = Buffer.alloc((width * 4 + 1) * height);

    for (let y = 0; y < height; y++) {
        const start = y * (width * 4 + 1);

        for (let x = 0; x < width; x++) {
            Buffer.from(colour(x, y)).copy(rows, start + 1 + x * 4);
        }
    }

    const header = Buffer.alloc(13);

    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header.set([8, 6, 0, 0, 0], 8);

    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}

/**
 * Four quadrants of a size that has tens of megapixels. A palette png keeps a byte for a pixel, so the rows are 48 megabytes and not 192, and
 * the file stays small because every row of a half is the same, while the browser still has to decode every pixel.
 */
function palette(width, height) {
    const stride = width + 1;
    const rows = Buffer.alloc(stride * height);
    const top = Buffer.alloc(stride);
    const bottom = Buffer.alloc(stride);
    const header = Buffer.alloc(13);

    top.fill(1, 1 + width / 2);
    bottom.fill(2, 1, 1 + width / 2);
    bottom.fill(3, 1 + width / 2);

    for (let y = 0; y < height; y++) {
        (y < height / 2 ? top : bottom).copy(rows, y * stride);
    }

    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header.set([8, 3, 0, 0, 0], 8);

    const colours = Buffer.from([255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 0]);

    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        chunk('IHDR', header),
        chunk('PLTE', colours),
        chunk('IDAT', zlib.deflateSync(rows, { level: 1 })),
        chunk('IEND', Buffer.alloc(0)),
    ]);
}

/** Four quadrants: red at the top left, green at the top right, blue at the bottom left, yellow at the bottom right. */
const quadrants = (width, height) => png(width, height, (x, y) => (y < height / 2 ? (x < width / 2 ? RED : GREEN) : x < width / 2 ? BLUE : YELLOW));

/** The jpeg stored on its side: 200 by 100 pixels, red in the left half and blue in the right half, drawn and encoded by the page. */
async function sideways(page) {
    const base64 = await page.evaluate(async () => {
        const canvas = document.createElement('canvas');

        canvas.width = 200;
        canvas.height = 100;

        const context = canvas.getContext('2d');

        context.fillStyle = '#ff0000';
        context.fillRect(0, 0, 100, 100);
        context.fillStyle = '#0000ff';
        context.fillRect(100, 0, 100, 100);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95));
        const bytes = new Uint8Array(await blob.arrayBuffer());

        return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
    });
    const jpeg = Buffer.from(base64, 'base64');
    const tiff = Buffer.concat([Buffer.from('MM', 'ascii'), Buffer.from([0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0])]);
    const body = Buffer.concat([Buffer.from('Exif\0\0', 'ascii'), tiff]);
    const segment = Buffer.alloc(4);

    segment.set([0xff, 0xe1]);
    segment.writeUInt16BE(body.length + 2, 2);

    return Buffer.concat([jpeg.subarray(0, 2), segment, body, jpeg.subarray(2)]);
}

/** The payload of a sample for the file input of a page: its name, its type and its bytes. */
export async function sample(page, name) {
    switch (name) {
        case 'quadrants-landscape.png':
            return { name, mimeType: 'image/png', buffer: quadrants(400, 300) };
        case 'quadrants-portrait.png':
            return { name, mimeType: 'image/png', buffer: quadrants(300, 400) };
        case 'small.png':
            return { name, mimeType: 'image/png', buffer: quadrants(100, 100) };
        case 'large.png':
            return { name, mimeType: 'image/png', buffer: palette(8000, 6000) };
        case 'rotated.jpg':
            return { name, mimeType: 'image/jpeg', buffer: await sideways(page) };
        case 'transparent.png':
            return { name, mimeType: 'image/png', buffer: png(300, 300, () => CLEAR) };
        case 'heavy.png':
            return { name, mimeType: 'image/png', buffer: Buffer.concat([quadrants(100, 100), Buffer.alloc(2097152 - quadrants(100, 100).length)]) };
        case 'notes.txt':
            return { name, mimeType: 'text/plain', buffer: Buffer.from('Notes') };
        default:
            throw new Error(`unknown sample "${name}"`);
    }
}

/**
 * A grey png of any size that is not in the closed list of the specification: for the tests of an implementation that need an image with
 * a great many pixels. One bit a pixel keeps the file small while the browser still has to decode every pixel.
 */
export function grey(width, height) {
    const stride = Math.ceil(width / 8) + 1;
    const rows = Buffer.alloc(stride * height);
    const header = Buffer.alloc(13);

    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header.set([1, 0, 0, 0, 0], 8);

    return { name: 'grey.png', mimeType: 'image/png', buffer: Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]) };
}
