# API

What a user of vue-ui can call or extend. Behaviour is specified in [SPEC.md](SPEC.md).

## Table of Contents

<!-- generated:contents -->
- [1. Public exports](#1-public-exports)
- [2. Extension points](#2-extension-points)
<!-- /generated:contents -->

## 1. Public exports

Everything comes from the one module, `dist/index.js`, which a host imports as `@studeo/vue-ui` (see [README.md](README.md)). The package has no class to call and no plugin to install; components are imported by name and used where they are needed.

| Export | Purpose |
| --- | --- |
| `StudeoAlert`, `StudeoAvatar`, `StudeoAvatarUpload`, `StudeoBadge`, `StudeoButton`, `StudeoCard`, `StudeoCheckbox`, `StudeoCodeInput`, `StudeoDataTable`, `StudeoDialog`, `StudeoError`, `StudeoField`, `StudeoFileInput`, `StudeoHeading`, `StudeoIcon`, `StudeoImageCrop`, `StudeoInput`, `StudeoLabel`, `StudeoLink`, `StudeoMenu`, `StudeoMenuItem`, `StudeoMenuSeparator`, `StudeoPagination`, `StudeoSelect`, `StudeoSpinner`, `StudeoSwitch`, `StudeoTable`, `StudeoTableCell`, `StudeoTableColumn`, `StudeoTableRow`, `StudeoText`, `StudeoTextarea`, `StudeoToast`, `StudeoToastRegion` | The components. Each has the props, slots and states of the component of the same name in the specification (`StudeoDataTable` is `data-table`, `StudeoToastRegion` is `toast-region`), and a declaration file for its types. |
| `isSafeUrl(address: unknown): boolean` | Decides whether an address may be the target of a link. |
| `messagesKey` | The key with which a host provides its own words for the text that a component writes itself. |
| `MessageKey` | The type of the keys of those words. |

- `isSafeUrl(address)` answers whether an address may be the target of a link. A relative address is allowed, and so is an address whose scheme is `http`, `https`, `mailto` or `tel`, in any case; every other scheme (`javascript:`, `data:`, `vbscript:`) is refused, and so is anything that is not a filled text. Spaces, tabs, line breaks and control characters in front of the address and inside its scheme are ignored, as browsers ignore them. A template that writes an address it did not write itself uses it; the link, the column of a table and the paging controls of a data table use it already.

```ts
import { isSafeUrl } from '@studeo/vue-ui';

isSafeUrl('/settings');            // true
isSafeUrl('mailto:a@b.example');   // true
isSafeUrl('javascript:alert(1)');  // false
```

## 2. Extension points

The package has no extension point in code. A host extends the components in four ways.

- **Classes.** The `class` of an author is added to the root of a component. A component that has a native control (the input, the checkbox, the switch, the select and the code input) sends its other attributes to that control, and the prop `control-class` adds classes to the control.
- **Variables.** Every colour, radius and font family is read from a `--studeo-*` variable; a host sets seven colours (the page, the text and the five roles) and the other colours are derived from them; a host may set any variable, and sets the attribute `data-studeo-scope` on a container to theme a region. See the section Styling of [SPEC.md](SPEC.md).
- **`v-model`.** Every component that holds a value takes `v-model`; see [SPEC.md](SPEC.md).
- **Words.** The text that a component writes itself is English. A host provides other words once, for the whole application, with `messagesKey`; a key that is left out keeps its English text, and the host connects whatever translation library it uses:

```ts
import { createApp } from 'vue';
import { messagesKey } from '@studeo/vue-ui';

createApp(App)
    .provide(messagesKey, { 'alert.dismiss': 'Sluiten', 'dialog.close': 'Sluiten' })
    .mount('#app');
```

| Key | English |
| --- | --- |
| `alert.dismiss` | Dismiss |
| `dialog.close` | Close |
| `toast.dismiss` | Dismiss |
| `toast.notifications` | Notifications |
| `input.show-password` | Show password |
| `link.external` | Opens in a new tab |
| `data-table.search` | Search |
| `data-table.empty` | No results. |
| `pagination.per-page` | Rows per page |
| `pagination.pagination` | Pages |
| `pagination.summary-one` | :total result, page :page of :last |
| `pagination.summary` | :total results, page :page of :last |
| `pagination.first`, `.previous`, `.next`, `.last` | First page, Previous page, Next page, Last page |
| `pagination.first-short`, `.previous-short`, `.next-short`, `.last-short` | First, Previous, Next, Last |
| `textarea.counter` | :count of :max |
| `textarea.limit` | At most :max characters |
| `file-input.drop` | Drag files here or click to choose |
| `file-input.drop-single` | Drag a file here or click to choose |
| `file-input.remove` | Remove :name |
| `file-input.too-large` | :name is larger than :size |
| `file-input.wrong-type` | :name is not a kind of file that can be used |
| `file-input.too-many-one` | Only :max file can be added |
| `file-input.too-many` | Only :max files can be added |
| `file-input.progress` | Uploading |
| `image-crop.choose` | Drag a picture here or click to choose |
| `image-crop.stage` | Crop area |
| `image-crop.keys` | Arrow keys move the picture. Plus and minus scale it. Zero puts it back. Enter keeps the part inside the frame. |
| `image-crop.zoom`, `.zoom-in`, `.zoom-out` | Zoom, Zoom in, Zoom out |
| `image-crop.submit` | Crop |
| `image-crop.change` | Choose another picture |
| `image-crop.done` | Picture cropped |
| `image-crop.unreadable` | This file cannot be read as a picture |
| `image-crop.progress` | Uploading |
| `avatar-upload.remove` | Remove the picture |

In the two summaries `:total`, `:page` and `:last` stand for the numbers; in the counter `:count` and `:max` stand for the characters used and the limit. Give a plain object, and provide it before the application is mounted.
