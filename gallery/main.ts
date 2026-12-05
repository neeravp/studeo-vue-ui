/// <reference types="vite/client" />
import { createApp, type Component } from 'vue';
import specification from '../vendor/studeo/ui-spec/components.json';
import { indexFixtures, renderFixture, specificationName, type ComponentData } from './fixture';

// The registry is the folder of the components: a component is implemented when its file exists.
const modules = import.meta.glob<{ default: Component }>('../components/*.vue', { eager: true });
const registry: Record<string, Component> = Object.fromEntries(Object.entries(modules).map(([file, module]) => [specificationName(file), module.default]));

const fixtures = indexFixtures(specification.components as unknown as ComponentData[], Object.keys(registry));
const name = new URLSearchParams(location.search).get('fixture') ?? '';
const root = document.getElementById('app')!;

// A fixture that cannot be shown says why, as an alert, instead of a half-rendered page.
function showError(error: unknown): void {
    const message = document.createElement('p');

    message.setAttribute('role', 'alert');
    message.setAttribute('data-gallery-error', '');
    message.textContent = `no fixture "${name}": ${(error as Error).message}`;
    root.replaceChildren(message);
}

const app = createApp({ render: () => renderFixture(name, fixtures, registry) });

app.config.errorHandler = showError;
app.mount(root);
