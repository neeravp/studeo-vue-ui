# Specification

The observable contract. Where this and the code disagree, the code is right and this document is wrong.

## 1. Behaviour

vue-ui is a set of Vue components that implement the components of the Studeo user interface specification (`studeo/ui-spec`). Every component of the specification is a named export with the same name and the prefix `Studeo` (`button` is `StudeoButton`, `data-table` is `StudeoDataTable`); the list of the components, with what each is for, is in the specification. A host imports the components it uses; nothing is registered globally.

Each component takes the props and slots of the specification. The other attributes of an author go to the element that carries the behaviour (the native control of an input, a checkbox, a switch, a select or a code input; the root of the others), and the `class` of an author is added to the root. A component writes `data-studeo-*` attributes for its parts and its states (`data-studeo-loading`, `data-studeo-disabled`, `data-studeo-invalid` and the like), which the scenarios of the specification and a host can read. A component with an optional slot (the title of an alert or a toast, the footer of a dialog or a card, the hint and the error of a field and the like) writes nothing for that slot while it shows nothing: an empty text, white space and a comment are nothing.

A prop that is an enum and gets a value that the specification does not declare renders, and the value matches no class; an unknown icon name is an error (see Errors).

### Styling

Every colour, radius and font family in a component is read from a variable `--studeo-<token>`; lengths, type sizes, weights, leading and shadows are Tailwind utility classes, and a size that a prop stands for is the measure that the specification gives it. The variables are defined by the stylesheet of the package, `resources/css/studeo.css`, in the cascade layer `studeo`. A host sets seven colours: the page (`--studeo-color-background`), the text (`--studeo-color-text`) and the five roles (`--studeo-color-accent`, `--studeo-color-danger`, `--studeo-color-success`, `--studeo-color-warning` and `--studeo-color-info`). They are defined on the root element and again under the class `dark` on the root element. Every other colour (the surface, the field, the borders, the muted text, the focus ring and, for each role, the colour of text on it, its pale background and its colour for text on the page) is derived from the seven by the rules of the specification, written in the stylesheet with `color-mix()`, relative colours and `contrast-color()`, on the root element and on every element that carries the attribute `data-studeo-scope`; an element with that attribute computes the derived colours again from the colours that are set on it, so a region of a page is themed by setting colours on it. The numbers that the rules read are fixed (`--studeo-derive-*`); a host does not set them. The rules need a browser of the last two years or so: the current version of each engine and the two before it. A rule of the host that is not in a layer wins over the package without any rule about specificity, and a host may set a derived variable itself: its value wins over the rule and the colours that read it follow it. The foreground of a role is black or white as the browser chooses with `contrast-color()`; very near the middle (a role colour whose relative luminance is close to 0.18) an engine may choose the other, and the page of the contrast of the gallery then shows the pair that falls short. The gallery has a page of the contrast, `contrast.html`, that shows the ratio of every pair of colours of the specification for the colours in force. The classes of the components are Tailwind utilities, and those for a colour, a radius or a font family read the variables directly; they are written in `dist/index.js`, so the stylesheet of the host names that file with `@source` (see [README.md](README.md)).

### Script

No component needs a script of the host or a script that the package ships next to its module. What the specification asks a script for is done by the components in Vue: the dialog opens itself as a modal, a toast hides itself after its time, the toast region makes the toasts that the page asks for, an alert that is dismissible hides itself, the reveal button of a password swaps the type of its control, a data table sends the page size when it is chosen, and the state of a checkbox, a switch or a select follows the user.

### Value components and `v-model`

Every component that holds a value takes `v-model`, which the specification does not describe because it is an idiom of Vue.

- The input and the code input: `modelValue` and the event `update:modelValue`. The bound value is shown on the control and wins over a `value` attribute of the author. What the user types is reported at once, except while an input method is composing text; the end of the composition reports it. The listeners of the author and the listener of the model both run.
- The checkbox and the switch: `modelValue` (a boolean) beside the prop `checked` of the specification, and the events `update:modelValue` and `update:checked`. The state starts from `modelValue` when it is given and from `checked` otherwise, and follows a later change of either; a `modelValue` that becomes `undefined` leaves the state as it is. A change by the user is reported with both events. The checkbox also reports `update:indeterminate` with `false` when the user changes it, and its mixed state is set on the native control.
- The select: `modelValue` beside the prop `value`, and the events `update:modelValue` and `update:value`, on the same rules.

### Words

