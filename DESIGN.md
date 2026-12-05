# Design

Why vue-ui is shaped as it is. The contract is in [SPEC.md](SPEC.md).

## The problem

A user interface that is written twice, once per frontend technology, drifts: the button of one frontend behaves a little differently from the button of the other, and nobody can say which one is right. A component library that every host restyles by overriding its classes is fragile in the other direction: the host's rules and the library's rules fight over specificity, and an upgrade changes the outcome.

## Principles

### 1. The specification is the contract, the package is an implementation

Components, props, slots, states, design tokens and browser scenarios come from `studeo/ui-spec`. This package renders them with Vue; it does not decide them, and it never renames, removes or retypes any of them. A component is finished when its markup and its classes satisfy the data of the specification, and the tests are driven by that data.
*Why:* another frontend package implements the same specification and is held to the same tests, so the two cannot drift apart without a test failing.

### 2. A host themes by setting variables

Every colour, radius and font family in a component reads a `--studeo-*` variable of the design tokens. No component carries a literal value from those families. A host changes the look by setting a variable, on the root element or on a container that carries the attribute `data-studeo-scope`; it sets seven colours and the others are derived from them by the rules of the specification. Lengths, type sizes, weights, leading and shadows are Tailwind utility classes written in the components, and a size that a prop stands for is the measure that the specification gives it.
*Why:* a variable can be changed from outside without knowing the markup. A literal needs an override, and an override depends on specificity.

### 3. The stylesheet of the package loses every fight

The variables are defined in the `studeo` cascade layer. A rule of the host that is not in a layer wins over the package without any rule about specificity.
*Why:* the host is the owner of its page, and an upgrade of the package must never change what a host rule wins.

### 4. Components are native elements first

A button is a `button`, a checkbox is an `input`, a select is a `select`, a table is a `table`, a dialog is a `dialog`. The accessible role, the keyboard behaviour, the focus handling and the form submission come from the browser. A drawn control (the checkbox, the switch) is drawn on the state of a native control, so that the browser's behaviour is the behaviour.
*Why:* the browser's behaviour is tested by millions of users every day; a copy of it is tested by us.

### 5. The behaviour is in the component, and Vue is the host's

A component keeps its behaviour in Vue (its state, its events, its timers) and in the native element, so that nothing besides the one module has to be loaded. The package never ships Vue: `vue` is external in the built file, and the host decides which copy of Vue its build uses.
*Why:* a host decides which version of Vue it runs; the package must fit into that choice, and two copies of Vue in one page would not share state.

### 6. A loading control does not change by a route the author forgot

A loading button is a plain button that ignores the pointer, so it does not submit a form while it loads. A loading switch cancels every click on its root, the Space key included, so it cannot be changed by the keyboard or the mouse while it loads.
*Why:* a loading control that can be activated twice is a double submission, and the limits of each component must be stated, not hoped for.

### 7. What the package says, a test proves

The stylesheet is generated from the tokens and a test generates it again and compares. The built file is what the build makes and a test builds it again. The icons are copied from their source and a test copies them again. The class rules are checked against the compiled stylesheet. The behaviour in the specification's scenarios is run in a real browser, in each of three engines, and the behaviour that the scenarios cannot express (a timer, an event, a modal) is tested by the package itself.
*Why:* a recorded file that is typed by hand drifts; a recorded file that a test regenerates cannot.

## Choices and the reasons

- **A Composer package with a built `dist/`.** The package is installed by Composer, with the built module committed, so that a host needs no build step of ours and one copy of the package sits in `vendor/`. A test builds the module again and compares. Rejected: publishing to a registry of JavaScript packages; the packages that build on vue-ui require it by Composer constraint, so that one copy sits in `vendor/`.
- **Named exports with the prefix `Studeo`, no global registration.** A host imports what it uses, so that its bundler can drop what it does not, and the names match the specification. A plugin that registers everything may come later as an extra.
- **Tailwind CSS 4 only.** The classes in the components are Tailwind utilities that read the variables directly, for example `bg-(color:--studeo-color-accent)`. Rejected: a generated Tailwind theme that the components depend on, because then a host's own theme would change the components. Rejected: supporting hosts without Tailwind, because the package would then have to ship every class it could need, which defeats the point of utilities.
- **Classes are judged by what they compile to.** The rule that no component carries a literal value is checked on the compiled stylesheet, not by reading the source: Tailwind decides what a class means.
- **`v-model` on every value component.** It is how a Vue component is used, so the input, the code input, the checkbox, the switch and the select take it, beside the props of the specification, whose events stay. It is an idiom of Vue that the specification does not describe.
- **Words come from the host, with no translation library.** The text that a component writes itself is in English and is replaced by providing one object for the whole application. Rejected: a translation library of our own, because every host already has one and connects it in a line.
- **A slot is judged by what it renders.** Whether a slot shows anything (an empty text and a comment are nothing) cannot be known without rendering it, so the components that write something around an optional slot are render functions and ask what the slot renders.
- **The dialog opens itself, the toasts run themselves.** The dialog calls `showModal()` on the native element and the toast keeps its own timer, so that a host raises a toast with an event on the window and opens a dialog with a prop, and no script has to be loaded.
- **The icons are copied, not drawn.** The icons are copied from Heroicons (MIT) by a script together with its licence, and a test copies them again.
- **A prop that the contract does not declare gets no classes.** A component does not validate its enum props; it renders, and an unknown value matches nothing. Rejected: throwing, because a typo in a template of the host should not take the page down. An unknown icon name is the exception: it names a drawing that does not exist and is a developer error.
- **The gallery is for development.** One page mounts a fixture of the specification, named in the address; the tests and the browser scenarios use it. A second page shows the contrast of the colours in force, because only the browser can compute what the rules of the colours give. It is not part of the package that a host installs.

## Not goals

- Hosts without Tailwind CSS.
- Shipping or bundling Vue.
- A router, a store, a form or validation framework: the components draw and behave; validation and state belong to the application.
- A translation library.
- Themes beyond the variables. A look that needs more than a variable is a change of the specification.
