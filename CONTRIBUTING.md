# Contributing

vue-ui is published for its maintainer's own use. Issues and pull requests may go unanswered, and changes are unlikely to be merged unless they fit the principles in [DESIGN.md](DESIGN.md) and the contract in [SPEC.md](SPEC.md). A change of a component's props, slots, states or tokens is a change of the specification (`studeo/ui-spec`), not of this package.

Forks are welcome.

A report that can be acted on says which component, the template you wrote, what you expected and what you got, and the browser. To run the checks: `composer install` and `npm install`, then `npx playwright install chromium firefox webkit`, then `npm test` (the unit tests), `npm run test:browser` (the browser scenarios, in each of the three engines), `npm run lint`, `npm run check` (the structural rules) and `npm run typecheck`. The tests read the specification, so `composer install` must have put `studeo/ui-spec` in `vendor/`. `dist/` is built by `npm run build` and never edited by hand: a test builds it again and compares.
