import { expect, test } from 'vitest';
import * as pkg from '../index';
import { SCHEMES, isSafeUrl } from '../components/safeUrl';

test('relative addresses and the schemes of the list are allowed', () => {
    const allowed = [
        '/settings', 'settings/profile', '?page=2', '#top', '//example.com/help', '/a:b', '?a=b:c',
        'http://example.com', 'https://example.com/help', 'HtTpS://example.com', 'mailto:a@example.com', 'tel:+31201234567',
    ];

    for (const address of allowed) {
        expect(isSafeUrl(address), address).toBe(true);
    }
});

test('a scheme that can run a script is refused, however it is written', () => {
    const refused = [
        'javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', '\u0001javascript:alert(1)', 'java\tscript:alert(1)',
        'java\nscript:alert(1)', 'java\u007fscript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)', 'file:///etc/passwd', 'a:b',
    ];

    for (const address of refused) {
        expect(isSafeUrl(address), JSON.stringify(address)).toBe(false);
    }
});

test('what is not an address is refused', () => {
    for (const value of [null, undefined, '', ['/settings'], 5, {}, true]) {
        expect(isSafeUrl(value), String(value)).toBe(false);
    }
});

test('the schemes of the list are the four that a link may have', () => {
    expect(SCHEMES).toEqual(['http', 'https', 'mailto', 'tel']);
});

test('the package gives the guard to a host, and keeps the list of schemes to itself', () => {
    expect(pkg.isSafeUrl).toBe(isSafeUrl);
    expect(pkg.isSafeUrl('/settings')).toBe(true);
    expect(pkg.isSafeUrl('javascript:alert(1)')).toBe(false);
    expect('SCHEMES' in pkg).toBe(false);
});
