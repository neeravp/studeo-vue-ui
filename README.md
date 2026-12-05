# vue-ui

Vue components that implement the Studeo user interface specification (`studeo/ui-spec`): buttons, inputs, tables, dialogs, toasts and the rest, styled with Tailwind CSS from the design tokens of the specification, so that a host changes the look by setting CSS variables. It needs Vue 3.5 or later and Tailwind CSS 4, and is for applications that build with Vite and want accessible, specified components without writing them. It does not ship Vue, does not support hosts without Tailwind, and has no router, store or form framework of its own.

Principles and reasons are in [DESIGN.md](DESIGN.md). The behavioural contract is in [SPEC.md](SPEC.md). The public exports are in [API.md](API.md).

## Status

Published for the maintainer's own use and offered as-is under the MIT license. The version line is `0.x`: a minor release may break, so pin `^0.1`. Issues and pull requests may go unanswered; forks are welcome. Security reports go through the private reporting route in [SECURITY.md](SECURITY.md).

## Table of Contents

<!-- generated:contents -->
- [Status](#status)
- [Installation](#installation)
- [Usage](#usage)
- [License](#license)
<!-- /generated:contents -->

## Installation

```bash
composer require studeo/vue-ui:^0.1
```

Composer puts the package in `vendor/studeo/vue-ui`. It ships a built `dist/index.js`, an ES module that imports `vue` and never contains it, and one stylesheet, `resources/css/studeo.css`. Point your bundler at the built folder, for example with an alias in `vite.config.js` (the path is relative to the file; adjust it to where the file lives):

```js
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: { '@studeo/vue-ui': fileURLToPath(new URL('./vendor/studeo/vue-ui/dist', import.meta.url)) },
    },
});
```

Then give your Tailwind stylesheet the tokens and a place to look for the classes of the components (the paths are relative to the stylesheet; adjust them to where it lives):

```css
@import "tailwindcss";
@import "../../vendor/studeo/vue-ui/resources/css/studeo.css";
@source "../../vendor/studeo/vue-ui/dist/index.js";
```

The first import defines the `--studeo-*` variables in the `studeo` cascade layer; the `@source` line makes Tailwind write the classes that the components use, which are written in the built file. The package imports `vue` and ships none, so your build must resolve `vue` to one copy.

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { StudeoButton, StudeoField, StudeoInput } from '@studeo/vue-ui';

const email = ref('');
</script>

<template>
    <StudeoField>
        <template #label>Email</template>
        <StudeoInput v-model="email" type="email" name="email" />
    </StudeoField>
    <StudeoButton variant="primary">Save</StudeoButton>
</template>
```

Every component is a named export with the prefix `Studeo`. Its props, slots and states are the ones of the specification; a component that holds a value also takes `v-model`. The text that a component writes itself, such as the name of a dismiss button, is English by default and can be replaced; see [API.md](API.md).

## License

MIT. See [LICENSE](LICENSE).