The text that a component writes itself (the name of a dismiss button, the note of an external link and the like) is English by default and is written in the browser, with no translation library. A host provides other words for the whole application with `messagesKey`; a key that is left out keeps its English text. The keys and their English text are in [API.md](API.md). The English text is written from the messages of the specification (`npm run messages`), never typed.

### Field

The field renders its slots in this order: the label, the control (the default slot), the hint and the error, each only while its slot shows something. It ties the first form control in the default slot (the first `input` that is not hidden, `select` or `textarea`, or a component of the package that is a control) to them: the control gets an identifier when it has none, `aria-describedby` with the names of the hint and the error that show (after the names it already has, and none twice) and `aria-invalid` while the error shows; the label is written with `for` set to the identifier, and the hint and the error with the identifiers `<id>-hint` and `<id>-error`. A control that is not the first is not wired, and neither is a control inside a component of the host's own, which the field cannot see. A slot without a control gets the label without a target and the hint and the error without identifiers. The field is invalid while its error shows (`data-studeo-invalid`).

### Select

The select is the native `select` element, drawn alike on every platform (no arrow of the platform, the height and the border of an input, a chevron at the end); the open list of options is the platform's. The prop `options` is required and is a list whose items are a text or a whole number, which is its own label and its value, or an option with a `value` and a `label`; the prop `value` (or `v-model`) chooses the option with that value; the prop `placeholder` adds a first option that shows while no value is given and that cannot be chosen again. Texts are written as text, never as markup. The compact form (`label`, `hint`, `error`), the states and the attributes of the author are those of the input. Option groups and several choices are not offered.

### Link

A link with no address, or with an address that is not used (see `isSafeUrl` in [API.md](API.md)), is a disabled link: an `a` without `href` that carries `aria-disabled="true"` and the state `data-studeo-disabled`, is drawn in the muted colour and does not take the pointer. The variant `button` draws a link like a button of the default variant. A link that is `current` carries `aria-current="page"`; a link that is `external` opens in a new tab (`target="_blank"`, `rel="noopener noreferrer"`) and carries a note for assistive technology, the message `link.external`, that is hidden from the eye.

### Heading

The heading is an element from `h1` to `h6` chosen by its level; its size is set apart from its level. The level is a number or a text of a number (a fraction is cut off); any other value is level two, and a value is never written into the tag.

### Table

The table is the native `table`. It writes, in this order and only while their slots show something, the caption, the head (the columns in one row) and either the body (the rows) or, when there are no rows and a message, a single cell that holds the message. A column that can be sorted is a link to the address that sorts by it, only when the address is allowed by `isSafeUrl`; its state `sorted` is `ascending` or `descending` and writes `aria-sort`. A table that is loading is busy (`aria-busy`, the state `data-studeo-loading`).

### Alert

The alert is a `status` element with an icon, an optional title, the message and, only while it is dismissible, a dismiss button named by the message `alert.dismiss`. The button hides the alert and reports it with the event `dismiss`; a dismissed alert comes back only when the component is created again. An unknown variant is an information alert.

### Dialog

The dialog is the native `dialog` element, and the component opens it itself as a modal: with `showModal()` when it is mounted with `open` set and whenever the prop `open` turns true, and with `close()` when it turns false. It never writes the attribute `open`. While it is open the browser makes it modal: the rest of the page cannot be used, the Tab key stays inside it, the Escape key closes it and the close button, a submit button in a `form` with the method `dialog`, closes it. The component keeps `aria-modal="true"` and the state `data-studeo-open` while it is open, and takes them away when it closes. Whenever the browser closes it, the component emits `update:open` with `false` (so `v-model:open` works) and `close`; the browser sends its own close event one task after the dialog closed. A dialog that is not in the document cannot be shown as a modal, so it stays closed. The page behind a dialog is not locked against scrolling. The three widths are the three container tokens of the specification: `sm` is the narrow container, `md` the medium and `lg` the wide one; an unknown size is the medium one.

### Toasts

A toast of success or information hides itself after its duration in seconds (5 by default; 0 keeps it until it is dismissed); a toast of warning or danger never hides itself, whatever its duration. The timer stops while the pointer is over the toast or the focus is inside it, and goes on with the time that was left. A toast that hides itself, or is dismissed, is not drawn any more and emits `dismiss` once. The duration is read when the toast is mounted.

