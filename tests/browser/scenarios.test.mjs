import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from '@playwright/test';
import { ACTIONS, actionsUsedBy } from './support/scenario-runner.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const file = path.join(root, 'vendor/studeo/ui-spec/scenarios.json');
const { scenarios } = JSON.parse(fs.readFileSync(file, 'utf8'));

test('the runner can perform every action of the scenarios, and the scenarios use every action of the runner', () => {
    assert.deepEqual([...actionsUsedBy(scenarios)].sort(), [...ACTIONS].sort());
});

test('every target of the scenarios is a role with a name, or a data-studeo attribute', () => {
    for (const scenario of scenarios) {
        for (const step of scenario.steps) {
            if (step.target === undefined) {
                continue;
            }

            const keys = Object.keys(step.target).sort().join(',');
            assert.ok(['attribute', 'name,role'].includes(keys), `${scenario.id}: target has the keys ${keys}`);
        }
    }
});

test('every fixture is named <component>.<case> and starts with the component of its scenario', () => {
    for (const scenario of scenarios) {
        assert.match(scenario.fixture, /^[a-z0-9-]+\.[a-z0-9.-]+$/, scenario.id);
        assert.ok(scenario.fixture.startsWith(`${scenario.component}.`), scenario.id);
    }
});

test('the runner refuses a scenario that uses an action it does not have', () => {
    const scenario = { id: 'made-up', steps: [{ action: 'hover', target: { attribute: 'data-studeo-x' } }] };

    assert.throws(() => actionsUsedBy([scenario]), /made-up uses the unknown action "hover"/);
});