The toast region holds the toasts that stand in its slot and the toasts that the page raises: a host dispatches the event `studeo:toast` on the window, with a `detail` that holds `variant` (`info`, `success`, `warning` or `danger`; information when it is missing or not known), `title`, `message` and `duration` (in seconds, as the prop; five when it is missing or is not a number of seconds at or above zero). The title and the message are written as text, never as markup. The region shows at most `max` toasts at once (3 by default, never fewer than one), counting the toasts of its slot, and keeps the others in a queue, in the order in which they were raised, until a toast leaves, whether it hid itself, was dismissed or was removed by its host. The region stands at the bottom end of the window, above the page, and does not stop the page from being used around its toasts. Every region that is mounted answers the event.

```js
window.dispatchEvent(new CustomEvent('studeo:toast', { detail: { variant: 'success', title: 'Saved', message: 'Your changes were saved.' } }));
```

### Data table

The data table holds a toolbar, the table of its slot, and a footer with the pagination. It does the work through the platform and asks the server for pages: the search is a form with the method `get`, the sort and the pages are links.

- The search form holds the search field (a search input named Search; the prop `search` fills it) and a hidden field `sort` with the prop `sort` while the list has one; it has no field for a page, so a search asks for the first page. The filters and the actions of the slots stand beside it.
- The footer is the pagination component, given the page, the sizes, the total and the four addresses of the table, and the id of the search form, so that pressing Enter in the search field sends the page size too.
- A list with no rows shows the message of the slot `empty` (No results. when there is none) in the place of the table.
- A list that is loading is busy (`aria-busy`, the state `data-studeo-loading`) and shows the busy cursor.

### Pagination

The pagination is one `nav` named Pages that holds the summary, the choice of the page size and the four paging controls.

- The summary says how many rows there are and which page is shown (`60 results, page 1 of 3`, `1 result, page 1 of 1`) and is announced politely.
- The page size is a select (small) named `per_page` and named Rows per page. The sizes are those of the prop `per-page-options` (a list of whole numbers; 10, 25, 50 and 100 when it is left out), and the size of the list when it is none of them; an empty list leaves the choice out. The choice belongs to the form named by the prop `form`; without it the pagination writes a form of its own, by the method `get`, that holds the fields of the slot `hidden`, so that a change of the page size keeps the search and the sort that are in force. The form is sent as soon as a size is chosen.
- The four paging controls are links of the variant `button` while their address is given and is allowed by `isSafeUrl`, and are disabled links otherwise; the visible words are First, Previous, Next and Last and the accessible names First page, Previous page, Next page and Last page.

### Textarea, avatar and badge

- The textarea is a native `textarea` with the label, hint and error of the compact form, the props `rows`, `maxlength`, `grow` (the control grows with its text, by `field-sizing`, up to `max-rows` lines and then scrolls) and `counter`. The counter counts the characters the way the control does, says the limit while there is no text, and follows the text.
- The avatar is an image named by the name of the person, or hidden from assistive technology when it is decorative. The initials come from the first and the last word of the name and stand under the picture, so that they are what is left when there is no picture, the address is refused or the picture does not load.
- The badge is a small inline label of six variants that read the field and muted text colours (neutral) or the subtle and text colours of a role; a dot or an icon may stand before its words.

### Blur of the dialog

The prop `blur` of the dialog (`none`, `sm`, `md`) blurs the page behind it through the backdrop, by the utilities `backdrop-blur-sm` and `backdrop-blur-md`, which have the measures of the specification. It is off unless asked for.

### Menu

- `StudeoMenu` is a button that opens a popover list (the platform opens it, closes it with Escape or a click outside and gives the focus back). The list hangs from the button by CSS anchor positioning: every menu uses the one anchor name `--menu` and scopes it to its own root, so any number of menus on a page each hang from their own button; the list ends where the button ends, flips above it when there is no room below, and is 16rem wide. The prop `sheet="phone"` makes it, below the medium width, a sheet as wide as the window that goes down to the bottom of the window and hangs from the bottom of the button; the gap under the button, a blur of the page behind it and the like are classes of the author (`panel-class`, for example `max-md:mt-3 max-md:backdrop:backdrop-blur-md`), not props. The button takes `trigger-class`, the root takes `class`.
- `StudeoMenuItem` is a link of a safe address, or a button; `current` marks the place; a disabled item is a disabled button. `StudeoMenuSeparator` is a line. The roles are `menu`, `menuitem` and `separator`. The component opens the list with the click or the down arrow and puts the focus on its first item that is not disabled, moves it with the arrow keys (wrapping at the ends), Home and End, closes the list with Tab and keeps `aria-expanded` of the button true.

### File input and image crop

- `StudeoFileInput` is a real `<input type="file">` inside the label that is its place to click. The name, `accept` and `multiple` go to the input, and the other attributes of the author go to it too. `v-model` is the file (or `null`) of a control for one file and the list of a control for several; the host may also set the model to clear the control. The component listens for the choice on its root in the capture phase, checks each file (its kind against `accept`, its size against `max-size`, the number against `max-files`), keeps the files that pass in the input, lists the others with their reason, and sends its own `change` event: a host listening on the input hears the files that passed, once, and never the ones that were refused, and nothing when a choice adds nothing. A drag of files over the place gives the root the state `data-studeo-dragging`; a drop is taken as a choice (the component takes the drop; the native drop on an input is not relied on). The progress bar follows the prop `progress`, which the host sets. The rules of the checks are two small modules with no Vue in them (`fileChoice`, `fileRules`).
- `StudeoImageCrop` draws the chosen picture on a canvas (a blob address in an image would be refused by a strict policy) under a frame of the shape `output-width` to `output-height`, with the part outside the frame dimmed by four boxes whose places are set by the style binding of Vue (the engine writes them through the CSSOM, so a policy that refuses a style attribute allows them). The arithmetic is a module of its own with no browser in it (`cropGeometry`, the same file as in the sister package): the smallest scale covers the frame, the zoom stops at the limit of the author and where the part inside the frame would have fewer pixels than the file, the picture is clamped to cover the frame, and the file is never larger than the part has pixels. The picture is read once by `createImageBitmap`, which turns it upright. The stage is shown at once when a picture is chosen, and a crop asked before the picture is read waits for it. The root says that it is working: `aria-busy` is `true` while the picture is read and while the file is made, and `false` when the control is idle (from the first render), so assistive technology is told and a step of a scenario ends only when the control is idle. Vue writes the page at the next tick and the file is made in one step, so the control sets the word, waits for the tick that writes it, makes the file, and clears the word; a picture that is refused, or a return to the chooser while a picture is read, leaves the control idle, and a newer picture keeps it busy until that one is read. The file is made in one step (a data address of the canvas, a jpeg put on white or a png), put in the file input that carries the name, announced by a `change` event and by `update:modelValue`; nothing else is ever put in it. The wheel over the stage scales the picture around the pointer, a drag moves it, two pointers pinch it, and the keys are those of the specification, acting only while the stage itself has the focus. The lower part (the zoom and the buttons) is `components/crop/CropControls.vue`, which is not a component of the specification and is not exported.

### Avatar upload

- `StudeoAvatarUpload` composes `StudeoAvatar` (size `xl`) for the current picture, `StudeoImageCrop` and, with `removable`, a ghost button that takes the picture away. The size, the kinds of file, the limit, the error, the progress and `disabled` go to the crop; the file that the crop makes is the `v-model` of the component. The attributes of the author go to the file input that holds the result, which also carries the part `data-studeo-avatar-upload-control`; the classes of the author go to the root, `current-class` and `crop-class` to the current picture and the crop.
- The remove button changes nothing by itself. It emits `remove` and sends the event `studeo-avatar-upload-remove` from the button, which bubbles, as the other frontend does.
- `progress` is how far the sending has come, set by the host: the crop shows it as a bar with the role progressbar and is loading while it is below one hundred, and the avatar upload is loading with it. While it is under way the buttons of the crop and the remove button are off.

### Icons

The icons of the specification are drawn from the Heroicons set (MIT), recorded in the package together with its licence.

## 2. Errors

| Condition | Result |
| --- | --- |
| An icon name that is not an icon of the specification | An `Error` is thrown while the component is drawn: `The icon [<name>] is not an icon of the specification.` |
| A link whose address uses a scheme other than http, https, mailto or tel (for example `javascript:`, `data:`, `vbscript:`); a relative address is allowed | The link renders as a disabled link (an `a` without `href`, `aria-disabled="true"`, the state `data-studeo-disabled`); it is not refused with an error. |
| A value of an enum prop that the specification does not declare | Nothing is thrown; the value matches no class. An unknown variant of an alert or a toast is information, an unknown size of a dialog is the medium one, an unknown level of a heading is two. |
| A select without its required prop `options` | Vue reports an error from the render function of the select. |
| A dialog with `open` set that is not in the document | Nothing is thrown; the dialog stays closed. |

## 3. Configuration

The package has no configuration file and no setting. A host changes the look with the `--studeo-*` variables and the words with `messagesKey`.
