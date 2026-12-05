import { Comment, Fragment, Text, cloneVNode, computed, createBlock, createCommentVNode, createElementBlock, createElementVNode, createTextVNode, createVNode, defineComponent, h, inject, isRef, isVNode, mergeProps, nextTick, normalizeClass, normalizeStyle, onBeforeUnmount, onMounted, openBlock, provide, reactive, ref, renderList, renderSlot, resolveDynamicComponent, toDisplayString, unref, useAttrs, useId, useSlots, useTemplateRef, watch, withCtx, withModifiers } from "vue";
// components/messages.ts
/** The text that a component writes itself, in English, from the messages of the specification (`npm run messages`). A host gives other text, or other words, by providing `messagesKey`. */
var defaultMessages = {
	"alert.dismiss": "Dismiss",
	"data-table.search": "Search",
	"pagination.per-page": "Rows per page",
	"pagination.pagination": "Pages",
	"data-table.empty": "No results.",
	"pagination.summary-one": ":total result, page :page of :last",
	"pagination.summary": ":total results, page :page of :last",
	"pagination.first": "First page",
	"pagination.previous": "Previous page",
	"pagination.next": "Next page",
	"pagination.last": "Last page",
	"pagination.first-short": "First",
	"pagination.previous-short": "Previous",
	"pagination.next-short": "Next",
	"pagination.last-short": "Last",
	"textarea.counter": ":count of :max",
	"textarea.limit": "At most :max characters",
	"dialog.close": "Close",
	"input.show-password": "Show password",
	"link.external": "Opens in a new tab",
	"toast.dismiss": "Dismiss",
	"toast.notifications": "Notifications",
	"file-input.drop": "Drag files here or click to choose",
	"file-input.drop-single": "Drag a file here or click to choose",
	"file-input.remove": "Remove :name",
	"file-input.too-large": ":name is larger than :size",
	"file-input.wrong-type": ":name is not a kind of file that can be used",
	"file-input.too-many-one": "Only :max file can be added",
	"file-input.too-many": "Only :max files can be added",
	"file-input.progress": "Uploading",
	"image-crop.choose": "Drag a picture here or click to choose",
	"image-crop.stage": "Crop area",
	"image-crop.keys": "Arrow keys move the picture. Plus and minus scale it. Zero puts it back. Enter keeps the part inside the frame.",
	"image-crop.zoom": "Zoom",
	"image-crop.zoom-in": "Zoom in",
	"image-crop.zoom-out": "Zoom out",
	"image-crop.submit": "Crop",
	"image-crop.change": "Choose another picture",
	"image-crop.done": "Picture cropped",
	"image-crop.unreadable": "This file cannot be read as a picture",
	"image-crop.progress": "Uploading",
	"avatar-upload.remove": "Remove the picture"
};
var messagesKey = Symbol("studeo-messages");
/** The function that gives the text of a message: the one that the host provides, or the English one. */
function useMessages() {
	const provided = inject(messagesKey, {});
	return (key) => provided[key] ?? defaultMessages[key];
}
// components/icons.ts
/** The paths of each icon of the specification, from the 24 pixel outline set. */
var icons = {
	"check": ["m4.5 12.75 6 6 9-13.5"],
	"chevron-down": ["m19.5 8.25-7.5 7.5-7.5-7.5"],
	"chevron-up": ["m4.5 15.75 7.5-7.5 7.5 7.5"],
	"close": ["M6 18 18 6M6 6l12 12"],
	"eye": ["M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"],
	"eye-off": ["M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"],
	"info": ["m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"],
	"minus": ["M5 12h14"],
	"plus": ["M12 4.5v15m7.5-7.5h-15"],
	"search": ["m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"],
	"upload": ["M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"],
	"warning": ["M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"]
};
// components/labelled.ts
/** A label names a component for assistive technology; an empty label is no label. */
function hasLabel(label) {
	return typeof label === "string" && label !== "";
}
// components/StudeoIcon.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$25 = [
	"role",
	"aria-label",
	"aria-hidden"
];
var _hoisted_2$17 = ["d"];
// components/StudeoIcon.vue
var StudeoIcon_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoIcon",
	props: {
		name: {},
		size: { default: "md" },
		label: { default: void 0 }
	},
	setup(__props) {
		const props = __props;
		const sizes = {
			sm: "size-3.5",
			md: "size-4",
			lg: "size-5"
		};
		const paths = computed(() => icons[props.name] ?? fail(props.name));
		const labelled = computed(() => hasLabel(props.label));
		function fail(name) {
			throw new Error(`The icon [${name}] is not an icon of the specification.`);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("svg", {
				"data-studeo-icon": "",
				xmlns: "http://www.w3.org/2000/svg",
				fill: "none",
				viewBox: "0 0 24 24",
				"stroke-width": "1.5",
				stroke: "currentColor",
				role: labelled.value ? "img" : void 0,
				"aria-label": labelled.value ? __props.label : void 0,
				"aria-hidden": labelled.value ? void 0 : "true",
				class: normalizeClass(["shrink-0", sizes[__props.size]])
			}, [(openBlock(true), createElementBlock(Fragment, null, renderList(paths.value, (data) => {
				return openBlock(), createElementBlock("path", {
					key: data,
					"stroke-linecap": "round",
					"stroke-linejoin": "round",
					d: data
				}, null, 8, _hoisted_2$17);
			}), 128))], 10, _hoisted_1$25);
		};
	}
});
// components/StudeoSpinner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$24 = [
	"role",
	"aria-label",
	"aria-hidden"
];
// components/StudeoSpinner.vue
var StudeoSpinner_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoSpinner",
	props: {
		size: { default: "md" },
		label: { default: void 0 }
	},
	setup(__props) {
		const props = __props;
		const sizes = {
			sm: "size-3.5",
			md: "size-4",
			lg: "size-5"
		};
		const labelled = computed(() => hasLabel(props.label));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("svg", {
				"data-studeo-spinner": "",
				xmlns: "http://www.w3.org/2000/svg",
				fill: "none",
				viewBox: "0 0 24 24",
				stroke: "currentColor",
				"stroke-width": "3",
				role: labelled.value ? "status" : void 0,
				"aria-label": labelled.value ? __props.label : void 0,
				"aria-hidden": labelled.value ? void 0 : "true",
				class: normalizeClass(["shrink-0 motion-safe:animate-spin", sizes[__props.size]])
			}, [..._cache[0] || (_cache[0] = [createElementVNode("circle", {
				cx: "12",
				cy: "12",
				r: "9",
				opacity: "0.25"
			}, null, -1), createElementVNode("path", {
				d: "M12 3a9 9 0 0 1 9 9",
				"stroke-linecap": "round",
				opacity: "0.75"
			}, null, -1)])], 10, _hoisted_1$24);
		};
	}
});
// components/StudeoButton.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$23 = [
	"type",
	"disabled",
	"aria-busy",
	"aria-disabled",
	"data-studeo-loading",
	"data-studeo-disabled"
];
var _hoisted_2$16 = {
	key: 0,
	"data-studeo-button-spinner": "",
	class: "inline-flex shrink-0 items-center"
};
var _hoisted_3$12 = {
	key: 1,
	"data-studeo-button-icon": "",
	class: "inline-flex shrink-0 items-center"
};
var _hoisted_4$9 = {
	key: 2,
	"data-studeo-button-icon-trailing": "",
	class: "inline-flex shrink-0 items-center"
};
// components/StudeoButton.vue
var StudeoButton_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoButton",
	props: {
		variant: { default: "secondary" },
		size: { default: "md" },
		type: { default: "button" },
		disabled: {
			type: Boolean,
			default: false
		},
		loading: {
			type: Boolean,
			default: false
		},
		icon: { default: void 0 },
		iconTrailing: { default: void 0 }
	},
	setup(__props) {
		const props = __props;
		const slots = useSlots();
		const variants = {
			primary: "border border-(color:--studeo-color-accent) bg-(color:--studeo-color-accent) text-(color:--studeo-color-accent-foreground) hover:bg-[color-mix(in_oklab,var(--studeo-color-accent)_88%,var(--studeo-color-accent-foreground))]",
			secondary: "border border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-surface) text-(color:--studeo-color-text) hover:bg-(color:--studeo-color-accent-subtle)",
			danger: "border border-(color:--studeo-color-danger) bg-(color:--studeo-color-danger) text-(color:--studeo-color-danger-foreground) hover:bg-[color-mix(in_oklab,var(--studeo-color-danger)_88%,var(--studeo-color-danger-foreground))]",
			ghost: "text-(color:--studeo-color-text) hover:bg-(color:--studeo-color-accent-subtle)"
		};
		const sizes = {
			sm: "h-7 px-2",
			md: "h-9 px-3",
			lg: "h-11 px-4"
		};
		const base = [
			"inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none cursor-pointer",
			"rounded-(--studeo-radius-control) text-sm font-medium",
			"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)",
			"disabled:cursor-not-allowed disabled:border-(color:--studeo-color-border) disabled:bg-(color:--studeo-color-border) disabled:text-(color:--studeo-color-text-muted)"
		];
		/** A part is shown when its slot is given or its prop names an icon. */
		function isGiven(slot, name) {
			return slot !== void 0 || typeof name === "string" && name !== "";
		}
		function hasIcon() {
			return isGiven(slots.icon, props.icon);
		}
		function hasTrailingIcon() {
			return isGiven(slots["icon-trailing"], props.iconTrailing);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("button", {
				"data-studeo-button": "",
				type: __props.loading ? "button" : __props.type,
				disabled: __props.disabled,
				"aria-busy": __props.loading ? "true" : void 0,
				"aria-disabled": __props.loading ? "true" : void 0,
				"data-studeo-loading": __props.loading ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				class: normalizeClass([
					base,
					{ "pointer-events-none": __props.loading },
					variants[__props.variant],
					sizes[__props.size]
				])
			}, [
				__props.loading ? (openBlock(), createElementBlock("span", _hoisted_2$16, [createVNode(StudeoSpinner_default, { size: __props.size }, null, 8, ["size"])])) : hasIcon() ? (openBlock(), createElementBlock("span", _hoisted_3$12, [renderSlot(_ctx.$slots, "icon", {}, () => [createVNode(StudeoIcon_default, {
					name: __props.icon ?? "",
					size: __props.size
				}, null, 8, ["name", "size"])])])) : createCommentVNode("", true),
				renderSlot(_ctx.$slots, "default"),
				hasTrailingIcon() ? (openBlock(), createElementBlock("span", _hoisted_4$9, [renderSlot(_ctx.$slots, "icon-trailing", {}, () => [createVNode(StudeoIcon_default, {
					name: __props.iconTrailing ?? "",
					size: __props.size
				}, null, 8, ["name", "size"])])])) : createCommentVNode("", true)
			], 10, _hoisted_1$23);
		};
	}
});
// components/fieldControl.ts
/** The attribute that a field gives to a control of the package: the control reads it and never writes it. */
var WIRING = "studeoWiring";
var CONTROL_TAGS = [
	"input",
	"select",
	"textarea"
];
function isHiddenInput(node) {
	return node.type === "input" && node.props?.type === "hidden";
}
function isNativeControl(node) {
	return typeof node.type === "string" && CONTROL_TAGS.includes(node.type) && !isHiddenInput(node);
}
function isPackageControl(node) {
	return typeof node.type === "object" && node.type.studeoControl === true;
}
/** Whether the vnodes of a slot show anything: a comment, a text of white space or an empty fragment do not. */
function hasContent(nodes) {
	return nodes !== void 0 && nodes.some(isContent);
}
function isContent(node) {
	if (node.type === Comment) return false;
	if (node.type === Text) return String(node.children).trim() !== "";
	return node.type === Fragment ? hasContent(Array.isArray(node.children) ? node.children.filter(isVNode) : []) : true;
}
function isFilledString(value) {
	return typeof value === "string" && value !== "";
}
function existingId(control) {
	const id = control.props?.id;
	return isFilledString(id) ? id : null;
}
function isControl(node) {
	return isNativeControl(node) || isPackageControl(node);
}
function namesOf$1(control, id, hint, error) {
	const present = String(control.props?.["aria-describedby"] ?? "").split(/\s+/).filter((name) => name !== "");
	const shown = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter((name) => name !== null);
	return [...present, ...shown.filter((name) => !present.includes(name))];
}
function extrasOf(control, id, hint, error) {
	const names = namesOf$1(control, id, hint, error);
	if (isPackageControl(control)) return { [WIRING]: {
		id,
		describedBy: names,
		invalid: error
	} };
	return {
		id,
		...names.length > 0 ? { "aria-describedby": names.join(" ") } : {},
		...error ? { "aria-invalid": "true" } : {}
	};
}
function replaceIn(node, wire) {
	if (!isVNode(node)) return null;
	if (isControl(node)) return wire(node);
	return Array.isArray(node.children) ? withChildren(node, replaceFirst(node.children, wire)) : null;
}
function withChildren(node, children) {
	if (children === null) return null;
	const clone = cloneVNode(node);
	clone.children = children;
	return clone;
}
function step(walk, node, wire) {
	const replaced = walk.done ? null : replaceIn(node, wire);
	return {
		nodes: [...walk.nodes, replaced ?? node],
		done: replaced === null ? walk.done : true
	};
}
function replaceFirst(nodes, wire) {
	const walk = nodes.reduce((state, node) => step(state, node, wire), {
		nodes: [],
		done: false
	});
	return walk.done ? walk.nodes : null;
}
/**
* Ties the first control of the vnodes of a slot to the hint and the error of its field: the control gets an identifier
* when it has none, the names of the hint and the error that show in `aria-describedby` (after the names it already
* has), and `aria-invalid` while the error shows. A native `input` (not hidden), `select` or `textarea` is cloned with
* these attributes; a control of the package gets them through the attribute `WIRING`, which it reads itself.
*/
function wireControl(nodes, hint, error, fallbackId) {
	let id = null;
	const wire = (control) => {
		id = existingId(control) ?? fallbackId;
		return cloneVNode(control, extrasOf(control, id, hint, error));
	};
	return {
		nodes: replaceFirst(nodes, wire) ?? nodes,
		id
	};
}
// components/notice.ts
var KINDS = [
	"info",
	"success",
	"warning",
	"danger"
];
/** For each variant: the background, the colour of the accent, and the icon that shows when the author names none. */
var VARIANTS = {
	info: [
		"bg-(color:--studeo-color-info-subtle)",
		"text-(color:--studeo-color-info-text)",
		"info"
	],
	success: [
		"bg-(color:--studeo-color-success-subtle)",
		"text-(color:--studeo-color-success-text)",
		"check"
	],
	warning: [
		"bg-(color:--studeo-color-warning-subtle)",
		"text-(color:--studeo-color-warning-text)",
		"warning"
	],
	danger: [
		"bg-(color:--studeo-color-danger-subtle)",
		"text-(color:--studeo-color-danger-text)",
		"warning"
	]
};
var ICON = "inline-flex shrink-0 items-center justify-center size-4";
var TITLE = "font-medium";
/** The variant that is drawn: a variant that is not one of the four is an information message. */
function kindOf(variant) {
	return KINDS.find((kind) => kind === variant) ?? "info";
}
/** The background, the colour of the accent and the icon of a variant. */
function variantOf(variant) {
	return VARIANTS[kindOf(variant)];
}
function isFilled$2(value) {
	return typeof value === "string" && value !== "";
}
/** The icon slot replaces the icon of the prop, and the prop replaces the icon of the variant. */
function iconNodes(slots, icon, fallback) {
	const given = slots.icon?.();
	if (hasContent(given)) return given;
	return [h(StudeoIcon_default, { name: isFilled$2(icon) ? icon : fallback })];
}
function titleOf(kind, slots, accent) {
	const nodes = slots.title?.();
	return hasContent(nodes) ? h("p", {
		[`data-studeo-${kind}-title`]: "",
		class: [TITLE, accent]
	}, nodes) : null;
}
/** The button that hides a notice, named by the words of the host. */
function dismissButton(kind, label, onDismiss) {
	return h(StudeoButton_default, {
		[`data-studeo-${kind}-dismiss`]: "",
		variant: "ghost",
		size: "sm",
		"aria-label": label,
		class: "shrink-0 focus-visible:outline-(color:--studeo-color-focus-ring)",
		onClick: onDismiss
	}, () => [h(StudeoIcon_default, {
		name: "close",
		size: "sm"
	})]);
}
/** The three parts that an alert and a toast share: the icon, the text (title and body) and, when it is given, the dismiss button. */
function noticeParts(kind, slots, props, dismiss) {
	const [, accent, fallback] = variantOf(props.variant);
	const text = h("div", { class: "flex min-w-0 grow flex-col gap-2" }, [titleOf(kind, slots, accent), h("div", { [`data-studeo-${kind}-body`]: "" }, slots.default?.())]);
	return [
		h("span", {
			[`data-studeo-${kind}-icon`]: "",
			class: [ICON, accent]
		}, iconNodes(slots, props.icon, fallback)),
		text,
		dismiss
	];
}
// components/StudeoAlert.vue?vue&type=script&lang.ts
var ROOT$10 = "flex items-start gap-3 p-4 rounded-(--studeo-radius-container) text-sm text-(color:--studeo-color-text)";
function render$7(slots, props, message, onDismiss) {
	const [background] = variantOf(props.variant);
	const button = props.dismissible ? dismissButton("alert", message("alert.dismiss"), onDismiss) : null;
	return h("div", {
		"data-studeo-alert": "",
		role: "status",
		class: [ROOT$10, background]
	}, noticeParts("alert", slots, props, button));
}
// components/StudeoAlert.vue
var StudeoAlert_default = defineComponent({
	name: "StudeoAlert",
	props: {
		variant: {
			type: String,
			default: "info"
		},
		icon: {
			type: String,
			default: void 0
		},
		dismissible: {
			type: Boolean,
			default: false
		}
	},
	emits: ["dismiss"],
	setup(props, { slots, emit }) {
		const message = useMessages();
		const dismissed = ref(false);
		const dismiss = () => {
			dismissed.value = true;
			emit("dismiss");
		};
		return () => dismissed.value ? null : render$7(slots, props, message, dismiss);
	}
});
// components/safeUrl.ts
/** The schemes that an address may have. Every other scheme (`javascript:`, `data:`, `vbscript:`, `file:`) is refused: a click on it can run a script in the page of the host. */
var SCHEMES = [
	"http",
	"https",
	"mailto",
	"tel"
];
function isPrintable(code) {
	return code > 32 && code !== 127;
}
/** Browsers ignore tabs, line breaks, spaces and the control characters at the start of an address and inside its scheme, so the scheme is read from the text without them. */
function withoutControls(address) {
	return [...address].filter((character) => isPrintable(character.codePointAt(0) ?? 0)).join("");
}
function isFilledText(address) {
	return typeof address === "string" && address !== "";
}
function schemeOf(address) {
	return /^([a-z][a-z0-9+.-]*):/i.exec(withoutControls(address))?.[1] ?? null;
}
/** A relative address has no scheme; an address with one is allowed only when the scheme is in the list. */
function isAllowed(scheme) {
	return scheme === null || SCHEMES.includes(scheme.toLowerCase());
}
/** Whether an address may be the target of a link. Anything that is not a filled text is not an address. */
function isSafeUrl(address) {
	return isFilledText(address) && isAllowed(schemeOf(address));
}
// components/StudeoAvatar.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$22 = [
	"role",
	"aria-label",
	"aria-hidden"
];
var _hoisted_2$15 = {
	"data-studeo-avatar-initials": "",
	"aria-hidden": "true"
};
var _hoisted_3$11 = ["src", "srcset"];
var ROOT$9 = "relative inline-flex shrink-0 items-center justify-center overflow-hidden select-none font-semibold bg-(color:--studeo-color-accent) text-(color:--studeo-color-accent-foreground)";
// components/StudeoAvatar.vue
var StudeoAvatar_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoAvatar",
	props: {
		name: {},
		src: { default: void 0 },
		srcset: { default: void 0 },
		size: { default: "md" },
		shape: { default: "circle" },
		decorative: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		const props = __props;
		const sizes = {
			xs: "size-6 text-xs",
			sm: "size-8 text-xs",
			md: "size-10 text-sm",
			lg: "size-16 text-xl",
			xl: "size-24 text-3xl"
		};
		const shapes = {
			circle: "rounded-(--studeo-radius-pill)",
			square: "rounded-(--studeo-radius-control)"
		};
		/** The first letter of the first word and of the last word of the name, in capitals; a name of one word has one letter. */
		const initials = computed(() => {
			const words = props.name.trim().split(/\s+/u).filter((word) => word !== "");
			return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => [...word ?? ""][0] ?? "").join("").toUpperCase();
		});
		/** A picture is shown when there is an address that may be used. */
		function isPicture(src) {
			return typeof src === "string" && src !== "" && isSafeUrl(src);
		}
		const picture = computed(() => isPicture(props.src));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("span", {
				"data-studeo-avatar": "",
				role: __props.decorative ? void 0 : "img",
				"aria-label": __props.decorative ? void 0 : __props.name,
				"aria-hidden": __props.decorative ? "true" : void 0,
				class: normalizeClass([
					ROOT$9,
					sizes[__props.size] ?? sizes.md,
					shapes[__props.shape] ?? shapes.circle
				])
			}, [createElementVNode("span", _hoisted_2$15, toDisplayString(initials.value), 1), picture.value ? (openBlock(), createElementBlock("img", {
				key: 0,
				"data-studeo-avatar-image": "",
				src: __props.src,
				srcset: __props.srcset,
				alt: "",
				class: "absolute inset-0 size-full object-cover"
			}, null, 8, _hoisted_3$11)) : createCommentVNode("", true)], 10, _hoisted_1$22);
		};
	}
});
// components/crop/CropControls.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$21 = ["hidden"];
var _hoisted_2$14 = [
	"max",
	"value",
	"aria-label",
	"aria-valuetext",
	"disabled"
];
var _hoisted_3$10 = ["hidden"];
// components/crop/CropControls.vue
var CropControls_default = /* @__PURE__ */ defineComponent({
	__name: "CropControls",
	props: {
		shown: { type: Boolean },
		disabled: { type: Boolean },
		loading: { type: Boolean },
		limit: {},
		zoom: {},
		zoomText: {}
	},
	emits: [
		"zoomIn",
		"zoomOut",
		"zoomTo",
		"crop",
		"change"
	],
	setup(__props) {
		const message = useMessages();
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [createElementVNode("div", {
				hidden: !__props.shown,
				class: "flex items-center gap-2"
			}, [
				createVNode(StudeoButton_default, {
					"data-studeo-image-crop-zoom-out": "",
					variant: "ghost",
					size: "sm",
					disabled: __props.disabled,
					"aria-label": unref(message)("image-crop.zoom-out"),
					onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("zoomOut"))
				}, {
					default: withCtx(() => [createVNode(StudeoIcon_default, {
						name: "minus",
						size: "sm"
					})]),
					_: 1
				}, 8, ["disabled", "aria-label"]),
				createElementVNode("input", {
					"data-studeo-image-crop-zoom": "",
					type: "range",
					min: "1",
					max: __props.limit,
					step: "0.01",
					value: __props.zoom,
					"aria-label": unref(message)("image-crop.zoom"),
					"aria-valuetext": __props.zoomText,
					disabled: __props.disabled,
					class: "min-w-0 flex-1 cursor-pointer accent-(color:--studeo-color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)",
					onInput: _cache[1] || (_cache[1] = ($event) => _ctx.$emit("zoomTo", $event))
				}, null, 40, _hoisted_2$14),
				createVNode(StudeoButton_default, {
					"data-studeo-image-crop-zoom-in": "",
					variant: "ghost",
					size: "sm",
					disabled: __props.disabled,
					"aria-label": unref(message)("image-crop.zoom-in"),
					onClick: _cache[2] || (_cache[2] = ($event) => _ctx.$emit("zoomIn"))
				}, {
					default: withCtx(() => [createVNode(StudeoIcon_default, {
						name: "plus",
						size: "sm"
					})]),
					_: 1
				}, 8, ["disabled", "aria-label"])
			], 8, _hoisted_1$21), createElementVNode("div", {
				hidden: !__props.shown,
				class: "flex flex-wrap items-center gap-2"
			}, [createVNode(StudeoButton_default, {
				"data-studeo-image-crop-submit": "",
				variant: "primary",
				disabled: __props.disabled || __props.loading,
				onClick: _cache[3] || (_cache[3] = ($event) => _ctx.$emit("crop"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(unref(message)("image-crop.submit")), 1)]),
				_: 1
			}, 8, ["disabled"]), createVNode(StudeoButton_default, {
				"data-studeo-image-crop-change": "",
				variant: "ghost",
				disabled: __props.disabled || __props.loading,
				onClick: _cache[4] || (_cache[4] = ($event) => _ctx.$emit("change"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(unref(message)("image-crop.change")), 1)]),
				_: 1
			}, 8, ["disabled"])], 8, _hoisted_3$10)], 64);
		};
	}
});
// components/crop/CropProgress.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$20 = ["aria-label", "aria-valuenow"];
// components/crop/CropProgress.vue
var CropProgress_default = /* @__PURE__ */ defineComponent({
	__name: "CropProgress",
	props: { percent: {} },
	setup(__props) {
		const message = useMessages();
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-progress": "",
				role: "progressbar",
				"aria-label": unref(message)("image-crop.progress"),
				"aria-valuemin": "0",
				"aria-valuemax": "100",
				"aria-valuenow": __props.percent,
				class: "h-2 overflow-hidden rounded-(--studeo-radius-control) bg-(color:--studeo-color-border)"
			}, [createElementVNode("div", {
				class: "h-full bg-(color:--studeo-color-accent)",
				style: normalizeStyle({ width: `${__props.percent}%` })
			}, null, 4)], 8, _hoisted_1$20);
		};
	}
});
// \0plugin-vue:export-helper
var _plugin_vue_export_helper_default = (sfc, props) => {
	const target = sfc.__vccOpts || sfc;
	for (const [key, val] of props) target[key] = val;
	return target;
};
// components/StudeoError.vue
var _sfc_main$3 = {};
var _hoisted_1$19 = {
	"data-studeo-error": "",
	role: "alert",
	class: "text-(color:--studeo-color-danger-text) text-sm"
};
function _sfc_render$3(_ctx, _cache) {
	return openBlock(), createElementBlock("p", _hoisted_1$19, [renderSlot(_ctx.$slots, "default")]);
}
var StudeoError_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main$3, [["render", _sfc_render$3]]);
// components/StudeoLabel.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$18 = {
	"data-studeo-label": "",
	class: "text-(color:--studeo-color-text) text-sm font-medium"
};
var _hoisted_2$13 = {
	key: 0,
	"aria-hidden": "true",
	class: "ml-1 text-(color:--studeo-color-danger-text)"
};
// components/StudeoLabel.vue
var StudeoLabel_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoLabel",
	props: { required: {
		type: Boolean,
		default: false
	} },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("label", _hoisted_1$18, [renderSlot(_ctx.$slots, "default"), __props.required ? (openBlock(), createElementBlock("span", _hoisted_2$13, "*")) : createCommentVNode("", true)]);
		};
	}
});
// components/choice.ts
/** What the checkbox, the switch and the select share: the same frame around a native control. */
var ROOT$8 = "flex flex-col gap-2 text-(color:--studeo-color-text) text-base";
var ROW = "flex items-start gap-2";
var HINT$1 = "text-(color:--studeo-color-text-muted) text-sm";
var CONTROL = ["peer absolute inset-0 m-0 size-full appearance-none opacity-0 cursor-pointer", "disabled:cursor-not-allowed"];
function isFilled$1(value) {
	return typeof value === "string" && value !== "";
}
function wiringOf(attrs) {
	return attrs[WIRING];
}
/** The identifier of the author, else the one that a field gives, else the generated one. */
function idOf(attrs, generated) {
	return typeof attrs.id === "string" ? attrs.id : wiringOf(attrs)?.id ?? generated;
}
/** The names of the hint and the error that show, then the names that a field gives, none twice. */
function namesOf(attrs, id, props) {
	const own = [isFilled$1(props.hint) ? `${id}-hint` : null, isFilled$1(props.error) ? `${id}-error` : null].filter((name) => name !== null);
	return [.../* @__PURE__ */ new Set([...own, ...wiringOf(attrs)?.describedBy ?? []])].join(" ");
}
function isInvalidByField(own, attrs) {
	return own || wiringOf(attrs)?.invalid === true;
}
function attributesOf(attrs, written) {
	return Object.fromEntries(Object.entries(attrs).filter(([name]) => !written.includes(name)));
}
/**
* The identifier of the control, whether the error shows, the names that describe the control, whether the control is
* invalid (its own error or the error of a field), and the attributes of the host that go to the control (all but the
* ones the component writes, and the wiring of a field, which a control reads and never writes).
*/
function useChoice(kind, props, written) {
	const attrs = useAttrs();
	const generated = `studeo-${kind}-${useId()}`;
	const id = computed(() => idOf(attrs, generated));
	const invalid = computed(() => isFilled$1(props.error));
	const describedBy = computed(() => namesOf(attrs, id.value, props));
	const controlInvalid = computed(() => isInvalidByField(invalid.value, attrs));
	const controlAttributes = () => attributesOf(attrs, [...written, WIRING]);
	return {
		attrs,
		id,
		invalid,
		controlInvalid,
		describedBy,
		controlAttributes
	};
}
function valueOf(event) {
	return event.target.value;
}
/**
* The v-model of a text control: the value that the host binds goes on the control, and what the user types is reported.
* While an input method is composing (a character that is still being built) nothing is reported; the end of the
* composition reports it. The result is a function, so that it reads the bound value again at every render.
*/
function textModel(bound, report) {
	const typed = (event) => {
		if (!event.isComposing) report(valueOf(event));
	};
	return () => ({
		...bound() === void 0 ? {} : { value: bound() },
		onInput: typed,
		onCompositionend: (event) => report(valueOf(event))
	});
}
// components/fileRules.ts
/**
* The two rules of a file input that need no browser: how a size is written in the words of a refusal, and whether a file is of a kind that an
* `accept` list allows.
*/
/** One rule for the size in the words of a refusal: megabytes with one decimal, rounded up, or whole kilobytes below a megabyte. */
function sizeText(bytes) {
	const megabyte = 1048576;
	if (bytes >= megabyte) {
		const megabytes = Math.ceil(bytes / megabyte * 10) / 10;
		return `${Number.isInteger(megabytes) ? megabytes.toFixed(0) : megabytes.toFixed(1)} MB`;
	}
	return `${Math.ceil(bytes / 1024)} KB`;
}
/** Whether a file is of a kind that an `accept` list allows: a type, a group of types (image/*) or an extension (.pdf). */
function isAccepted(file, accept) {
	const allowed = accept.toLowerCase().split(",").map((kind) => kind.trim()).filter((kind) => kind !== "");
	if (allowed.length === 0) return true;
	const name = file.name.toLowerCase();
	const type = file.type.toLowerCase();
	return allowed.some((kind) => kind.startsWith(".") ? name.endsWith(kind) : kind.endsWith("/*") ? type.startsWith(kind.slice(0, -1)) : type === kind);
}
// components/fileInputStyle.ts
var ZONE = [
	"flex flex-col items-center justify-center gap-2 rounded-(--studeo-radius-container) border-2 border-dashed px-4 py-6 text-center text-sm select-none",
	"border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-field) text-(color:--studeo-color-text-muted)",
	"cursor-pointer hover:border-(color:--studeo-color-text-muted) hover:bg-(color:--studeo-color-accent-subtle)",
	"has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(color:--studeo-color-focus-ring)",
	"group-data-[studeo-dragging]/file-input:border-(color:--studeo-color-focus-ring) group-data-[studeo-dragging]/file-input:bg-(color:--studeo-color-accent-subtle)",
	"group-data-[studeo-invalid]/file-input:border-(color:--studeo-color-danger-text)",
	"group-data-[studeo-disabled]/file-input:cursor-not-allowed group-data-[studeo-disabled]/file-input:opacity-60"
];
var ITEM$1 = "flex flex-wrap items-center gap-x-2 rounded-(--studeo-radius-control) border border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-surface) px-3 py-2 text-sm";
// components/fileChoice.ts
function isSameFile(first, second) {
	return first.name === second.name && first.size === second.size && first.lastModified === second.lastModified;
}
function isTooLarge(file, rules) {
	return rules.maxSize > 0 && file.size > rules.maxSize;
}
function isFull(taken, rules) {
	return rules.multiple && rules.maxFiles > 0 && taken.length >= rules.maxFiles;
}
/** The reason why a file is refused, or null when it passes. */
function reasonFor(file, taken, rules, words) {
	if (!isAccepted(file, rules.accept)) return words.wrongType(file.name);
	if (isTooLarge(file, rules)) return words.tooLarge(file.name, sizeText(rules.maxSize));
	return isFull(taken, rules) ? words.tooMany(rules.maxFiles) : null;
}
function sortOut(file, taken, refused, rules, words) {
	if (taken.some((held) => isSameFile(held, file))) return;
	const reason = reasonFor(file, taken, rules, words);
	if (reason === null) taken.push(file);
	else refused.push({
		file,
		text: reason
	});
}
/** A control for one file keeps the old file when the new one is refused. */
function keptFiles(taken, before, rules) {
	return rules.multiple || taken.length > 0 ? taken : before;
}
function differs(held, before) {
	return held.length !== before.length || held.some((file, index) => file !== before[index]);
}
/**
* Checks the files that the user chose or dropped, each before anything is sent: those that pass are held, with the files held before when the
* control takes several, and the others are refused with their reason.
*/
function chooseFiles(incoming, before, rules, words) {
	const taken = rules.multiple ? [...before] : [];
	const refused = [];
	for (const file of rules.multiple ? incoming : incoming.slice(0, 1)) sortOut(file, taken, refused, rules, words);
	const held = keptFiles(taken, before, rules);
	return {
		held,
		refused,
		changed: differs(held, before)
	};
}
/** The words of a refusal, from the function that gives the text of a message. */
function fileWords(message) {
	return {
		wrongType: (name) => message("file-input.wrong-type").replace(":name", name),
		tooLarge: (name, size) => message("file-input.too-large").replace(":name", name).replace(":size", size),
		tooMany: (max) => message(max === 1 ? "file-input.too-many-one" : "file-input.too-many").replace(":max", String(max))
	};
}
/** The words that the file input says after an action, written into the page as attributes of its root, with the names of the values left in them for the page to fill. */
function refusalWords(message) {
	return {
		"data-text-too-large": message("file-input.too-large"),
		"data-text-wrong-type": message("file-input.wrong-type"),
		"data-text-too-many": message("file-input.too-many"),
		"data-text-too-many-one": message("file-input.too-many-one"),
		"data-text-remove": message("file-input.remove")
	};
}
// components/fileHolding.ts
/** The controls that are sending their own `change` event: the capture listener of the input lets that one through. */
var sending = /* @__PURE__ */ new WeakSet();
function holdingState() {
	return reactive({
		held: [],
		refused: [],
		dragging: false,
		depth: 0
	});
}
/** The native change of the input, and not one that the component sends itself. */
function isNativeChange(event, control) {
	return control !== null && event.target === control && !sending.has(control);
}
function setInputFiles(control, files) {
	const transfer = new DataTransfer();
	for (const file of files) transfer.items.add(file);
	control.files = transfer.files;
}
/** Tells the host that listens on the input what it holds now. */
function announceChange(control) {
	sending.add(control);
	try {
		control.dispatchEvent(new Event("change", { bubbles: true }));
	} finally {
		sending.delete(control);
	}
}
/** Takes what the user chose: the input holds the files that pass, the others are listed with their reason. Says whether the held files changed. */
function takeFiles(holding, control, incoming, rules, words) {
	const choice = chooseFiles(incoming, holding.held, rules, words);
	holding.held = choice.held;
	holding.refused = choice.refused;
	setInputFiles(control, choice.held);
	if (choice.changed) announceChange(control);
	return choice.changed;
}
/** Takes a file that was held out of the list and the input, and tells the host. */
function removeHeld(holding, control, index) {
	holding.held = holding.held.filter((_file, at) => at !== index);
	setInputFiles(control, holding.held);
	announceChange(control);
}
function removeRefused(holding, index) {
	holding.refused = holding.refused.filter((_refusal, at) => at !== index);
}
/** Empties the input and the lists, with no event: the one who asks knows. */
function clearHolding(holding, control) {
	holding.held = [];
	holding.refused = [];
	if (control !== null) setInputFiles(control, []);
}
function carriesFiles(event) {
	return [...event.dataTransfer?.types ?? []].includes("Files");
}
function dragIn(holding) {
	holding.depth++;
	holding.dragging = true;
}
function dragOut(holding) {
	holding.depth = Math.max(0, holding.depth - 1);
	holding.dragging = holding.depth > 0;
}
function dropEnd(holding) {
	holding.depth = 0;
	holding.dragging = false;
}
/** Whether a sending has begun and not yet ended. */
function isLoading(progress) {
	return progress !== void 0 && progress < 100;
}
/** A file input is unwelcome to the eye while its host or one of its refusals says so. */
function isUnwelcome(refusedByHost, holding) {
	return refusedByHost || holding.refused.length > 0;
}
/** The files held, then the files refused with their reasons, as the rows of the list. */
function listRows(holding) {
	const held = holding.held.map((file, index) => ({
		key: `held-${index}`,
		file,
		index,
		held: true,
		text: ""
	}));
	const refused = holding.refused.map((refusal, index) => ({
		key: `refused-${index}`,
		file: refusal.file,
		index,
		held: false,
		text: refusal.text
	}));
	return [...held, ...refused];
}
/** The files that a model holds, whether it is none, one file or a list. */
function modelFiles(value) {
	return value === null || value === void 0 ? [] : [value].flat();
}
/** The model that a host gets: the list for a control of several files, else the file or null. */
function modelOf(files, multiple) {
	return multiple ? files : files[0] ?? null;
}
function isHeld(holding, files) {
	return files.length === holding.held.length && files.every((file, index) => file === holding.held[index]);
}
/** Whether a drag over a control is one that it takes: files, and the control is not disabled. */
function isWelcome(event, disabled) {
	return !disabled && carriesFiles(event);
}
/** The files of a drop, none when the control is disabled. */
function droppedFiles(event, disabled) {
	return disabled ? [] : [...event.dataTransfer?.files ?? []];
}
function copyEffect(event) {
	if (event.dataTransfer !== null) event.dataTransfer.dropEffect = "copy";
}
// components/StudeoFileInput.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$17 = [
	"data-studeo-invalid",
	"data-studeo-disabled",
	"data-studeo-loading",
	"data-studeo-dragging"
];
var _hoisted_2$12 = [
	"id",
	"name",
	"accept",
	"multiple",
	"disabled",
	"aria-invalid",
	"aria-describedby"
];
var _hoisted_3$9 = {
	key: 1,
	"data-studeo-file-input-list": "",
	class: "flex flex-col gap-1"
};
var _hoisted_4$8 = { class: "min-w-0 flex-1 truncate" };
var _hoisted_5$7 = { class: "text-(color:--studeo-color-text-muted)" };
var _hoisted_6$6 = ["id"];
var _hoisted_7$2 = ["aria-label", "aria-valuenow"];
var _hoisted_8$2 = ["id"];
var _hoisted_9 = ["id"];
// components/StudeoFileInput.vue
var StudeoFileInput_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	studeoControl: true,
	__name: "StudeoFileInput",
	props: {
		modelValue: { default: void 0 },
		name: { default: void 0 },
		accept: { default: void 0 },
		multiple: {
			type: Boolean,
			default: false
		},
		maxSize: { default: void 0 },
		maxFiles: { default: void 0 },
		label: { default: void 0 },
		hint: { default: void 0 },
		error: { default: void 0 },
		progress: { default: void 0 },
		disabled: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 },
		zoneClass: { default: void 0 }
	},
	emits: ["update:modelValue"],
	setup(__props, { expose: __expose, emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const message = useMessages();
		const { attrs, id, invalid, describedBy, controlAttributes } = useChoice("file-input", props, [
			"class",
			"id",
			"name",
			"accept",
			"multiple",
			"aria-invalid",
			"aria-describedby"
		]);
		const control = ref(null);
		const holding = holdingState();
		const rules = computed(() => ({
			multiple: props.multiple,
			accept: props.accept ?? "",
			maxSize: props.maxSize ?? 0,
			maxFiles: props.maxFiles ?? 0
		}));
		const words = fileWords(message);
		const sending = computed(() => props.progress !== void 0);
		const loading = computed(() => isLoading(props.progress));
		const percent = computed(() => Math.min(100, Math.max(0, Math.round(props.progress ?? 0))));
		const unwelcome = computed(() => isUnwelcome(invalid.value, holding));
		const rows = computed(() => listRows(holding));
		const described = computed(() => [describedBy.value, ...holding.refused.map((_refusal, index) => `${id.value}-refused-${index}`)].filter((name) => name !== "").join(" "));
		/** A host that gives another model than the files held is asking for them: the list and the input follow. */
		function follow(value) {
			const files = modelFiles(value);
			if (!isHeld(holding, files)) {
				holding.held = files;
				holding.refused = [];
				setInputFiles(control.value, files);
			}
		}
		watch(() => props.modelValue, follow);
		function take(incoming) {
			const input = control.value;
			if (takeFiles(holding, input, incoming, rules.value, words)) emit("update:modelValue", modelOf(holding.held, props.multiple));
		}
		/** The capture listener: the native choice never reaches a host that listens on the input; the files that passed are announced by the component. */
		function chosen(event) {
			if (isNativeChange(event, control.value)) {
				event.stopPropagation();
				take([...control.value?.files ?? []]);
			}
		}
		function dropped(event) {
			dropEnd(holding);
			if (droppedFiles(event, props.disabled).length > 0) take(droppedFiles(event, props.disabled));
		}
		function dragEnter(event) {
			if (isWelcome(event, props.disabled)) dragIn(holding);
		}
		function remove(row) {
			if (!row.held) {
				removeRefused(holding, row.index);
				return;
			}
			removeHeld(holding, control.value, row.index);
			emit("update:modelValue", modelOf(holding.held, props.multiple));
		}
		function clear() {
			clearHolding(holding, control.value);
		}
		__expose({
			clear,
			unwelcome
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", mergeProps({
				"data-studeo-file-input": "",
				"data-studeo-invalid": unwelcome.value ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				"data-studeo-loading": loading.value ? "" : void 0,
				"data-studeo-dragging": unref(holding).dragging ? "" : void 0
			}, unref(refusalWords)(unref(message)), {
				class: [
					"group/file-input",
					unref(ROOT$8),
					unref(attrs).class
				],
				onChangeCapture: chosen
			}), [
				unref(isFilled$1)(__props.label) ? (openBlock(), createBlock(StudeoLabel_default, {
					key: 0,
					for: unref(id)
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.label), 1)]),
					_: 1
				}, 8, ["for"])) : createCommentVNode("", true),
				createElementVNode("label", {
					"data-studeo-file-input-zone": "",
					class: normalizeClass([unref(ZONE), __props.zoneClass]),
					onDragenter: withModifiers(dragEnter, ["prevent"]),
					onDragover: _cache[0] || (_cache[0] = withModifiers((...args) => unref(copyEffect) && unref(copyEffect)(...args), ["prevent"])),
					onDragleave: _cache[1] || (_cache[1] = ($event) => unref(dragOut)(unref(holding))),
					onDrop: withModifiers(dropped, ["prevent"])
				}, [
					createVNode(StudeoIcon_default, {
						name: "upload",
						size: "lg"
					}),
					createElementVNode("span", null, [renderSlot(_ctx.$slots, "default", {}, () => [createTextVNode(toDisplayString(unref(message)(__props.multiple ? "file-input.drop" : "file-input.drop-single")), 1)])]),
					createElementVNode("input", mergeProps({
						id: unref(id),
						ref_key: "control",
						ref: control,
						"data-studeo-file-input-control": "",
						type: "file",
						name: __props.name,
						accept: __props.accept,
						multiple: __props.multiple,
						disabled: __props.disabled,
						"aria-invalid": unwelcome.value ? "true" : void 0,
						"aria-describedby": described.value === "" ? void 0 : described.value
					}, unref(controlAttributes)(), { class: ["sr-only", __props.controlClass] }), null, 16, _hoisted_2$12)
				], 34),
				rows.value.length > 0 ? (openBlock(), createElementBlock("ul", _hoisted_3$9, [(openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (row) => {
					return openBlock(), createElementBlock("li", {
						key: row.key,
						"data-studeo-file-input-item": "",
						class: normalizeClass(unref(ITEM$1))
					}, [
						createElementVNode("span", _hoisted_4$8, toDisplayString(row.file.name), 1),
						createElementVNode("span", _hoisted_5$7, toDisplayString(unref(sizeText)(row.file.size)), 1),
						createVNode(StudeoButton_default, {
							"data-studeo-file-input-remove": "",
							variant: "ghost",
							size: "sm",
							disabled: loading.value,
							"aria-label": unref(message)("file-input.remove").replace(":name", row.file.name),
							onClick: ($event) => remove(row)
						}, {
							default: withCtx(() => [createVNode(StudeoIcon_default, {
								name: "close",
								size: "sm"
							})]),
							_: 1
						}, 8, [
							"disabled",
							"aria-label",
							"onClick"
						]),
						row.text !== "" ? (openBlock(), createElementBlock("p", {
							key: 0,
							id: `${unref(id)}-refused-${row.index}`,
							"data-studeo-file-input-item-error": "",
							role: "alert",
							class: "basis-full text-(color:--studeo-color-danger-text)"
						}, toDisplayString(row.text), 9, _hoisted_6$6)) : createCommentVNode("", true)
					], 2);
				}), 128))])) : createCommentVNode("", true),
				sending.value ? (openBlock(), createElementBlock("div", {
					key: 2,
					"data-studeo-file-input-progress": "",
					role: "progressbar",
					"aria-label": unref(message)("file-input.progress"),
					"aria-valuemin": "0",
					"aria-valuemax": "100",
					"aria-valuenow": percent.value,
					class: "h-2 overflow-hidden rounded-(--studeo-radius-control) bg-(color:--studeo-color-border)"
				}, [createElementVNode("div", {
					class: "h-full bg-(color:--studeo-color-accent)",
					style: normalizeStyle({ width: `${percent.value}%` })
				}, null, 4)], 8, _hoisted_7$2)) : createCommentVNode("", true),
				unref(isFilled$1)(__props.hint) ? (openBlock(), createElementBlock("p", {
					key: 3,
					id: `${unref(id)}-hint`,
					class: normalizeClass(unref(HINT$1))
				}, toDisplayString(__props.hint), 11, _hoisted_8$2)) : createCommentVNode("", true),
				unref(invalid) ? (openBlock(), createElementBlock("div", {
					key: 4,
					id: `${unref(id)}-error`,
					"data-studeo-file-input-error": ""
				}, [createVNode(StudeoError_default, null, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.error), 1)]),
					_: 1
				})], 8, _hoisted_9)) : createCommentVNode("", true)
			], 16, _hoisted_1$17);
		};
	}
});
// components/cropGeometry.ts
/** The smallest scale at which the picture covers the frame. */
function coverScale(source, frame) {
	return Math.max(frame.width / source.width, frame.height / source.height);
}
/**
* The largest zoom: the limit of the author, and never so large that the part inside the frame has fewer pixels than the file to
* make. A picture that is smaller than the file cannot be zoomed.
*/
function zoomLimit(source, frame, output, maxZoom) {
	const cover = coverScale(source, frame);
	const guard = Math.min(frame.width / (cover * output.width), frame.height / (cover * output.height));
	return Math.max(1, Math.min(maxZoom, guard));
}
/** The view that shows the middle of the picture at the smallest scale. */
function home(source) {
	return {
		zoom: 1,
		cx: source.width / 2,
		cy: source.height / 2
	};
}
/** The view moved so that the picture still covers the frame. */
function clamp(view, source, frame, limit) {
	const zoom = Math.min(Math.max(view.zoom, 1), limit);
	const scale = coverScale(source, frame) * zoom;
	const halfWidth = Math.min(frame.width / scale, source.width) / 2;
	const halfHeight = Math.min(frame.height / scale, source.height) / 2;
	return {
		zoom,
		cx: Math.min(Math.max(view.cx, halfWidth), source.width - halfWidth),
		cy: Math.min(Math.max(view.cy, halfHeight), source.height - halfHeight)
	};
}
/** The view after the picture is dragged by a distance on the screen: the picture follows the pointer. */
function pan(view, source, frame, limit, dx, dy) {
	const scale = coverScale(source, frame) * view.zoom;
	return clamp({
		...view,
		cx: view.cx - dx / scale,
		cy: view.cy - dy / scale
	}, source, frame, limit);
}
/** The view at a new zoom, with the point of the picture under the anchor (its distance from the middle of the frame) kept where it is. */
function zoomAt(view, source, frame, limit, zoom, ax, ay) {
	const cover = coverScale(source, frame);
	const next = Math.min(Math.max(zoom, 1), limit);
	const px = view.cx + ax / (cover * view.zoom);
	const py = view.cy + ay / (cover * view.zoom);
	return clamp({
		zoom: next,
		cx: px - ax / (cover * next),
		cy: py - ay / (cover * next)
	}, source, frame, limit);
}
/** The part of the picture that lies inside the frame, and the size of the file that is made from it: never larger than the part has pixels. */
function part$1(view, source, frame, output) {
	const scale = coverScale(source, frame) * view.zoom;
	const sw = frame.width / scale;
	const sh = frame.height / scale;
	const shrink = Math.min(1, sw / output.width, sh / output.height);
	return {
		sx: view.cx - sw / 2,
		sy: view.cy - sh / 2,
		sw,
		sh,
		width: Math.max(1, Math.round(output.width * shrink)),
		height: Math.max(1, Math.round(output.height * shrink))
	};
}
/** The stage is as wide as the page gives it; the frame is the largest of the shape that is asked for that fits it and a part of the window. */
function stageLayout(width, output, viewportHeight) {
	const ratio = output.width / output.height;
	const available = Math.max(40, width - 48);
	const frameHeight = Math.min(available / ratio, Math.max(160, viewportHeight * .6));
	const frameWidth = frameHeight * ratio;
	return {
		left: (width - frameWidth) / 2,
		top: 24,
		frameWidth,
		frameHeight,
		stageWidth: width,
		stageHeight: Math.round(frameHeight + 48)
	};
}
function box(left, top, width, height) {
	return {
		left: `${left}px`,
		top: `${top}px`,
		width: `${Math.max(0, width)}px`,
		height: `${Math.max(0, height)}px`
	};
}
/** The frame, and the four boxes that dim what lies around it. */
function boxes(layout) {
	const { left, top, frameWidth, frameHeight, stageWidth, stageHeight } = layout;
	return {
		frame: box(left, top, frameWidth, frameHeight),
		top: box(0, 0, stageWidth, top),
		bottom: box(0, top + frameHeight, stageWidth, stageHeight - top - frameHeight),
		left: box(0, top, left, frameHeight),
		right: box(left + frameWidth, top, stageWidth - left - frameWidth, frameHeight)
	};
}
/** Where the whole picture is drawn in the stage. */
function placement(source, layout, view) {
	const scale = coverScale(source, {
		width: layout.frameWidth,
		height: layout.frameHeight
	}) * view.zoom;
	return {
		x: layout.left + layout.frameWidth / 2 - view.cx * scale,
		y: layout.top + layout.frameHeight / 2 - view.cy * scale,
		width: source.width * scale,
		height: source.height * scale
	};
}
/** The pixels of the screen for each pixel of the page. */
function pixelRatio() {
	return window.devicePixelRatio || 1;
}
function paintPicture(canvas, bitmap, source, layout, view) {
	const context = canvas.getContext("2d");
	const ratio = pixelRatio();
	const spot = placement(source, layout, view);
	if (context === null) return;
	context.setTransform(ratio, 0, 0, ratio, 0, 0);
	context.clearRect(0, 0, layout.stageWidth, layout.stageHeight);
	context.imageSmoothingQuality = "high";
	context.drawImage(bitmap, spot.x, spot.y, spot.width, spot.height);
}
function drawPart(context, bitmap, crop, onWhite) {
	if (onWhite) {
		context.fillStyle = "#ffffff";
		context.fillRect(0, 0, crop.width, crop.height);
	}
	context.drawImage(bitmap, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, crop.width, crop.height);
}
function fileOfAddress(address, type, name) {
	if (!address.startsWith(`data:${type};base64,`)) return null;
	return new File([Uint8Array.from(atob(address.slice(address.indexOf(",") + 1)), (character) => character.charCodeAt(0))], name, { type });
}
/**
* Makes the file from the part inside the frame, at once: a data address is written by the canvas in one step, where a blob arrives later than the
* next step of a scenario. A jpeg is put on white first, because it has no transparency.
*/
function makeCropFile(bitmap, source, view, frame, output, kind, quality) {
	const crop = part$1(view, source, frame, output);
	const canvas = document.createElement("canvas");
	const context = canvas.getContext("2d");
	canvas.width = crop.width;
	canvas.height = crop.height;
	if (context === null) return null;
	drawPart(context, bitmap, crop, kind === "jpeg");
	return fileOfAddress(canvas.toDataURL(`image/${kind}`, quality / 100), `image/${kind}`, kind === "png" ? "cropped.png" : "cropped.jpg");
}
/** The classes of the area that shows the picture. */
var STAGE = [
	"relative w-full max-w-full touch-none select-none overflow-hidden rounded-(--studeo-radius-container) border-2 border-transparent bg-(color:--studeo-color-surface) cursor-grab active:cursor-grabbing",
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)",
	"group-data-[studeo-invalid]/crop:border-(color:--studeo-color-danger-text)"
];
/** The four boxes that dim the part outside the frame. */
var DIMS = [
	"top",
	"bottom",
	"left",
	"right"
];
var DIM = "pointer-events-none absolute bg-(color:--studeo-color-overlay)";
// components/cropper.ts
function cropState() {
	return reactive({
		shown: false,
		bitmap: null,
		source: {
			width: 1,
			height: 1
		},
		view: home({
			width: 1,
			height: 1
		}),
		layout: {
			left: 0,
			top: 0,
			frameWidth: 1,
			frameHeight: 1,
			stageWidth: 0,
			stageHeight: 0
		},
		limit: 1,
		error: null,
		status: "",
		busy: false,
		turn: 0,
		ready: Promise.resolve()
	});
}
/** The frame, in pixels of the screen. */
function frameOf(crop) {
	return {
		width: crop.layout.frameWidth,
		height: crop.layout.frameHeight
	};
}
function refit(crop, output, maxZoom) {
	crop.limit = zoomLimit(crop.source, frameOf(crop), output, maxZoom);
	crop.view = clamp(crop.view, crop.source, frameOf(crop), crop.limit);
}
/** Sizes the stage to the width the page gives it, and keeps the picture covering the frame. */
function applyLayout(crop, width, output, viewportHeight, maxZoom) {
	crop.layout = stageLayout(width, output, viewportHeight);
	if (crop.bitmap !== null) refit(crop, output, maxZoom);
}
function moveView(crop, dx, dy) {
	crop.view = pan(crop.view, crop.source, frameOf(crop), crop.limit, dx, dy);
}
/** Sets the zoom, keeping the point of the picture under the anchor (measured from the middle of the frame) where it is. */
function zoomView(crop, zoom, ax, ay) {
	crop.view = zoomAt(crop.view, crop.source, frameOf(crop), crop.limit, zoom, ax, ay);
}
function homeView(crop) {
	crop.view = clamp(home(crop.source), crop.source, frameOf(crop), crop.limit);
}
function releaseBitmap(crop) {
	crop.bitmap?.close();
	crop.bitmap = null;
}
/** The picture that was decoded: it is kept when no other picture was chosen since, and the view starts at its middle. */
function adoptBitmap(crop, bitmap, turn, output, maxZoom) {
	if (turn !== crop.turn) {
		bitmap.close();
		return;
	}
	crop.bitmap = bitmap;
	crop.busy = false;
	crop.source = {
		width: bitmap.width,
		height: bitmap.height
	};
	crop.view = home(crop.source);
	refit(crop, output, maxZoom);
}
// components/cropKeys.ts
var ARROWS = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1]
};
var ZOOMS = {
	"+": 1.1,
	"=": 1.1,
	"-": 1 / 1.1
};
var PLAIN = {
	"0": { kind: "home" },
	"Home": { kind: "home" },
	"Enter": { kind: "crop" }
};
/** One twentieth of the frame for an arrow key, one fifth with Shift. */
function moveOf(arrow, shift, frame) {
	const step = shift ? .2 : .05;
	return {
		kind: "move",
		dx: arrow[0] * frame.width * step,
		dy: arrow[1] * frame.height * step
	};
}
/** What a key does on the crop area, or null for a key it does not answer. */
function keyAction(key, shift, frame) {
	const arrow = ARROWS[key];
	const factor = ZOOMS[key];
	if (arrow !== void 0) return moveOf(arrow, shift, frame);
	return factor === void 0 ? PLAIN[key] ?? null : {
		kind: "zoom",
		factor
	};
}
// components/cropPointer.ts
function middle(first, second) {
	return {
		x: (first.x + second.x) / 2,
		y: (first.y + second.y) / 2
	};
}
function gap(first, second) {
	return Math.hypot(first.x - second.x, first.y - second.y);
}
/** One pointer drags the picture; with a second pointer the pair scales it by the change of their distance and moves it by the change of their middle. */
function gestureOf(before, after, other, centre) {
	if (other === null) return {
		dx: after.x - before.x,
		dy: after.y - before.y,
		factor: 1,
		anchor: {
			x: 0,
			y: 0
		}
	};
	const from = middle(before, other);
	const to = middle(after, other);
	const was = gap(before, other);
	return {
		dx: to.x - from.x,
		dy: to.y - from.y,
		factor: was > 0 ? gap(after, other) / was : 1,
		anchor: {
			x: to.x - centre.x,
			y: to.y - centre.y
		}
	};
}
// components/cropControls.ts
function pointOf(event) {
	return {
		x: event.clientX,
		y: event.clientY
	};
}
/** The middle of the frame, in the coordinates of the page. */
function centreOf(crop, event) {
	const box = event.currentTarget.getBoundingClientRect();
	return {
		x: box.left + crop.layout.left + crop.layout.frameWidth / 2,
		y: box.top + crop.layout.top + crop.layout.frameHeight / 2
	};
}
/** Scales the picture by a factor around an anchor, measured from the middle of the frame. */
function scaleBy(crop, factor, anchor = {
	x: 0,
	y: 0
}) {
	zoomView(crop, crop.view.zoom * factor, anchor.x, anchor.y);
}
function follow(crop, gesture) {
	scaleBy(crop, gesture.factor, gesture.anchor);
	moveView(crop, gesture.dx, gesture.dy);
}
function otherPointer(pointers, id) {
	return [...pointers.entries()].find(([other]) => other !== id)?.[1] ?? null;
}
function pressPointer(pointers, event) {
	try {
		event.currentTarget.setPointerCapture(event.pointerId);
	} catch {}
	pointers.set(event.pointerId, pointOf(event));
}
function releasePointer(pointers, event) {
	pointers.delete(event.pointerId);
}
/** A pointer that is down moved: the picture follows it, alone or with the other pointer. */
function dragPicture(crop, pointers, event) {
	const before = pointers.get(event.pointerId);
	if (before === void 0) return;
	pointers.set(event.pointerId, pointOf(event));
	follow(crop, gestureOf(before, pointOf(event), otherPointer(pointers, event.pointerId), centreOf(crop, event)));
}
function lineDelta(event) {
	return event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
}
/** The wheel over the stage scales the picture around the pointer. */
function wheelPicture(crop, event) {
	const centre = centreOf(crop, event);
	const at = pointOf(event);
	scaleBy(crop, Math.exp(-lineDelta(event) * .002), {
		x: at.x - centre.x,
		y: at.y - centre.y
	});
}
/** Does what a key asks of the picture that is not the crop itself. */
function adjust(crop, action) {
	if (action.kind === "move") moveView(crop, action.dx, action.dy);
	else if (action.kind === "zoom") scaleBy(crop, action.factor);
	else homeView(crop);
}
/** Does what a key asks; the crop itself is the business of the component. */
function performKey(crop, action, cropPicture) {
	if (action.kind === "crop") cropPicture();
	else adjust(crop, action);
}
function isForStage(event, live) {
	return live && !event.ctrlKey && !event.metaKey && !event.altKey && event.target === event.currentTarget;
}
/** A key pressed on the stage itself: moves and scales the picture, or asks for the crop. */
function keyOnStage(crop, event, live, cropPicture) {
	const action = isForStage(event, live) ? keyAction(event.key, event.shiftKey, frameOf(crop)) : null;
	if (action !== null) {
		event.preventDefault();
		performKey(crop, action, cropPicture);
	}
}
function isPrimary(event, live) {
	return live && (event.pointerType !== "mouse" || event.button === 0);
}
/** A pointer went down on the stage: the main button of a mouse, a finger or a pen. */
function pressOnStage(pointers, event, live) {
	if (isPrimary(event, live)) pressPointer(pointers, event);
}
// components/cropFlow.ts
function hasResult(flow) {
	return (flow.parts.result().files?.length ?? 0) > 0;
}
function clearResult(flow) {
	if (hasResult(flow)) {
		setInputFiles(flow.parts.result(), []);
		announceChange(flow.parts.result());
		flow.emitFile(null);
	}
}
/** Goes back to choosing a picture: the stage goes, and the file that was made is taken away. */
function showChooser(flow) {
	flow.crop.turn++;
	releaseBitmap(flow.crop);
	flow.crop.busy = false;
	flow.crop.shown = false;
	flow.crop.status = "";
	clearResult(flow);
}
function isMeasurable(element) {
	return element !== null && element.clientWidth > 0;
}
/** Sizes the stage to the width that the page gives it. */
function layoutStage(flow) {
	const element = flow.parts.stage();
	if (isMeasurable(element)) applyLayout(flow.crop, element.clientWidth, flow.settings().output, window.innerHeight, flow.settings().maxZoom);
}
function failed(flow, turn) {
	if (turn === flow.crop.turn) {
		showChooser(flow);
		flow.parts.chooser()?.clear();
		flow.crop.error = flow.message("image-crop.unreadable");
	}
}
function decode(flow, file, turn) {
	const { output, maxZoom } = flow.settings();
	return createImageBitmap(file).then((bitmap) => adoptBitmap(flow.crop, bitmap, turn, output, maxZoom), () => failed(flow, turn));
}
function measure(flow) {
	layoutStage(flow);
	flow.parts.stage()?.focus({ preventScroll: true });
}
/** Shows the stage at once, so that the user sees the choice taken, and decodes the picture while it is empty. */
function loadPicture(flow, file) {
	const turn = ++flow.crop.turn;
	flow.crop.error = null;
	flow.crop.status = "";
	releaseBitmap(flow.crop);
	flow.crop.busy = true;
	flow.crop.shown = true;
	flow.crop.ready = nextTick().then(() => measure(flow)).then(() => decode(flow, file, turn));
}
function deliver(flow, file) {
	flow.crop.error = null;
	setInputFiles(flow.parts.result(), [file]);
	announceChange(flow.parts.result());
	flow.emitFile(file);
	flow.crop.status = flow.message("image-crop.done");
}
function makeFile(flow, bitmap) {
	const { crop } = flow;
	const { output, kind, quality } = flow.settings();
	const file = makeCropFile(bitmap, crop.source, crop.view, frameOf(crop), output, kind, quality);
	if (file === null) crop.error = flow.message("image-crop.unreadable");
	else deliver(flow, file);
}
/**
* Makes the file while the control says that it is busy. The file is made in one step, and Vue writes the page at the next tick, so the control waits for that tick
* once the word is set: otherwise "busy" would be set and cleared inside one task and never reach the page.
*/
async function makeResult(flow) {
	const { crop } = flow;
	const { bitmap } = crop;
	if (bitmap === null) return;
	crop.busy = true;
	await nextTick();
	try {
		makeFile(flow, bitmap);
	} finally {
		crop.busy = false;
	}
}
function canCrop(flow) {
	return flow.crop.shown && !flow.settings().disabled;
}
/** Keeps the part inside the frame: waits for the picture, if it is still being read, and puts the file in the input. */
function cropPicture(flow) {
	if (canCrop(flow)) flow.crop.ready.then(() => makeResult(flow));
}
/** The button that chooses another picture: the chooser comes back empty and takes the focus. */
function chooseAnother(flow) {
	showChooser(flow);
	flow.parts.chooser()?.clear();
	flow.parts.zone()?.focus();
}
function isChooser(target) {
	return target instanceof HTMLInputElement && target.matches("[data-studeo-file-input-control]");
}
/** The chooser held a file, or none: the stage shows the picture, or the chooser comes back. Changes of other controls are not its business. */
function chosenPicture(flow, event) {
	if (!isChooser(event.target)) return;
	const file = event.target.files?.[0];
	if (file === void 0) showChooser(flow);
	else loadPicture(flow, file);
}
// components/StudeoImageCrop.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$16 = [
	"aria-busy",
	"data-studeo-invalid",
	"data-studeo-disabled",
	"data-studeo-loading",
	"data-text-done",
	"data-text-unreadable"
];
var _hoisted_2$11 = ["hidden"];
var _hoisted_3$8 = [
	"hidden",
	"tabindex",
	"aria-label",
	"aria-describedby"
];
var _hoisted_4$7 = ["width", "height"];
var _hoisted_5$6 = ["id"];
var _hoisted_6$5 = {
	"data-studeo-image-crop-status": "",
	role: "status",
	class: "min-h-5 text-sm text-(color:--studeo-color-text-muted)"
};
var _hoisted_7$1 = {
	key: 1,
	"data-studeo-image-crop-error": ""
};
var _hoisted_8$1 = [
	"id",
	"name",
	"accept",
	"disabled",
	"hidden"
];
// components/StudeoImageCrop.vue
var StudeoImageCrop_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	studeoControl: true,
	__name: "StudeoImageCrop",
	props: {
		modelValue: { default: void 0 },
		outputWidth: {},
		outputHeight: {},
		type: { default: "jpeg" },
		quality: { default: 92 },
		maxZoom: { default: 4 },
		accept: { default: "image/jpeg,image/png,image/webp,image/gif" },
		maxSize: { default: void 0 },
		name: { default: void 0 },
		label: { default: void 0 },
		hint: { default: void 0 },
		error: { default: void 0 },
		progress: { default: void 0 },
		disabled: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 },
		stageClass: { default: void 0 }
	},
	emits: ["update:modelValue"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const message = useMessages();
		const { attrs, id, controlAttributes } = useChoice("image-crop", props, [
			"class",
			"id",
			"name",
			"accept",
			"multiple"
		]);
		const crop = cropState();
		const pointers = /* @__PURE__ */ new Map();
		const live = ref(false);
		const stage = ref(null);
		const canvas = ref(null);
		const result = ref(null);
		const chooser = ref(null);
		const chooserBox = ref(null);
		const flow = {
			crop,
			settings: () => ({
				output: {
					width: props.outputWidth,
					height: props.outputHeight
				},
				maxZoom: props.maxZoom,
				kind: props.type,
				quality: props.quality,
				disabled: props.disabled
			}),
			parts: {
				stage: () => stage.value,
				result: () => result.value,
				chooser: () => chooser.value,
				zone: () => chooserBox.value?.querySelector("[data-studeo-file-input-zone]") ?? null
			},
			message,
			emitFile: (file) => emit("update:modelValue", file)
		};
		let observer = null;
		let frameRequest = 0;
		const styles = computed(() => boxes(crop.layout));
		const invalid = computed(() => isInvalid());
		const loading = computed(() => isLoading(props.progress));
		const zoomText = computed(() => `${Math.round(crop.view.zoom * 100)}%`);
		function isInvalid() {
			return isFilled$1(props.error) || crop.error !== null || chooser.value?.unwelcome === true;
		}
		/** Whether the picture can be moved: there is one, and the control is not disabled. */
		function isLive() {
			return !props.disabled && crop.bitmap !== null;
		}
		function canPaint() {
			return canvas.value !== null && crop.bitmap !== null;
		}
		function paint() {
			frameRequest = 0;
			if (canPaint()) paintPicture(canvas.value, crop.bitmap, crop.source, crop.layout, crop.view);
		}
		function schedulePaint() {
			frameRequest = frameRequest === 0 ? requestAnimationFrame(paint) : frameRequest;
		}
		watch(() => [
			crop.bitmap,
			crop.view.zoom,
			crop.view.cx,
			crop.view.cy,
			crop.layout.stageWidth,
			crop.layout.stageHeight
		], schedulePaint, { flush: "post" });
		onMounted(() => {
			live.value = true;
			observer = new ResizeObserver(() => layoutStage(flow));
			observer.observe(stage.value);
		});
		onBeforeUnmount(() => {
			observer?.disconnect();
			cancelAnimationFrame(frameRequest);
			releaseBitmap(crop);
		});
		const key = (event) => keyOnStage(crop, event, isLive(), () => cropPicture(flow));
		const down = (event) => pressOnStage(pointers, event, isLive());
		/** A handler that does its work only while the picture can be moved. */
		function whenLive(work) {
			return (event) => isLive() ? work(event) : void 0;
		}
		const drag = whenLive((event) => dragPicture(crop, pointers, event));
		const wheel = whenLive((event) => wheelPicture(crop, event));
		const zoomTo = whenLive((event) => zoomView(crop, event.target.valueAsNumber, 0, 0));
		const zoomBy = (factor) => isLive() ? scaleBy(crop, factor) : void 0;
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-image-crop": "",
				"aria-busy": unref(crop).busy ? "true" : "false",
				"data-studeo-invalid": invalid.value ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				"data-studeo-loading": loading.value ? "" : void 0,
				"data-text-done": unref(message)("image-crop.done"),
				"data-text-unreadable": unref(message)("image-crop.unreadable"),
				class: normalizeClass(["group/crop flex flex-col gap-3 text-(color:--studeo-color-text) text-base", unref(attrs).class]),
				onChange: _cache[8] || (_cache[8] = ($event) => unref(chosenPicture)(flow, $event))
			}, [
				createElementVNode("div", {
					ref_key: "chooserBox",
					ref: chooserBox,
					"data-studeo-image-crop-file": "",
					hidden: !live.value || unref(crop).shown
				}, [createVNode(StudeoFileInput_default, mergeProps({
					ref_key: "chooser",
					ref: chooser
				}, {
					label: __props.label,
					hint: __props.hint,
					error: __props.error,
					accept: __props.accept,
					maxSize: __props.maxSize,
					disabled: __props.disabled
				}), {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(message)("image-crop.choose")), 1)]),
					_: 1
				}, 16)], 8, _hoisted_2$11),
				createElementVNode("div", {
					ref_key: "stage",
					ref: stage,
					"data-studeo-image-crop-stage": "",
					hidden: !unref(crop).shown,
					role: "group",
					tabindex: __props.disabled ? -1 : 0,
					"aria-label": unref(message)("image-crop.stage"),
					"aria-describedby": `${unref(id)}-keys`,
					style: normalizeStyle({ height: `${unref(crop).layout.stageHeight}px` }),
					class: normalizeClass([unref(STAGE), __props.stageClass]),
					onKeydown: key,
					onPointerdown: down,
					onPointermove: _cache[0] || (_cache[0] = (...args) => unref(drag) && unref(drag)(...args)),
					onPointerup: _cache[1] || (_cache[1] = ($event) => unref(releasePointer)(unref(pointers), $event)),
					onPointercancel: _cache[2] || (_cache[2] = ($event) => unref(releasePointer)(unref(pointers), $event)),
					onWheel: _cache[3] || (_cache[3] = withModifiers((...args) => unref(wheel) && unref(wheel)(...args), ["prevent"]))
				}, [
					createElementVNode("canvas", {
						ref_key: "canvas",
						ref: canvas,
						"aria-hidden": "true",
						class: "absolute inset-0 block h-full w-full",
						width: Math.round(unref(crop).layout.stageWidth * unref(pixelRatio)()),
						height: Math.round(unref(crop).layout.stageHeight * unref(pixelRatio)())
					}, null, 8, _hoisted_4$7),
					(openBlock(true), createElementBlock(Fragment, null, renderList(unref(DIMS), (side) => {
						return openBlock(), createElementBlock("div", {
							key: side,
							class: normalizeClass(unref(DIM)),
							style: normalizeStyle(styles.value[side])
						}, null, 6);
					}), 128)),
					createElementVNode("div", {
						"data-frame": "",
						class: "pointer-events-none absolute border-2 border-(color:--studeo-color-surface)",
						style: normalizeStyle(styles.value.frame)
					}, null, 4)
				], 46, _hoisted_3$8),
				createElementVNode("p", {
					id: `${unref(id)}-keys`,
					class: "sr-only"
				}, toDisplayString(unref(message)("image-crop.keys")), 9, _hoisted_5$6),
				createVNode(CropControls_default, {
					shown: unref(crop).shown,
					disabled: __props.disabled,
					loading: loading.value,
					limit: unref(crop).limit,
					zoom: unref(crop).view.zoom,
					"zoom-text": zoomText.value,
					onZoomIn: _cache[4] || (_cache[4] = ($event) => zoomBy(1.1)),
					onZoomOut: _cache[5] || (_cache[5] = ($event) => zoomBy(1 / 1.1)),
					onZoomTo: unref(zoomTo),
					onCrop: _cache[6] || (_cache[6] = ($event) => unref(cropPicture)(flow)),
					onChange: _cache[7] || (_cache[7] = ($event) => unref(chooseAnother)(flow))
				}, null, 8, [
					"shown",
					"disabled",
					"loading",
					"limit",
					"zoom",
					"zoom-text",
					"onZoomTo"
				]),
				__props.progress !== void 0 ? (openBlock(), createBlock(CropProgress_default, {
					key: 0,
					percent: Math.min(100, Math.max(0, Math.round(__props.progress)))
				}, null, 8, ["percent"])) : createCommentVNode("", true),
				createElementVNode("p", _hoisted_6$5, toDisplayString(unref(crop).status), 1),
				unref(crop).error !== null ? (openBlock(), createElementBlock("div", _hoisted_7$1, [createVNode(StudeoError_default, null, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(crop).error), 1)]),
					_: 1
				})])) : createCommentVNode("", true),
				createElementVNode("input", mergeProps({
					id: unref(id),
					ref_key: "result",
					ref: result,
					"data-studeo-image-crop-control": "",
					type: "file",
					name: __props.name,
					accept: __props.accept,
					disabled: __props.disabled,
					hidden: live.value
				}, unref(controlAttributes)(), { class: __props.controlClass }), null, 16, _hoisted_8$1)
			], 42, _hoisted_1$16);
		};
	}
});
// components/StudeoAvatarUpload.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$15 = [
	"data-studeo-invalid",
	"data-studeo-disabled",
	"data-studeo-loading"
];
// components/StudeoAvatarUpload.vue
var StudeoAvatarUpload_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "StudeoAvatarUpload",
	props: {
		modelValue: { default: void 0 },
		name: {},
		src: { default: void 0 },
		srcset: { default: void 0 },
		outputWidth: {},
		outputHeight: {},
		accept: { default: "image/jpeg,image/png,image/webp,image/gif" },
		maxSize: { default: void 0 },
		error: { default: void 0 },
		progress: { default: void 0 },
		removable: {
			type: Boolean,
			default: false
		},
		disabled: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 },
		currentClass: { default: void 0 },
		cropClass: { default: void 0 }
	},
	emits: ["update:modelValue", "remove"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const message = useMessages();
		const attrs = useAttrs();
		const loading = computed(() => isLoading(props.progress));
		const cropAttributes = computed(() => Object.fromEntries(Object.entries(attrs).filter(([name]) => name !== "class")));
		/** Tells the host that the user asked for the picture to go: by the event of the component and by an event that bubbles from the button. */
		function remove(event) {
			event.currentTarget.dispatchEvent(new CustomEvent("studeo-avatar-upload-remove", { bubbles: true }));
			emit("remove");
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-avatar-upload": "",
				"data-studeo-invalid": unref(isFilled$1)(__props.error) ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				"data-studeo-loading": loading.value ? "" : void 0,
				class: normalizeClass(["flex flex-col items-start gap-4 text-(color:--studeo-color-text) text-base sm:flex-row", unref(attrs).class])
			}, [createElementVNode("div", {
				"data-studeo-avatar-upload-current": "",
				class: normalizeClass(["flex shrink-0 flex-col items-center gap-2", __props.currentClass])
			}, [createVNode(StudeoAvatar_default, {
				name: __props.name,
				src: __props.src,
				srcset: __props.srcset,
				size: "xl"
			}, null, 8, [
				"name",
				"src",
				"srcset"
			]), __props.removable ? (openBlock(), createBlock(StudeoButton_default, {
				key: 0,
				"data-studeo-avatar-upload-remove": "",
				variant: "ghost",
				size: "sm",
				disabled: __props.disabled || loading.value,
				onClick: remove
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(unref(message)("avatar-upload.remove")), 1)]),
				_: 1
			}, 8, ["disabled"])) : createCommentVNode("", true)], 2), createVNode(StudeoImageCrop_default, mergeProps({
				"model-value": __props.modelValue,
				"data-studeo-avatar-upload-control": "",
				"output-width": __props.outputWidth,
				"output-height": __props.outputHeight,
				accept: __props.accept,
				"max-size": __props.maxSize,
				error: __props.error,
				progress: __props.progress,
				disabled: __props.disabled,
				"control-class": __props.controlClass
			}, cropAttributes.value, {
				class: ["min-w-0 flex-1", __props.cropClass],
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => emit("update:modelValue", $event))
			}), null, 16, [
				"model-value",
				"output-width",
				"output-height",
				"accept",
				"max-size",
				"error",
				"progress",
				"disabled",
				"control-class",
				"class"
			])], 10, _hoisted_1$15);
		};
	}
});
// components/StudeoBadge.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$14 = {
	key: 0,
	"data-studeo-badge-dot": "",
	"aria-hidden": "true",
	class: "size-1.5 rounded-(--studeo-radius-pill) bg-current"
};
var _hoisted_2$10 = {
	key: 1,
	"data-studeo-badge-icon": "",
	class: "inline-flex items-center"
};
var ROOT$7 = "inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium rounded-(--studeo-radius-pill)";
// components/StudeoBadge.vue
var StudeoBadge_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoBadge",
	props: {
		variant: { default: "neutral" },
		size: { default: "md" },
		icon: { default: void 0 },
		dot: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		const slots = useSlots();
		const variants = {
			neutral: "bg-(color:--studeo-color-field) text-(color:--studeo-color-text-muted)",
			accent: "bg-(color:--studeo-color-accent-subtle) text-(color:--studeo-color-accent-text)",
			info: "bg-(color:--studeo-color-info-subtle) text-(color:--studeo-color-info-text)",
			success: "bg-(color:--studeo-color-success-subtle) text-(color:--studeo-color-success-text)",
			warning: "bg-(color:--studeo-color-warning-subtle) text-(color:--studeo-color-warning-text)",
			danger: "bg-(color:--studeo-color-danger-subtle) text-(color:--studeo-color-danger-text)"
		};
		const sizes = {
			sm: "h-5 px-2 text-xs",
			md: "h-6 px-2.5 text-sm"
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("span", {
				"data-studeo-badge": "",
				class: normalizeClass([
					ROOT$7,
					variants[__props.variant] ?? variants.neutral,
					sizes[__props.size] ?? sizes.md
				])
			}, [
				__props.dot ? (openBlock(), createElementBlock("span", _hoisted_1$14)) : createCommentVNode("", true),
				unref(slots).icon !== void 0 || __props.icon !== void 0 && __props.icon !== "" ? (openBlock(), createElementBlock("span", _hoisted_2$10, [renderSlot(_ctx.$slots, "icon", {}, () => [createVNode(StudeoIcon_default, {
					name: __props.icon ?? "",
					size: "sm"
				}, null, 8, ["name"])])])) : createCommentVNode("", true),
				renderSlot(_ctx.$slots, "default")
			], 2);
		};
	}
});
// components/StudeoCard.vue?vue&type=script&lang.ts
var BASE$3 = "bg-(color:--studeo-color-surface) rounded-(--studeo-radius-container)";
var variants = {
	outline: "border border-(color:--studeo-color-border)",
	raised: "shadow-xs"
};
var HEADER = "p-4 border-b border-(color:--studeo-color-border)";
var BODY = "p-6";
var FOOTER$1 = "p-4 border-t border-(color:--studeo-color-border)";
/** A header or a footer is a part only while its slot shows something; the body is always there. */
function part(slots, name, classes) {
	const nodes = slots[name]?.();
	return hasContent(nodes) ? h("div", {
		[`data-studeo-card-${name}`]: "",
		class: classes
	}, nodes) : null;
}
function render$6(slots, variant) {
	const body = h("div", {
		"data-studeo-card-body": "",
		class: BODY
	}, slots.default?.());
	return h("div", {
		"data-studeo-card": "",
		class: [BASE$3, variants[variant] ?? ""]
	}, [
		part(slots, "header", HEADER),
		body,
		part(slots, "footer", FOOTER$1)
	]);
}
// components/StudeoCard.vue
var StudeoCard_default = defineComponent({
	name: "StudeoCard",
	props: { variant: {
		type: String,
		default: "outline"
	} },
	setup(props, { slots }) {
		return () => render$6(slots, props.variant);
	}
});
// components/StudeoCheckbox.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$13 = [
	"data-studeo-checked",
	"data-studeo-indeterminate",
	"data-studeo-invalid",
	"data-studeo-disabled"
];
var _hoisted_2$9 = { class: "relative inline-flex shrink-0" };
var _hoisted_3$7 = [
	"id",
	"checked",
	"disabled",
	"aria-checked",
	"aria-invalid",
	"aria-describedby"
];
var _hoisted_4$6 = {
	"data-studeo-checkbox-label": "",
	class: "flex flex-col"
};
var _hoisted_5$5 = ["id"];
var _hoisted_6$4 = ["id"];
var MARK = "pointer-events-none absolute inset-0 invisible peer-disabled:opacity-50 text-(color:--studeo-color-accent-foreground)";
// components/StudeoCheckbox.vue
var StudeoCheckbox_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "StudeoCheckbox",
	props: {
		modelValue: {
			type: Boolean,
			default: void 0
		},
		label: { default: void 0 },
		hint: { default: void 0 },
		error: { default: void 0 },
		checked: {
			type: Boolean,
			default: false
		},
		indeterminate: {
			type: Boolean,
			default: false
		},
		disabled: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 }
	},
	emits: [
		"update:modelValue",
		"update:checked",
		"update:indeterminate"
	],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const { attrs, id, invalid, describedBy, controlAttributes } = useChoice("checkbox", props, [
			"class",
			"id",
			"aria-checked",
			"aria-invalid",
			"aria-describedby"
		]);
		const control = useTemplateRef("control");
		const on = ref(props.modelValue ?? props.checked);
		const mixed = ref(props.indeterminate);
		const BOX = [
			"block size-4 rounded-(--studeo-radius-control) border-2",
			"border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-surface)",
			"peer-checked:border-(color:--studeo-color-accent) peer-checked:bg-(color:--studeo-color-accent)",
			"peer-indeterminate:border-(color:--studeo-color-accent) peer-indeterminate:bg-(color:--studeo-color-accent)",
			"peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(color:--studeo-color-focus-ring)",
			"peer-disabled:opacity-50"
		];
		watch(() => props.checked, (value) => on.value = value);
		watch(() => props.modelValue, (value) => on.value = value ?? on.value);
		watch(() => props.indeterminate, (value) => mixed.value = value);
		watch(mixed, showMixed);
		onMounted(showMixed);
		/** The mixed state of a native checkbox is a property of the element, never an attribute. */
		function showMixed() {
			if (control.value !== null) control.value.indeterminate = mixed.value;
		}
		function change(event) {
			on.value = event.target.checked;
			mixed.value = false;
			emit("update:modelValue", on.value);
			emit("update:checked", on.value);
			emit("update:indeterminate", false);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-checkbox": "",
				"data-studeo-checked": on.value ? "" : void 0,
				"data-studeo-indeterminate": mixed.value ? "" : void 0,
				"data-studeo-invalid": unref(invalid) ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				class: normalizeClass([unref(ROOT$8), unref(attrs).class])
			}, [createElementVNode("div", { class: normalizeClass(unref(ROW)) }, [createElementVNode("span", _hoisted_2$9, [
				createElementVNode("input", mergeProps({
					id: unref(id),
					ref_key: "control",
					ref: control,
					type: "checkbox",
					"data-studeo-checkbox-control": "",
					checked: on.value,
					disabled: __props.disabled,
					"aria-checked": mixed.value ? "mixed" : void 0,
					"aria-invalid": unref(invalid) ? "true" : void 0,
					"aria-describedby": unref(describedBy) === "" ? void 0 : unref(describedBy)
				}, unref(controlAttributes)(), {
					class: [unref(CONTROL), __props.controlClass],
					onChange: change
				}), null, 16, _hoisted_3$7),
				createElementVNode("span", {
					"data-studeo-checkbox-box": "",
					"aria-hidden": "true",
					class: normalizeClass([BOX, unref(invalid) ? "border-(color:--studeo-color-danger-text)" : ""])
				}, null, 2),
				createVNode(StudeoIcon_default, {
					name: "check",
					class: normalizeClass([MARK, "peer-checked:visible peer-indeterminate:invisible"])
				}, null, 8, ["class"]),
				createVNode(StudeoIcon_default, {
					name: "minus",
					class: normalizeClass([MARK, "peer-indeterminate:visible"])
				}, null, 8, ["class"])
			]), createElementVNode("div", _hoisted_4$6, [createVNode(StudeoLabel_default, { for: unref(id) }, {
				default: withCtx(() => [unref(isFilled$1)(__props.label) ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [createTextVNode(toDisplayString(__props.label), 1)], 64)) : renderSlot(_ctx.$slots, "default", {}, void 0, void 0, 1)]),
				_: 3
			}, 8, ["for"]), unref(isFilled$1)(__props.hint) ? (openBlock(), createElementBlock("p", {
				key: 0,
				id: `${unref(id)}-hint`,
				class: normalizeClass(unref(HINT$1))
			}, toDisplayString(__props.hint), 11, _hoisted_5$5)) : createCommentVNode("", true)])], 2), unref(invalid) ? (openBlock(), createElementBlock("div", {
				key: 0,
				id: `${unref(id)}-error`,
				"data-studeo-checkbox-error": ""
			}, [createVNode(StudeoError_default, null, {
				default: withCtx(() => [createTextVNode(toDisplayString(__props.error), 1)]),
				_: 1
			})], 8, _hoisted_6$4)) : createCommentVNode("", true)], 10, _hoisted_1$13);
		};
	}
});
// components/StudeoCodeInput.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$12 = [
	"data-studeo-invalid",
	"data-studeo-disabled",
	"data-studeo-loading"
];
var _hoisted_2$8 = [
	"id",
	"disabled",
	"readonly",
	"aria-busy",
	"aria-invalid",
	"aria-describedby"
];
var _hoisted_3$6 = ["id"];
var _hoisted_4$5 = ["id"];
var ROOT$6 = "flex flex-col gap-2";
// components/StudeoCodeInput.vue
var StudeoCodeInput_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	studeoControl: true,
	__name: "StudeoCodeInput",
	props: {
		modelValue: { default: void 0 },
		length: { default: 6 },
		kind: { default: "numeric" },
		label: { default: void 0 },
		hint: { default: void 0 },
		error: { default: void 0 },
		disabled: {
			type: Boolean,
			default: false
		},
		loading: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 }
	},
	emits: ["update:modelValue"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const { attrs, id, invalid, controlInvalid, describedBy, controlAttributes } = useChoice("code", props, [
			"class",
			"id",
			"aria-invalid",
			"aria-describedby",
			"aria-busy"
		]);
		const CONTROL = [
			"self-start h-11 w-[calc(var(--studeo-code-length,6)*2ch+--spacing(6))] px-3 py-0 border-0 rounded-(--studeo-radius-control)",
			"bg-(color:--studeo-color-field) text-(color:--studeo-color-text)",
			"font-(family-name:--studeo-font-family-mono) text-lg tracking-[1ch]",
			"bg-size-[2ch_2px] bg-left-bottom bg-repeat-x bg-origin-content bg-clip-content",
			"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)",
			"disabled:cursor-not-allowed disabled:text-(color:--studeo-color-text-muted)"
		];
		const UNDERLINE = {
			invalid: "bg-[linear-gradient(to_right,var(--studeo-color-danger-text)_0_1ch,transparent_1ch)]",
			valid: "bg-[linear-gradient(to_right,var(--studeo-color-border-strong)_0_1ch,transparent_1ch)]"
		};
		const model = textModel(() => props.modelValue, (value) => emit("update:modelValue", value));
		const characters = computed(() => Math.max(1, Math.trunc(props.length)));
		/** What a code needs of its element; an attribute of the author with the same name wins, and the listeners of the author and of the model are both kept. */
		function defaults() {
			const numeric = props.kind !== "alphanumeric";
			return {
				type: "text",
				inputmode: numeric ? "numeric" : "text",
				autocomplete: "one-time-code",
				maxlength: characters.value,
				size: characters.value,
				pattern: numeric ? "[0-9]*" : void 0,
				spellcheck: "false"
			};
		}
		function controlProps() {
			return mergeProps(defaults(), controlAttributes(), model());
		}
		function controlClasses() {
			return [
				CONTROL,
				controlInvalid.value ? UNDERLINE.invalid : UNDERLINE.valid,
				props.controlClass
			];
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-code-input": "",
				style: normalizeStyle({ "--studeo-code-length": characters.value }),
				"data-studeo-invalid": unref(invalid) ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				"data-studeo-loading": __props.loading ? "" : void 0,
				class: normalizeClass([ROOT$6, unref(attrs).class])
			}, [
				unref(isFilled$1)(__props.label) ? (openBlock(), createBlock(StudeoLabel_default, {
					key: 0,
					for: unref(id)
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.label), 1)]),
					_: 1
				}, 8, ["for"])) : createCommentVNode("", true),
				createElementVNode("input", mergeProps({
					id: unref(id),
					"data-studeo-code-input-control": "",
					disabled: __props.disabled,
					readonly: __props.loading,
					"aria-busy": __props.loading ? "true" : void 0,
					"aria-invalid": unref(controlInvalid) ? "true" : void 0,
					"aria-describedby": unref(describedBy) === "" ? void 0 : unref(describedBy)
				}, controlProps(), { class: controlClasses() }), null, 16, _hoisted_2$8),
				unref(isFilled$1)(__props.hint) ? (openBlock(), createElementBlock("p", {
					key: 1,
					id: `${unref(id)}-hint`,
					class: normalizeClass(unref(HINT$1))
				}, toDisplayString(__props.hint), 11, _hoisted_3$6)) : createCommentVNode("", true),
				unref(invalid) ? (openBlock(), createElementBlock("div", {
					key: 2,
					id: `${unref(id)}-error`,
					"data-studeo-code-input-error": ""
				}, [createVNode(StudeoError_default, null, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.error), 1)]),
					_: 1
				})], 8, _hoisted_4$5)) : createCommentVNode("", true)
			], 14, _hoisted_1$12);
		};
	}
});
// components/StudeoInput.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$11 = [
	"data-studeo-invalid",
	"data-studeo-disabled",
	"data-studeo-readonly",
	"data-studeo-loading"
];
var _hoisted_2$7 = { class: "relative flex items-center" };
var _hoisted_3$5 = {
	key: 0,
	"data-studeo-input-icon": "",
	class: "pointer-events-none absolute left-3 inline-flex items-center text-(color:--studeo-color-text-muted)"
};
var _hoisted_4$4 = [
	"id",
	"type",
	"disabled",
	"readonly",
	"aria-busy",
	"aria-invalid",
	"aria-describedby"
];
var _hoisted_5$4 = ["id"];
var _hoisted_6$3 = ["id"];
// components/StudeoInput.vue
var StudeoInput_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	studeoControl: true,
	__name: "StudeoInput",
	props: {
		variant: { default: "outline" },
		size: { default: "md" },
		modelValue: { default: void 0 },
		type: { default: "text" },
		label: { default: void 0 },
		hint: { default: void 0 },
		error: { default: void 0 },
		icon: { default: void 0 },
		iconTrailing: { default: void 0 },
		viewable: {
			type: Boolean,
			default: false
		},
		disabled: {
			type: Boolean,
			default: false
		},
		readonly: {
			type: Boolean,
			default: false
		},
		loading: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 }
	},
	emits: ["update:modelValue"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const slots = useSlots();
		const message = useMessages();
		const revealed = ref(false);
		const model = textModel(() => props.modelValue, (value) => emit("update:modelValue", value));
		const { attrs, id, invalid, controlInvalid, describedBy, controlAttributes } = useChoice("input", props, [
			"class",
			"id",
			"type",
			"aria-invalid",
			"aria-describedby",
			"aria-busy"
		]);
		const CONTROL = [
			"w-full min-w-0 py-0 rounded-(--studeo-radius-control) text-inherit",
			"text-(color:--studeo-color-text) text-base",
			"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)",
			"disabled:cursor-not-allowed disabled:text-(color:--studeo-color-text-muted) aria-invalid:border-2 aria-invalid:border-(color:--studeo-color-danger-text)"
		];
		const variants = {
			outline: "border border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-field) hover:border-(color:--studeo-color-text-muted)",
			filled: "border border-transparent bg-(color:--studeo-color-surface)"
		};
		const sizes = {
			sm: "h-7",
			md: "h-9",
			lg: "h-11"
		};
		const reveal = {
			sm: {
				padding: "pr-7.5",
				offset: "right-7.5"
			},
			md: {
				padding: "pr-10",
				offset: "right-10"
			},
			lg: {
				padding: "pr-13",
				offset: "right-13"
			}
		};
		/** A part is shown when its slot is given or its prop names an icon. */
		function isGiven(slot, name) {
			return slot !== void 0 || isFilled$1(name);
		}
		function hasIcon() {
			return isGiven(slots.icon, props.icon);
		}
		function hasTrailingIcon() {
			return isGiven(slots["icon-trailing"], props.iconTrailing);
		}
		function isReveal() {
			return props.viewable && props.type === "password";
		}
		function isReadonly() {
			return props.readonly || props.loading;
		}
		/** The attributes of the author and the model of the value; the listeners of both are kept. */
		function controlProps() {
			return mergeProps(controlAttributes(), model());
		}
		function controlType() {
			return revealed.value ? "text" : props.type;
		}
		function paddingLeft() {
			return hasIcon() ? "pl-10" : "pl-3";
		}
		function paddingRight() {
			if (isReveal()) return (reveal[props.size] ?? reveal.md).padding;
			return hasTrailingIcon() ? "pr-10" : "pr-3";
		}
		function controlClasses() {
			return [
				CONTROL,
				props.loading ? "cursor-progress motion-safe:animate-pulse" : "",
				variants[props.variant],
				sizes[props.size],
				paddingLeft(),
				paddingRight(),
				props.controlClass
			];
		}
		function trailingClasses() {
			return ["pointer-events-none absolute inline-flex items-center text-(color:--studeo-color-text-muted)", isReveal() ? (reveal[props.size] ?? reveal.md).offset : "right-3"];
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-input": "",
				"data-studeo-invalid": unref(invalid) ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				"data-studeo-readonly": __props.readonly ? "" : void 0,
				"data-studeo-loading": __props.loading ? "" : void 0,
				class: normalizeClass([unref(ROOT$8), unref(attrs).class])
			}, [
				unref(isFilled$1)(__props.label) ? (openBlock(), createBlock(StudeoLabel_default, {
					key: 0,
					for: unref(id)
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.label), 1)]),
					_: 1
				}, 8, ["for"])) : createCommentVNode("", true),
				createElementVNode("div", _hoisted_2$7, [
					hasIcon() ? (openBlock(), createElementBlock("span", _hoisted_3$5, [renderSlot(_ctx.$slots, "icon", {}, () => [createVNode(StudeoIcon_default, {
						name: __props.icon ?? "",
						size: __props.size
					}, null, 8, ["name", "size"])])])) : createCommentVNode("", true),
					createElementVNode("input", mergeProps({
						id: unref(id),
						"data-studeo-input-control": "",
						type: controlType(),
						disabled: __props.disabled,
						readonly: isReadonly(),
						"aria-busy": __props.loading ? "true" : void 0,
						"aria-invalid": unref(controlInvalid) ? "true" : void 0,
						"aria-describedby": unref(describedBy) === "" ? void 0 : unref(describedBy)
					}, controlProps(), { class: controlClasses() }), null, 16, _hoisted_4$4),
					hasTrailingIcon() ? (openBlock(), createElementBlock("span", {
						key: 1,
						"data-studeo-input-icon-trailing": "",
						class: normalizeClass(trailingClasses())
					}, [renderSlot(_ctx.$slots, "icon-trailing", {}, () => [createVNode(StudeoIcon_default, {
						name: __props.iconTrailing ?? "",
						size: __props.size
					}, null, 8, ["name", "size"])])], 2)) : createCommentVNode("", true),
					isReveal() ? (openBlock(), createBlock(StudeoButton_default, {
						key: 2,
						"data-studeo-input-reveal": "",
						variant: "ghost",
						size: __props.size,
						disabled: __props.disabled,
						"aria-pressed": revealed.value ? "true" : "false",
						"aria-label": unref(message)("input.show-password"),
						class: "absolute right-0 top-0",
						onClick: _cache[0] || (_cache[0] = ($event) => revealed.value = !revealed.value)
					}, {
						default: withCtx(() => [createVNode(StudeoIcon_default, {
							name: "eye",
							size: __props.size,
							hidden: revealed.value ? "" : void 0
						}, null, 8, ["size", "hidden"]), createVNode(StudeoIcon_default, {
							name: "eye-off",
							size: __props.size,
							hidden: revealed.value ? void 0 : ""
						}, null, 8, ["size", "hidden"])]),
						_: 1
					}, 8, [
						"size",
						"disabled",
						"aria-pressed",
						"aria-label"
					])) : createCommentVNode("", true)
				]),
				unref(isFilled$1)(__props.hint) ? (openBlock(), createElementBlock("p", {
					key: 1,
					id: `${unref(id)}-hint`,
					class: normalizeClass(unref(HINT$1))
				}, toDisplayString(__props.hint), 11, _hoisted_5$4)) : createCommentVNode("", true),
				unref(invalid) ? (openBlock(), createElementBlock("div", {
					key: 2,
					id: `${unref(id)}-error`,
					"data-studeo-input-error": ""
				}, [createVNode(StudeoError_default, null, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.error), 1)]),
					_: 1
				})], 8, _hoisted_6$3)) : createCommentVNode("", true)
			], 10, _hoisted_1$11);
		};
	}
});
// components/StudeoLink.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$10 = [
	"href",
	"aria-disabled",
	"data-studeo-disabled",
	"aria-current",
	"data-studeo-current",
	"target",
	"rel"
];
var _hoisted_2$6 = {
	key: 0,
	"data-studeo-link-external": "",
	class: "sr-only"
};
var BASE$2 = "rounded-(--studeo-radius-control) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)";
// components/StudeoLink.vue
var StudeoLink_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoLink",
	props: {
		href: { default: void 0 },
		variant: { default: "default" },
		current: {
			type: Boolean,
			default: false
		},
		external: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		const props = __props;
		const message = useMessages();
		const variants = {
			default: "underline text-(color:--studeo-color-accent-text)",
			subtle: "text-(color:--studeo-color-text) hover:underline",
			button: "inline-flex h-9 items-center justify-center whitespace-nowrap border px-3 text-sm font-medium"
		};
		const BUTTON_COLOURS = {
			usable: "border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-surface) text-(color:--studeo-color-text) hover:bg-(color:--studeo-color-accent-subtle)",
			disabled: "border-(color:--studeo-color-border) bg-(color:--studeo-color-border) text-(color:--studeo-color-text-muted)"
		};
		/** A link with no address, or with an address that is not used, is a disabled link: not a link, out of reach of the keyboard and the pointer. */
		const usable = computed(() => isSafeUrl(props.href));
		function colours() {
			if (props.variant === "button") return usable.value ? BUTTON_COLOURS.usable : BUTTON_COLOURS.disabled;
			return usable.value ? "" : "text-(color:--studeo-color-text-muted)";
		}
		function classes() {
			return [
				BASE$2,
				props.current ? "font-medium" : "",
				usable.value ? "" : "pointer-events-none",
				variants[props.variant] ?? "",
				colours()
			];
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("a", {
				"data-studeo-link": "",
				href: usable.value ? __props.href : void 0,
				"aria-disabled": usable.value ? void 0 : "true",
				"data-studeo-disabled": usable.value ? void 0 : "",
				"aria-current": __props.current ? "page" : void 0,
				"data-studeo-current": __props.current ? "" : void 0,
				target: __props.external ? "_blank" : void 0,
				rel: __props.external ? "noopener noreferrer" : void 0,
				class: normalizeClass(classes())
			}, [renderSlot(_ctx.$slots, "default"), __props.external ? (openBlock(), createElementBlock("span", _hoisted_2$6, toDisplayString(unref(message)("link.external")), 1)) : createCommentVNode("", true)], 10, _hoisted_1$10);
		};
	}
});
// components/StudeoSelect.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$9 = [
	"data-studeo-invalid",
	"data-studeo-disabled",
	"data-studeo-loading"
];
var _hoisted_2$5 = { class: "relative flex items-center" };
var _hoisted_3$4 = [
	"id",
	"disabled",
	"aria-busy",
	"aria-invalid",
	"aria-describedby"
];
var _hoisted_4$3 = ["selected"];
var _hoisted_5$3 = ["value", "selected"];
var _hoisted_6$2 = {
	"data-studeo-select-chevron": "",
	class: "pointer-events-none absolute right-3 inline-flex items-center text-(color:--studeo-color-text-muted)"
};
var _hoisted_7 = ["id"];
var _hoisted_8 = ["id"];
// components/StudeoSelect.vue
var StudeoSelect_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	studeoControl: true,
	__name: "StudeoSelect",
	props: {
		variant: { default: "outline" },
		size: { default: "md" },
		modelValue: { default: void 0 },
		options: {},
		value: { default: void 0 },
		placeholder: { default: void 0 },
		label: { default: void 0 },
		hint: { default: void 0 },
		error: { default: void 0 },
		disabled: {
			type: Boolean,
			default: false
		},
		loading: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 }
	},
	emits: ["update:modelValue", "update:value"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const { attrs, id, invalid, controlInvalid, describedBy, controlAttributes } = useChoice("select", props, [
			"class",
			"id",
			"aria-invalid",
			"aria-describedby",
			"aria-busy"
		]);
		const chosen = ref(asText(props.modelValue ?? props.value));
		const CONTROL = [
			"w-full min-w-0 appearance-none py-0 rounded-(--studeo-radius-control) text-inherit",
			"text-(color:--studeo-color-text) text-base",
			"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)",
			"disabled:cursor-not-allowed disabled:text-(color:--studeo-color-text-muted) aria-invalid:border-2 aria-invalid:border-(color:--studeo-color-danger-text)",
			"pl-3 pr-10"
		];
		const variants = {
			outline: "border border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-field) hover:border-(color:--studeo-color-text-muted)",
			filled: "border border-transparent bg-(color:--studeo-color-surface)"
		};
		const sizes = {
			sm: "h-7",
			md: "h-9",
			lg: "h-11"
		};
		const items = computed(() => props.options.map(toItem));
		watch(() => props.value, (value) => chosen.value = asText(value));
		watch(() => props.modelValue, (value) => chosen.value = asText(value) ?? chosen.value);
		function asText(value) {
			return value === void 0 ? null : String(value);
		}
		/** An option is a text or a number, which is its own label, or an object with a value and a label. */
		function toItem(option) {
			return typeof option === "object" ? {
				value: String(option.value),
				label: String(option.label)
			} : {
				value: String(option),
				label: String(option)
			};
		}
		function isChosen(value) {
			return chosen.value !== null && value === chosen.value;
		}
		function controlClasses() {
			return [
				CONTROL,
				props.loading ? "cursor-progress motion-safe:animate-pulse" : "",
				variants[props.variant],
				sizes[props.size],
				props.controlClass
			];
		}
		function change(event) {
			chosen.value = event.target.value;
			emit("update:modelValue", chosen.value);
			emit("update:value", chosen.value);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-select": "",
				"data-studeo-invalid": unref(invalid) ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				"data-studeo-loading": __props.loading ? "" : void 0,
				class: normalizeClass([unref(ROOT$8), unref(attrs).class])
			}, [
				unref(isFilled$1)(__props.label) ? (openBlock(), createBlock(StudeoLabel_default, {
					key: 0,
					for: unref(id)
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.label), 1)]),
					_: 1
				}, 8, ["for"])) : createCommentVNode("", true),
				createElementVNode("div", _hoisted_2$5, [createElementVNode("select", mergeProps({
					id: unref(id),
					"data-studeo-select-control": "",
					disabled: __props.disabled,
					"aria-busy": __props.loading ? "true" : void 0,
					"aria-invalid": unref(controlInvalid) ? "true" : void 0,
					"aria-describedby": unref(describedBy) === "" ? void 0 : unref(describedBy)
				}, unref(controlAttributes)(), {
					class: controlClasses(),
					onChange: change
				}), [unref(isFilled$1)(__props.placeholder) ? (openBlock(), createElementBlock("option", {
					key: 0,
					value: "",
					disabled: "",
					hidden: "",
					selected: chosen.value === null
				}, toDisplayString(__props.placeholder), 9, _hoisted_4$3)) : createCommentVNode("", true), (openBlock(true), createElementBlock(Fragment, null, renderList(items.value, (item) => {
					return openBlock(), createElementBlock("option", {
						key: item.value,
						value: item.value,
						selected: isChosen(item.value)
					}, toDisplayString(item.label), 9, _hoisted_5$3);
				}), 128))], 16, _hoisted_3$4), createElementVNode("span", _hoisted_6$2, [createVNode(StudeoIcon_default, {
					name: "chevron-down",
					size: __props.size
				}, null, 8, ["size"])])]),
				unref(isFilled$1)(__props.hint) ? (openBlock(), createElementBlock("p", {
					key: 1,
					id: `${unref(id)}-hint`,
					class: normalizeClass(unref(HINT$1))
				}, toDisplayString(__props.hint), 11, _hoisted_7)) : createCommentVNode("", true),
				unref(invalid) ? (openBlock(), createElementBlock("div", {
					key: 2,
					id: `${unref(id)}-error`,
					"data-studeo-select-error": ""
				}, [createVNode(StudeoError_default, null, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.error), 1)]),
					_: 1
				})], 8, _hoisted_8)) : createCommentVNode("", true)
			], 10, _hoisted_1$9);
		};
	}
});
// components/StudeoPagination.vue?vue&type=script&lang.ts
var ROOT$5 = "flex flex-wrap items-center justify-between gap-3 text-sm";
var GROUP$1 = "flex flex-wrap items-center gap-3";
var SUMMARY = "text-(color:--studeo-color-text-muted)";
var CONTROLS_BOX = "flex items-center gap-2";
var DEFAULT_SIZES = [
	10,
	25,
	50,
	100
];
var CONTROLS = [
	"first",
	"previous",
	"next",
	"last"
];
/** The sizes of a page: the ones that are given (or the four of the default), the size of the list among them, whole numbers above zero, each once, from small to large. */
function sizesOf(props) {
	const all = [...props.perPageOptions ?? DEFAULT_SIZES, props.perPage].map((size) => Math.trunc(Number(size))).filter((size) => size > 0);
	return [...new Set(all)].sort((first, second) => first - second);
}
/** An empty list of sizes leaves the choice out; a list that is left out is the default list. */
function hasSizes(props) {
	return props.perPageOptions === void 0 || props.perPageOptions.length > 0;
}
/** A total below zero is no rows. */
function totalOf$1(props) {
	return Math.max(0, Math.trunc(Number(props.total)));
}
function summaryOf(props, message) {
	const total = totalOf$1(props);
	return message(total === 1 ? "pagination.summary-one" : "pagination.summary").replace(":total", String(total)).replace(":page", String(Math.trunc(props.currentPage))).replace(":last", String(Math.trunc(props.lastPage)));
}
/** Choosing a size sends the form at once, which asks the server for the first page of that size. */
function resize(event) {
	event.target.form?.requestSubmit();
}
/** A paging control is a link that looks like a button; without an address that is used it is a disabled link. */
function control(name, url, message) {
	const part = { [`data-studeo-pagination-${name}`]: "" };
	return h(StudeoLink_default, {
		...part,
		"aria-label": message(`pagination.${name}`),
		variant: "button",
		href: url
	}, () => message(`pagination.${name}-short`));
}
function controls(props, message) {
	const urls = {
		first: props.firstUrl,
		previous: props.previousUrl,
		next: props.nextUrl,
		last: props.lastUrl
	};
	return h("div", { class: CONTROLS_BOX }, CONTROLS.map((name) => control(name, urls[name], message)));
}
function pageSize(props, formId, message) {
	return h(StudeoSelect_default, {
		"data-studeo-pagination-per-page": "",
		form: formId,
		name: "per_page",
		"aria-label": message("pagination.per-page"),
		onChange: resize,
		size: "sm",
		options: sizesOf(props),
		value: props.perPage
	});
}
/** Without the id of a form, the pagination makes a form of its own. */
function makesOwnForm(props) {
	return props.form === void 0 || props.form === "";
}
function render$5(slots, props, id, message) {
	const ownForm = makesOwnForm(props);
	const formId = ownForm ? `${id}-form` : props.form;
	const form = ownForm ? h("form", {
		id: formId,
		method: "get",
		class: "hidden"
	}, slots.hidden?.()) : null;
	const summary = h("p", {
		"data-studeo-pagination-summary": "",
		"aria-live": "polite",
		class: SUMMARY
	}, summaryOf(props, message));
	const right = h("div", { class: GROUP$1 }, [hasSizes(props) ? pageSize(props, formId, message) : null, controls(props, message)]);
	return h("nav", {
		"data-studeo-pagination": "",
		id,
		"aria-label": message("pagination.pagination"),
		class: ROOT$5
	}, [
		form,
		summary,
		right
	]);
}
// components/StudeoPagination.vue
var StudeoPagination_default = defineComponent({
	name: "StudeoPagination",
	props: {
		currentPage: {
			type: Number,
			default: 1
		},
		lastPage: {
			type: Number,
			default: 1
		},
		perPage: {
			type: Number,
			default: 25
		},
		perPageOptions: {
			type: Array,
			default: void 0
		},
		total: {
			type: Number,
			default: 0
		},
		firstUrl: {
			type: String,
			default: void 0
		},
		lastUrl: {
			type: String,
			default: void 0
		},
		previousUrl: {
			type: String,
			default: void 0
		},
		nextUrl: {
			type: String,
			default: void 0
		},
		form: {
			type: String,
			default: void 0
		}
	},
	setup(props, { slots }) {
		const message = useMessages();
		const attrs = useAttrs();
		const generated = `studeo-pagination-${useId()}`;
		return () => render$5(slots, props, typeof attrs.id === "string" ? attrs.id : generated, message);
	}
});
// components/StudeoDataTable.vue?vue&type=script&lang.ts
var ROOT$4 = "flex flex-col overflow-hidden rounded-(--studeo-radius-container) border border-(color:--studeo-color-border) bg-(color:--studeo-color-surface) text-(color:--studeo-color-text) text-sm";
var TOOLBAR = "flex flex-wrap items-center gap-3 border-b border-(color:--studeo-color-border) p-4";
var FORM = "flex items-center gap-2";
var GROUP = "flex flex-wrap items-center gap-3";
var EMPTY$1 = "p-4 text-center text-(color:--studeo-color-text-muted)";
var FOOTER = "border-t border-(color:--studeo-color-border) p-4";
/** A total below zero is no rows. */
function totalOf(props) {
	return Math.max(0, Math.trunc(Number(props.total)));
}
function isFilled(value) {
	return typeof value === "string" && value !== "";
}
function searchForm(props, formId, message) {
	const sort = isFilled(props.sort) ? h("input", {
		type: "hidden",
		name: "sort",
		value: props.sort
	}) : null;
	const field = props.searchable ? h(StudeoInput_default, {
		"data-studeo-data-table-search": "",
		type: "search",
		name: "search",
		value: props.search,
		"aria-label": message("data-table.search"),
		size: "sm",
		icon: "search"
	}) : null;
	return h("form", {
		id: formId,
		method: "get",
		role: "search",
		class: FORM
	}, [sort, field]);
}
function group(slots, name, classes) {
	const nodes = slots[name]?.();
	return hasContent(nodes) ? h("div", { class: classes }, nodes) : null;
}
function toolbar(slots, props, formId, message) {
	return h("div", {
		"data-studeo-data-table-toolbar": "",
		class: TOOLBAR
	}, [
		searchForm(props, formId, message),
		group(slots, "filters", GROUP),
		group(slots, "actions", "ml-auto flex items-center gap-3")
	]);
}
/** The message that stands in place of the table while there are no rows: the slot, or the words of the package. */
function emptyPart(slots, message) {
	const nodes = slots.empty?.();
	return h("div", {
		"data-studeo-data-table-empty": "",
		class: EMPTY$1
	}, hasContent(nodes) ? nodes : message("data-table.empty"));
}
function footer(props, formId) {
	const paging = h(StudeoPagination_default, {
		currentPage: props.currentPage,
		lastPage: props.lastPage,
		perPage: props.perPage,
		perPageOptions: props.perPageOptions,
		total: props.total,
		firstUrl: props.firstUrl,
		lastUrl: props.lastUrl,
		previousUrl: props.previousUrl,
		nextUrl: props.nextUrl,
		form: formId
	});
	return h("div", { class: FOOTER }, [paging]);
}
function render$4(slots, props, id, message) {
	const formId = `${id}-search`;
	const body = totalOf(props) === 0 ? [emptyPart(slots, message)] : slots.default?.() ?? [];
	const state = props.loading ? {
		"aria-busy": "true",
		"data-studeo-loading": ""
	} : {};
	const parts = [
		toolbar(slots, props, formId, message),
		...body,
		footer(props, formId)
	];
	return h("div", {
		"data-studeo-data-table": "",
		id,
		role: "region",
		"aria-label": props.label,
		...state,
		class: [ROOT$4, props.loading ? "cursor-progress" : ""]
	}, parts);
}
// components/StudeoDataTable.vue
var StudeoDataTable_default = defineComponent({
	name: "StudeoDataTable",
	props: {
		label: {
			type: String,
			required: true
		},
		search: {
			type: String,
			default: void 0
		},
		searchable: {
			type: Boolean,
			default: true
		},
		sort: {
			type: String,
			default: void 0
		},
		currentPage: {
			type: Number,
			default: 1
		},
		lastPage: {
			type: Number,
			default: 1
		},
		perPage: {
			type: Number,
			default: 25
		},
		perPageOptions: {
			type: Array,
			default: void 0
		},
		total: {
			type: Number,
			default: 0
		},
		firstUrl: {
			type: String,
			default: void 0
		},
		lastUrl: {
			type: String,
			default: void 0
		},
		previousUrl: {
			type: String,
			default: void 0
		},
		nextUrl: {
			type: String,
			default: void 0
		},
		loading: {
			type: Boolean,
			default: false
		}
	},
	setup(props, { slots }) {
		const message = useMessages();
		const attrs = useAttrs();
		const generated = `studeo-data-table-${useId()}`;
		return () => render$4(slots, props, typeof attrs.id === "string" ? attrs.id : generated, message);
	}
});
// components/StudeoDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$8 = [
	"id",
	"aria-labelledby",
	"aria-modal",
	"data-studeo-open"
];
var _hoisted_2$4 = { class: "flex items-start justify-between gap-4 px-6 pt-6" };
var _hoisted_3$3 = ["id"];
var _hoisted_4$2 = {
	method: "dialog",
	class: "shrink-0"
};
var _hoisted_5$2 = {
	"data-studeo-dialog-body": "",
	class: "p-6"
};
var _hoisted_6$1 = {
	key: 0,
	"data-studeo-dialog-footer": "",
	class: "flex items-center justify-end gap-4 px-6 pb-6"
};
// components/StudeoDialog.vue
var StudeoDialog_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoDialog",
	props: {
		open: {
			type: Boolean,
			default: false
		},
		size: { default: "md" },
		blur: { default: "none" }
	},
	emits: ["update:open", "close"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const SIZES = {
			sm: "max-w-md",
			md: "max-w-xl",
			lg: "max-w-3xl"
		};
		const BLURS = {
			sm: "backdrop:backdrop-blur-sm",
			md: "backdrop:backdrop-blur-md"
		};
		const ROOT = [
			"m-auto w-full max-h-[85vh] overflow-auto p-0 border border-(color:--studeo-color-border) rounded-(--studeo-radius-container)",
			"bg-(color:--studeo-color-surface) text-(color:--studeo-color-text) shadow-lg",
			"backdrop:bg-(color:--studeo-color-overlay)",
			"focus-visible:outline-2 focus-visible:outline-(color:--studeo-color-focus-ring)"
		];
		function isFilled(value) {
			return typeof value === "string" && value !== "";
		}
		/** A dialog that is not in the document cannot be shown as a modal: the browser refuses. */
		function canOpen(dialog) {
			return !dialog.open && dialog.isConnected;
		}
		function openIfClosed(dialog) {
			if (canOpen(dialog)) dialog.showModal();
		}
		function closeIfOpen(dialog) {
			if (dialog.open) dialog.close();
		}
		const message = useMessages();
		const slots = useSlots();
		const attrs = useAttrs();
		const generated = useId();
		const id = computed(() => isFilled(attrs.id) ? attrs.id : `studeo-dialog-${generated}`);
		const element = ref(null);
		const shown = ref(props.open);
		/** Brings the native dialog to the state that the prop asks for. */
		function apply(wanted) {
			const dialog = element.value;
			if (dialog === null) return;
			(wanted ? openIfClosed : closeIfOpen)(dialog);
			shown.value = dialog.open;
		}
		/** The platform closed the dialog (Escape, or the close button): the prop and the author are told. */
		function closed() {
			shown.value = false;
			emit("update:open", false);
			emit("close");
		}
		onMounted(() => apply(props.open));
		watch(() => props.open, apply);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("dialog", {
				id: id.value,
				ref_key: "element",
				ref: element,
				"data-studeo-dialog": "",
				"aria-labelledby": `${id.value}-title`,
				"aria-modal": shown.value ? "true" : void 0,
				"data-studeo-open": shown.value ? "" : void 0,
				class: normalizeClass([
					ROOT,
					SIZES[__props.size] ?? SIZES.md,
					BLURS[__props.blur] ?? ""
				]),
				onClose: closed
			}, [
				createElementVNode("div", _hoisted_2$4, [createElementVNode("h2", {
					id: `${id.value}-title`,
					"data-studeo-dialog-title": "",
					class: "font-semibold text-lg"
				}, [renderSlot(_ctx.$slots, "title")], 8, _hoisted_3$3), createElementVNode("form", _hoisted_4$2, [createVNode(StudeoButton_default, {
					"data-studeo-dialog-close": "",
					type: "submit",
					variant: "ghost",
					size: "sm",
					"aria-label": unref(message)("dialog.close")
				}, {
					default: withCtx(() => [createVNode(StudeoIcon_default, {
						name: "close",
						size: "sm"
					})]),
					_: 1
				}, 8, ["aria-label"])])]),
				createElementVNode("div", _hoisted_5$2, [renderSlot(_ctx.$slots, "default")]),
				unref(hasContent)(unref(slots).footer?.()) ? (openBlock(), createElementBlock("div", _hoisted_6$1, [renderSlot(_ctx.$slots, "footer")])) : createCommentVNode("", true)
			], 42, _hoisted_1$8);
		};
	}
});
// components/StudeoField.vue?vue&type=script&lang.ts
var ROOT$3 = "flex flex-col gap-2";
var HINT = "text-(color:--studeo-color-text-muted) text-sm";
function given$1(slots, name) {
	const nodes = slots[name]?.();
	return hasContent(nodes) ? nodes : null;
}
function labelOf(nodes, id) {
	return nodes === null ? null : h(StudeoLabel_default, id === null ? null : { for: id }, () => nodes);
}
function hintOf(nodes, id) {
	return nodes === null ? null : h("p", {
		id: id === null ? void 0 : `${id}-hint`,
		class: HINT
	}, nodes);
}
function errorOf(nodes, id) {
	return nodes === null ? null : h("div", { id: id === null ? void 0 : `${id}-error` }, [h(StudeoError_default, null, () => nodes)]);
}
function render$3(slots, fallbackId) {
	const hint = given$1(slots, "hint");
	const error = given$1(slots, "error");
	const { nodes, id } = wireControl(slots.default?.() ?? [], hint !== null, error !== null, fallbackId);
	const parts = [
		labelOf(given$1(slots, "label"), id),
		...nodes,
		hintOf(hint, id),
		errorOf(error, id)
	];
	return h("div", {
		"data-studeo-field": "",
		"data-studeo-invalid": error === null ? void 0 : "",
		class: ROOT$3
	}, parts);
}
// components/StudeoField.vue
var StudeoField_default = defineComponent({
	name: "StudeoField",
	setup(_props, { slots }) {
		const fallbackId = `studeo-field-${useId()}`;
		return () => render$3(slots, fallbackId);
	}
});
// components/StudeoHeading.vue?vue&type=script&setup=true&lang.ts
var BASE$1 = "text-(color:--studeo-color-text) font-semibold leading-tight";
// components/StudeoHeading.vue
var StudeoHeading_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoHeading",
	props: {
		level: { default: 2 },
		size: { default: "md" }
	},
	setup(__props) {
		const props = __props;
		const sizes = {
			sm: "text-base",
			md: "text-lg",
			lg: "text-xl",
			xl: "text-2xl"
		};
		function isLevel(level) {
			return level >= 1 && level <= 6;
		}
		/** The element comes from the level, one to six; any other value is level two, and a value is never written into the tag. */
		function tagOf(value) {
			const level = Math.trunc(Number(value));
			return `h${isLevel(level) ? level : 2}`;
		}
		const tag = computed(() => tagOf(props.level));
		return (_ctx, _cache) => {
			return openBlock(), createBlock(resolveDynamicComponent(tag.value), {
				"data-studeo-heading": "",
				class: normalizeClass([BASE$1, sizes[__props.size] ?? ""])
			}, {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 8, ["class"]);
		};
	}
});
// components/StudeoMenu.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$7 = [
	"id",
	"aria-expanded",
	"aria-label"
];
var _hoisted_2$3 = ["id", "aria-labelledby"];
var _hoisted_3$2 = {
	key: 0,
	"data-studeo-menu-heading": "",
	class: "truncate px-3 py-2 text-sm text-(color:--studeo-color-text-muted)"
};
var ROOT$2 = "relative inline-block [anchor-scope:--menu]";
var TRIGGER = "[anchor-name:--menu] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)";
var DROPDOWN = "m-0 inset-auto w-64 [position-anchor:--menu] [position-area:bottom_span-left] [position-try-fallbacks:flip-block] mt-1";
var ITEMS = "[role=\"menuitem\"]:not([aria-disabled=\"true\"])";
// components/StudeoMenu.vue
var StudeoMenu_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoMenu",
	props: {
		triggerLabel: {},
		triggerId: { default: void 0 },
		panelId: { default: void 0 },
		sheet: { default: "none" },
		triggerClass: { default: void 0 },
		panelClass: { default: void 0 }
	},
	setup(__props) {
		const props = __props;
		const PANEL = ["overflow-auto border border-(color:--studeo-color-border) rounded-(--studeo-radius-container) p-2 shadow-lg", "bg-(color:--studeo-color-surface) text-(color:--studeo-color-text)"];
		const PHONE = [
			"m-0 inset-auto w-64 [position-anchor:--menu] md:[position-area:bottom_span-left] md:[position-try-fallbacks:flip-block] md:mt-1",
			"max-md:inset-x-0 max-md:top-[anchor(bottom)] max-md:bottom-0 max-md:h-auto max-md:w-auto max-md:max-w-none max-md:rounded-none max-md:border-0 max-md:shadow-none max-md:open:flex max-md:open:flex-col",
			"max-md:bg-(color:--studeo-color-surface)/60"
		];
		const NAVIGATION = [
			"ArrowDown",
			"ArrowUp",
			"Home",
			"End"
		];
		const slots = useSlots();
		const generated = useId();
		const trigger = ref(null);
		const panel = ref(null);
		const expanded = ref(false);
		const buttonId = computed(() => props.triggerId ?? `studeo-menu-trigger-${generated}`);
		const listId = computed(() => props.panelId ?? `studeo-menu-panel-${generated}`);
		const layout = computed(() => props.sheet === "phone" ? PHONE : DROPDOWN);
		function items(list) {
			return [...list.querySelectorAll(ITEMS)];
		}
		function focusFirst(list) {
			items(list)[0]?.focus();
		}
		function isOpen(list) {
			return list.matches(":popover-open");
		}
		function openList(list) {
			if (!isOpen(list)) list.showPopover();
			focusFirst(list);
		}
		/** The script opens the list itself, so that the focus is on its first item at once; the platform's toggle event is queued and comes too late. */
		function press(event) {
			const list = panel.value;
			if (list === null) return;
			event.preventDefault();
			if (isOpen(list)) list.hidePopover();
			else openList(list);
		}
		function isDownArrow(event, list) {
			return event.key === "ArrowDown" && list !== null;
		}
		function openWithKey(event) {
			if (isDownArrow(event, panel.value)) {
				event.preventDefault();
				openList(panel.value);
			}
		}
		function announce(event) {
			expanded.value = event.newState === "open";
		}
		function focusIsLost(list) {
			return document.activeElement === document.body || list.contains(document.activeElement);
		}
		function closedWithoutFocus(event, list) {
			return event.newState !== "open" && list !== null && focusIsLost(list);
		}
		/** When the list closes by Escape or a click outside, and the platform has not put the focus back, the button takes it. */
		function toggled(event) {
			if (closedWithoutFocus(event, panel.value)) trigger.value?.focus();
		}
		function target(key, at, all) {
			const last = all.length - 1;
			return {
				ArrowDown: all[(at + 1) % all.length],
				ArrowUp: all[(at - 1 + all.length) % all.length],
				Home: all[0],
				End: all[last]
			}[key];
		}
		function navigate(event, list) {
			if (NAVIGATION.includes(event.key)) {
				const all = items(list);
				event.preventDefault();
				target(event.key, all.indexOf(document.activeElement), all)?.focus();
			}
		}
		function move(event) {
			const list = panel.value;
			if (list === null) return;
			if (event.key === "Tab") list.hidePopover();
			else navigate(event, list);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-menu": "",
				class: normalizeClass(ROOT$2)
			}, [createElementVNode("button", mergeProps({
				id: buttonId.value,
				ref_key: "trigger",
				ref: trigger,
				type: "button",
				"data-studeo-menu-trigger": ""
			}, { popovertarget: listId.value }, {
				"aria-haspopup": "menu",
				"aria-expanded": expanded.value ? "true" : "false",
				"aria-label": __props.triggerLabel,
				class: [TRIGGER, __props.triggerClass],
				onClick: press,
				onKeydown: openWithKey
			}), [renderSlot(_ctx.$slots, "trigger")], 16, _hoisted_1$7), createElementVNode("div", {
				id: listId.value,
				ref_key: "panel",
				ref: panel,
				popover: "",
				role: "menu",
				"aria-labelledby": buttonId.value,
				"data-studeo-menu-panel": "",
				class: normalizeClass([
					PANEL,
					layout.value,
					__props.panelClass
				]),
				onBeforetoggle: announce,
				onToggle: toggled,
				onKeydown: move
			}, [unref(hasContent)(unref(slots).heading?.()) ? (openBlock(), createElementBlock("p", _hoisted_3$2, [renderSlot(_ctx.$slots, "heading")])) : createCommentVNode("", true), renderSlot(_ctx.$slots, "default")], 42, _hoisted_2$3)]);
		};
	}
});
// components/StudeoMenuItem.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$6 = ["href", "aria-current"];
var _hoisted_2$2 = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-current"
];
var ITEM = "block w-full cursor-pointer rounded-(--studeo-radius-control) px-3 py-3 text-left text-sm md:py-2 text-(color:--studeo-color-text) hover:bg-(color:--studeo-color-accent-subtle) aria-[current=page]:bg-(color:--studeo-color-accent-subtle) aria-[current=page]:font-semibold aria-disabled:cursor-not-allowed aria-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-(color:--studeo-color-focus-ring)";
// components/StudeoMenuItem.vue
var StudeoMenuItem_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoMenuItem",
	props: {
		href: { default: void 0 },
		type: { default: "button" },
		current: {
			type: Boolean,
			default: false
		},
		disabled: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		const props = __props;
		function isLink(href, disabled) {
			return !disabled && typeof href === "string" && href !== "" && isSafeUrl(href);
		}
		const link = computed(() => isLink(props.href, props.disabled));
		const current = computed(() => props.current ? "page" : void 0);
		return (_ctx, _cache) => {
			return link.value ? (openBlock(), createElementBlock("a", {
				key: 0,
				"data-studeo-menu-item": "",
				role: "menuitem",
				href: __props.href,
				"aria-current": current.value,
				class: normalizeClass(ITEM)
			}, [renderSlot(_ctx.$slots, "default")], 8, _hoisted_1$6)) : (openBlock(), createElementBlock("button", {
				key: 1,
				"data-studeo-menu-item": "",
				role: "menuitem",
				type: __props.type === "submit" ? "submit" : "button",
				disabled: __props.disabled ? true : void 0,
				"aria-disabled": __props.disabled ? "true" : void 0,
				"aria-current": current.value,
				class: normalizeClass(ITEM)
			}, [renderSlot(_ctx.$slots, "default")], 8, _hoisted_2$2));
		};
	}
});
// components/StudeoMenuSeparator.vue
var _sfc_main$2 = {};
var _hoisted_1$5 = {
	"data-studeo-menu-separator": "",
	role: "separator",
	class: "my-1 border-(color:--studeo-color-border)"
};
function _sfc_render$2(_ctx, _cache) {
	return openBlock(), createElementBlock("hr", _hoisted_1$5);
}
var StudeoMenuSeparator_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main$2, [["render", _sfc_render$2]]);
// components/StudeoSwitch.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$4 = [
	"data-studeo-checked",
	"data-studeo-invalid",
	"data-studeo-disabled",
	"data-studeo-loading"
];
var _hoisted_2$1 = { class: "relative inline-flex shrink-0" };
var _hoisted_3$1 = [
	"id",
	"checked",
	"disabled",
	"aria-busy",
	"aria-invalid",
	"aria-describedby"
];
var _hoisted_4$1 = {
	"data-studeo-switch-label": "",
	class: "flex flex-col"
};
var _hoisted_5$1 = ["id"];
var _hoisted_6 = ["id"];
// components/StudeoSwitch.vue
var StudeoSwitch_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "StudeoSwitch",
	props: {
		modelValue: {
			type: Boolean,
			default: void 0
		},
		label: { default: void 0 },
		hint: { default: void 0 },
		error: { default: void 0 },
		checked: {
			type: Boolean,
			default: false
		},
		disabled: {
			type: Boolean,
			default: false
		},
		loading: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 }
	},
	emits: ["update:modelValue", "update:checked"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const { attrs, id, invalid, describedBy, controlAttributes } = useChoice("switch", props, [
			"class",
			"id",
			"aria-invalid",
			"aria-describedby",
			"aria-busy"
		]);
		const on = ref(props.modelValue ?? props.checked);
		const TRACK = [
			"block h-5 w-10 rounded-(--studeo-radius-pill)",
			"bg-(color:--studeo-color-border-strong) peer-checked:bg-(color:--studeo-color-accent)",
			"peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(color:--studeo-color-focus-ring)",
			"peer-disabled:opacity-50"
		];
		const THUMB = [
			"pointer-events-none absolute inset-y-0 left-0 size-5 rounded-(--studeo-radius-pill) border-2 border-transparent bg-clip-padding",
			"bg-(color:--studeo-color-surface) peer-checked:translate-x-5",
			"peer-disabled:opacity-50"
		];
		watch(() => props.checked, (value) => on.value = value);
		watch(() => props.modelValue, (value) => on.value = value ?? on.value);
		/** A switch that is loading must not change by any route: the click that the Space key makes is cancelled too. */
		function guard(event) {
			if (props.loading) event.preventDefault();
		}
		function change(event) {
			on.value = event.target.checked;
			emit("update:modelValue", on.value);
			emit("update:checked", on.value);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-switch": "",
				"data-studeo-checked": on.value ? "" : void 0,
				"data-studeo-invalid": unref(invalid) ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				"data-studeo-loading": __props.loading ? "" : void 0,
				class: normalizeClass([unref(ROOT$8), unref(attrs).class]),
				onClick: guard
			}, [createElementVNode("div", { class: normalizeClass(unref(ROW)) }, [createElementVNode("span", _hoisted_2$1, [
				createElementVNode("input", mergeProps({
					id: unref(id),
					type: "checkbox",
					role: "switch",
					"data-studeo-switch-control": "",
					checked: on.value,
					disabled: __props.disabled,
					"aria-busy": __props.loading ? "true" : void 0,
					"aria-invalid": unref(invalid) ? "true" : void 0,
					"aria-describedby": unref(describedBy) === "" ? void 0 : unref(describedBy)
				}, unref(controlAttributes)(), {
					class: [
						unref(CONTROL),
						__props.loading ? "pointer-events-none" : "",
						__props.controlClass
					],
					onChange: change
				}), null, 16, _hoisted_3$1),
				createElementVNode("span", {
					"data-studeo-switch-track": "",
					"aria-hidden": "true",
					class: normalizeClass([TRACK, unref(invalid) ? "outline-2 outline-(color:--studeo-color-danger-text)" : ""])
				}, null, 2),
				createElementVNode("span", {
					"data-studeo-switch-thumb": "",
					"aria-hidden": "true",
					class: normalizeClass(THUMB)
				})
			]), createElementVNode("div", _hoisted_4$1, [createVNode(StudeoLabel_default, { for: unref(id) }, {
				default: withCtx(() => [unref(isFilled$1)(__props.label) ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [createTextVNode(toDisplayString(__props.label), 1)], 64)) : renderSlot(_ctx.$slots, "default", {}, void 0, void 0, 1)]),
				_: 3
			}, 8, ["for"]), unref(isFilled$1)(__props.hint) ? (openBlock(), createElementBlock("p", {
				key: 0,
				id: `${unref(id)}-hint`,
				class: normalizeClass(unref(HINT$1))
			}, toDisplayString(__props.hint), 11, _hoisted_5$1)) : createCommentVNode("", true)])], 2), unref(invalid) ? (openBlock(), createElementBlock("div", {
				key: 0,
				id: `${unref(id)}-error`,
				"data-studeo-switch-error": ""
			}, [createVNode(StudeoError_default, null, {
				default: withCtx(() => [createTextVNode(toDisplayString(__props.error), 1)]),
				_: 1
			})], 8, _hoisted_6)) : createCommentVNode("", true)], 10, _hoisted_1$4);
		};
	}
});
// components/StudeoTable.vue?vue&type=script&lang.ts
var ROOT$1 = "w-full border-separate border-spacing-0 overflow-hidden rounded-(--studeo-radius-container) bg-(color:--studeo-color-surface) text-sm text-(color:--studeo-color-text)";
var CAPTION = "px-4 py-3 text-left text-(color:--studeo-color-text-muted)";
var HEAD_ROW = "*:border-b *:border-(color:--studeo-color-border)";
var EMPTY = "p-4 text-center text-(color:--studeo-color-text-muted)";
/** A part of the table that is written only while its slot shows something. */
function given(slots, name) {
	const nodes = slots[name]?.();
	return hasContent(nodes) ? nodes : null;
}
function captionOf(nodes) {
	return nodes === null ? null : h("caption", {
		"data-studeo-table-caption": "",
		class: CAPTION
	}, nodes);
}
function headOf(nodes) {
	return nodes === null ? null : h("thead", { "data-studeo-table-head": "" }, [h("tr", { class: HEAD_ROW }, nodes)]);
}
function bodyOf(rows, props) {
	const striped = props.variant === "striped" ? "*:even:bg-(color:--studeo-color-accent-subtle)" : "";
	return h("tbody", {
		"data-studeo-table-body": "",
		class: [striped, props.loading ? "*:*:text-(color:--studeo-color-text-muted)" : ""]
	}, rows);
}
/** One cell across the table, shown instead of the body while there are no rows. */
function emptyOf(nodes) {
	return nodes === null ? null : h("tbody", { "data-studeo-table-empty": "" }, [h("tr", [h("td", {
		colspan: 1e3,
		class: EMPTY
	}, nodes)])]);
}
function render$2(slots, props) {
	const rows = given(slots, "default");
	const parts = [
		captionOf(given(slots, "caption")),
		headOf(given(slots, "head")),
		rows === null ? emptyOf(given(slots, "empty")) : bodyOf(rows, props)
	];
	const state = props.loading ? {
		"aria-busy": "true",
		"data-studeo-loading": ""
	} : {};
	return h("table", {
		"data-studeo-table": "",
		...state,
		class: ROOT$1
	}, parts);
}
// components/StudeoTable.vue
var StudeoTable_default = defineComponent({
	name: "StudeoTable",
	props: {
		variant: {
			type: String,
			default: "plain"
		},
		loading: {
			type: Boolean,
			default: false
		}
	},
	setup(props, { slots }) {
		return () => render$2(slots, props);
	}
});
// components/StudeoTableCell.vue
var _sfc_main$1 = {};
var _hoisted_1$3 = {
	"data-studeo-table-cell": "",
	class: "px-4 py-3 text-sm text-(color:--studeo-color-text)"
};
function _sfc_render$1(_ctx, _cache) {
	return openBlock(), createElementBlock("td", _hoisted_1$3, [renderSlot(_ctx.$slots, "default")]);
}
var StudeoTableCell_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main$1, [["render", _sfc_render$1]]);
// components/StudeoTableColumn.vue?vue&type=script&lang.ts
var BASE = "text-left text-sm font-medium p-3";
var LINK = "inline-flex items-center gap-2 rounded-(--studeo-radius-control) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)";
var CHEVRONS = {
	ascending: "chevron-up",
	descending: "chevron-down"
};
/** Only the two directions of the specification count; any other value is no direction. */
function directionOf(sorted) {
	return typeof sorted === "string" && sorted in CHEVRONS ? sorted : null;
}
/** The name of the column and, while the list is sorted by it, the chevron that shows the direction. */
function content(slots, direction) {
	const chevron = direction === null ? null : h(StudeoIcon_default, {
		name: CHEVRONS[direction],
		size: "sm",
		class: "size-3.5"
	});
	return [...slots.default?.() ?? [], chevron];
}
function render$1(slots, props) {
	const direction = directionOf(props.sorted);
	const inner = content(slots, direction);
	const children = isSafeUrl(props.href) ? [h("a", {
		"data-studeo-table-column-link": "",
		href: props.href,
		class: LINK
	}, inner)] : inner;
	return h("th", {
		"data-studeo-table-column": "",
		scope: "col",
		"aria-sort": direction ?? void 0,
		class: [BASE, direction === null ? "text-(color:--studeo-color-text-muted)" : "text-(color:--studeo-color-text)"]
	}, children);
}
// components/StudeoTableColumn.vue
var StudeoTableColumn_default = defineComponent({
	name: "StudeoTableColumn",
	props: {
		href: {
			type: String,
			default: void 0
		},
		sorted: {
			type: String,
			default: void 0
		}
	},
	setup(props, { slots }) {
		return () => render$1(slots, props);
	}
});
// components/StudeoTableRow.vue
var _sfc_main = {};
var _hoisted_1$2 = {
	"data-studeo-table-row": "",
	class: "*:border-b *:border-(color:--studeo-color-border) hover:bg-(color:--studeo-color-accent-subtle)"
};
function _sfc_render(_ctx, _cache) {
	return openBlock(), createElementBlock("tr", _hoisted_1$2, [renderSlot(_ctx.$slots, "default")]);
}
var StudeoTableRow_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main, [["render", _sfc_render]]);
// components/StudeoText.vue
var StudeoText_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoText",
	props: {
		variant: { default: "default" },
		size: { default: "md" }
	},
	setup(__props) {
		const variants = {
			default: "text-(color:--studeo-color-text)",
			muted: "text-(color:--studeo-color-text-muted)"
		};
		const sizes = {
			sm: "text-sm",
			md: "text-base",
			lg: "text-lg"
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("p", {
				"data-studeo-text": "",
				class: normalizeClass([
					"leading-normal",
					variants[__props.variant] ?? "",
					sizes[__props.size] ?? ""
				])
			}, [renderSlot(_ctx.$slots, "default")], 2);
		};
	}
});
// components/StudeoTextarea.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = [
	"data-studeo-invalid",
	"data-studeo-disabled",
	"data-studeo-readonly",
	"data-studeo-loading"
];
var _hoisted_2 = [
	"id",
	"rows",
	"maxlength",
	"disabled",
	"readonly",
	"aria-busy",
	"aria-invalid",
	"aria-describedby",
	"value"
];
var _hoisted_3 = ["id"];
var _hoisted_4 = ["id"];
var _hoisted_5 = ["id"];
// components/StudeoTextarea.vue
var StudeoTextarea_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	studeoControl: true,
	__name: "StudeoTextarea",
	props: {
		variant: { default: "outline" },
		modelValue: { default: void 0 },
		rows: { default: 3 },
		maxRows: { default: 12 },
		grow: {
			type: Boolean,
			default: false
		},
		maxlength: { default: void 0 },
		counter: {
			type: Boolean,
			default: false
		},
		label: { default: void 0 },
		hint: { default: void 0 },
		error: { default: void 0 },
		disabled: {
			type: Boolean,
			default: false
		},
		readonly: {
			type: Boolean,
			default: false
		},
		loading: {
			type: Boolean,
			default: false
		},
		controlClass: { default: void 0 }
	},
	emits: ["update:modelValue"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const emit = __emit;
		const slots = useSlots();
		const message = useMessages();
		/** What the user has typed, while the host binds no value: it starts as the text of the default slot. */
		const typed = ref(textOf(slots.default?.()));
		const model = textModel(() => props.modelValue, (value) => {
			typed.value = value;
			emit("update:modelValue", value);
		});
		const { attrs, id, invalid, controlInvalid, describedBy, controlAttributes } = useChoice("textarea", props, [
			"class",
			"id",
			"rows",
			"maxlength",
			"aria-invalid",
			"aria-describedby",
			"aria-busy",
			"aria-multiline"
		]);
		const CONTROL = [
			"w-full min-w-0 px-3 py-2 rounded-(--studeo-radius-control) text-inherit",
			"text-(color:--studeo-color-text) text-base",
			"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)",
			"disabled:cursor-not-allowed disabled:text-(color:--studeo-color-text-muted) aria-invalid:border-2 aria-invalid:border-(color:--studeo-color-danger-text)"
		];
		const variants = {
			outline: "border border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-field) hover:border-(color:--studeo-color-text-muted)",
			filled: "border border-transparent bg-(color:--studeo-color-surface)"
		};
		/** The counter needs a limit to count against. */
		function isCounted() {
			return props.counter && props.maxlength !== void 0;
		}
		const counted = computed(isCounted);
		const used = computed(() => (props.modelValue ?? typed.value).length);
		const counterText = computed(() => (used.value === 0 ? message("textarea.limit") : message("textarea.counter").replace(":count", String(used.value))).replace(":max", String(props.maxlength)));
		const described = computed(() => {
			const names = describedBy.value === "" ? [] : describedBy.value.split(" ");
			names.splice(isFilled$1(props.hint) ? 1 : 0, 0, ...counted.value ? [`${id.value}-counter`] : []);
			return names.join(" ");
		});
		/** The text of the nodes of a slot, as the control shows it at first. */
		function textOf(nodes) {
			return (nodes ?? []).map((node) => typeof node.children === "string" ? node.children : "").join("");
		}
		function isReadonly() {
			return props.readonly || props.loading;
		}
		/** The attributes of the author and the model of the value; the listeners of both are kept. */
		function controlProps() {
			return mergeProps(controlAttributes(), model());
		}
		function controlClasses() {
			return [
				CONTROL,
				props.loading ? "cursor-progress motion-safe:animate-pulse" : "",
				props.grow ? "field-sizing-content resize-none" : "resize-y",
				variants[props.variant],
				props.controlClass
			];
		}
		function controlStyle() {
			return props.grow ? { maxHeight: `${Math.max(1, Math.trunc(props.maxRows))}lh` } : void 0;
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-textarea": "",
				"data-studeo-invalid": unref(invalid) ? "" : void 0,
				"data-studeo-disabled": __props.disabled ? "" : void 0,
				"data-studeo-readonly": __props.readonly ? "" : void 0,
				"data-studeo-loading": __props.loading ? "" : void 0,
				class: normalizeClass([unref(ROOT$8), unref(attrs).class])
			}, [
				unref(isFilled$1)(__props.label) ? (openBlock(), createBlock(StudeoLabel_default, {
					key: 0,
					for: unref(id)
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.label), 1)]),
					_: 1
				}, 8, ["for"])) : createCommentVNode("", true),
				createElementVNode("textarea", mergeProps({
					id: unref(id),
					"data-studeo-textarea-control": "",
					rows: Math.trunc(__props.rows),
					maxlength: __props.maxlength,
					disabled: __props.disabled,
					readonly: isReadonly(),
					"aria-multiline": "true",
					"aria-busy": __props.loading ? "true" : void 0,
					"aria-invalid": unref(controlInvalid) ? "true" : void 0,
					"aria-describedby": described.value === "" ? void 0 : described.value,
					style: controlStyle()
				}, controlProps(), {
					value: __props.modelValue ?? typed.value,
					class: controlClasses()
				}), null, 16, _hoisted_2),
				unref(isFilled$1)(__props.hint) ? (openBlock(), createElementBlock("p", {
					key: 1,
					id: `${unref(id)}-hint`,
					class: normalizeClass(unref(HINT$1))
				}, toDisplayString(__props.hint), 11, _hoisted_3)) : createCommentVNode("", true),
				counted.value ? (openBlock(), createElementBlock("p", {
					key: 2,
					id: `${unref(id)}-counter`,
					"data-studeo-textarea-counter": "",
					class: normalizeClass(unref(HINT$1))
				}, toDisplayString(counterText.value), 11, _hoisted_4)) : createCommentVNode("", true),
				unref(invalid) ? (openBlock(), createElementBlock("div", {
					key: 3,
					id: `${unref(id)}-error`,
					"data-studeo-textarea-error": ""
				}, [createVNode(StudeoError_default, null, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.error), 1)]),
					_: 1
				})], 8, _hoisted_5)) : createCommentVNode("", true)
			], 10, _hoisted_1$1);
		};
	}
});
// components/countdown.ts
/** A timer that calls `done` after the given time, and keeps the time that is left while it is held. */
function createCountdown(milliseconds, done) {
	const holds = /* @__PURE__ */ new Set();
	let timer = 0;
	let started = 0;
	let remaining = milliseconds;
	function canRun() {
		return remaining > 0 && timer === 0 && holds.size === 0;
	}
	const run = () => {
		if (canRun()) {
			started = Date.now();
			timer = window.setTimeout(done, remaining);
		}
	};
	const pause = () => {
		if (timer !== 0) {
			window.clearTimeout(timer);
			timer = 0;
			remaining -= Date.now() - started;
		}
	};
	return {
		start: run,
		hold(reason) {
			holds.add(reason);
			pause();
		},
		release(reason) {
			holds.delete(reason);
			run();
		},
		stop() {
			window.clearTimeout(timer);
			timer = 0;
			remaining = 0;
		}
	};
}
// components/toastRegion.ts
var regionKey = Symbol("studeo-toast-region");
function textOf(value) {
	return value === void 0 || value === null ? "" : String(value);
}
function isSeconds(value, seconds) {
	return value !== null && Number.isFinite(seconds) && seconds >= 0;
}
function durationOf(value) {
	const seconds = Number(value);
	return isSeconds(value, seconds) ? Math.floor(seconds) : 5;
}
/** A toast from the detail of an event: a text is text, a duration that is not a number of seconds is the default (the toast draws a variant that it does not know as information). */
function itemOf(id, detail) {
	return {
		id,
		variant: textOf(detail.variant),
		title: textOf(detail.title),
		message: textOf(detail.message),
		duration: durationOf(detail.duration)
	};
}
/** The most toasts that show at once: at least one, and three when the value is not a number. */
function limitOf(max) {
	const whole = Math.trunc(Number(max));
	return Number.isFinite(whole) ? Math.max(1, whole) : 3;
}
// components/toastLife.ts
function hidesItself(variant) {
	return variant === "success" || variant === "info";
}
function isPositive(duration) {
	return Number.isFinite(duration) && duration > 0;
}
/** A message of success or information hides itself after its seconds; a warning and a failure never do, and zero keeps any of them. */
function secondsToHide(variant, duration) {
	if (!hidesItself(variant)) return 0;
	return isPositive(duration) ? duration : 0;
}
/** Tells the region once that the toast is on the page, and once that it is gone. */
function membership(region) {
	let counted = false;
	return {
		enter() {
			counted = true;
			region?.join();
		},
		leave() {
			if (counted) {
				counted = false;
				region?.leave();
			}
		}
	};
}
function isInside(event) {
	return event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget);
}
/** The pointer and the focus hold the time: the toast stays while the pointer is over it or the focus is in it. */
function holdHandlers(countdown) {
	return {
		onMouseenter: () => countdown.hold("pointer"),
		onMouseleave: () => countdown.release("pointer"),
		onFocusin: () => countdown.hold("focus"),
		onFocusout: (event) => {
			if (!isInside(event)) countdown.release("focus");
		}
	};
}
/** The life of a toast: its timer, its hold by the pointer and the focus, its place in the region, and its end. */
function useToastLife(props, onHide) {
	const region = membership(inject(regionKey, null));
	const hidden = ref(false);
	const countdown = createCountdown(secondsToHide(kindOf(props.variant), props.duration) * 1e3, () => hide());
	function hide() {
		countdown.stop();
		region.leave();
		hidden.value = true;
		onHide();
	}
	onMounted(() => {
		region.enter();
		countdown.start();
	});
	onBeforeUnmount(() => {
		countdown.stop();
		region.leave();
	});
	return {
		hidden,
		hide,
		handlers: holdHandlers(countdown)
	};
}
// components/StudeoToast.vue?vue&type=script&lang.ts
var ROOT = ["flex w-full items-start gap-3 p-4 rounded-(--studeo-radius-container) shadow-md", "text-sm text-(color:--studeo-color-text)"];
function render(slots, props, label, life) {
	const [background] = variantOf(props.variant);
	const parts = noticeParts("toast", slots, props, dismissButton("toast", label, life.hide));
	return h("div", {
		"data-studeo-toast": "",
		role: "status",
		class: [ROOT, background],
		...life.handlers
	}, parts);
}
// components/StudeoToast.vue
var StudeoToast_default = defineComponent({
	name: "StudeoToast",
	props: {
		variant: {
			type: String,
			default: "info"
		},
		duration: {
			type: Number,
			default: 5
		},
		icon: {
			type: String,
			default: void 0
		}
	},
	emits: ["dismiss"],
	setup(props, { slots, emit }) {
		const message = useMessages();
		const life = useToastLife(props, () => emit("dismiss"));
		return () => life.hidden.value ? null : render(slots, props, message("toast.dismiss"), life);
	}
});
// components/StudeoToastRegion.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = ["aria-label"];
// components/StudeoToastRegion.vue
var StudeoToastRegion_default = /* @__PURE__ */ defineComponent({
	__name: "StudeoToastRegion",
	props: { max: { default: 3 } },
	setup(__props) {
		const props = __props;
		const ROOT = ["pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-md flex-col gap-3", "*:pointer-events-auto"];
		const message = useMessages();
		const live = ref(0);
		const shown = ref([]);
		const waiting = [];
		let reserved = 0;
		let counter = 0;
		provide(regionKey, {
			join: () => live.value += 1,
			leave: () => live.value -= 1
		});
		function hasRoom() {
			return waiting.length > 0 && live.value + reserved < limitOf(props.max);
		}
		/** Shows the toasts that wait, while there is room. */
		function fill() {
			while (hasRoom()) {
				reserved += 1;
				shown.value.push(waiting.shift());
			}
		}
		function raise(event) {
			waiting.push(itemOf(counter += 1, event.detail ?? {}));
			fill();
		}
		function remove(id) {
			shown.value = shown.value.filter((item) => item.id !== id);
		}
		watch([live, () => props.max], fill);
		onMounted(() => window.addEventListener("studeo:toast", raise));
		onBeforeUnmount(() => window.removeEventListener("studeo:toast", raise));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-studeo-toast-region": "",
				role: "region",
				"aria-live": "polite",
				"aria-label": unref(message)("toast.notifications"),
				class: normalizeClass(ROOT)
			}, [renderSlot(_ctx.$slots, "default"), (openBlock(true), createElementBlock(Fragment, null, renderList(shown.value, (item) => {
				return openBlock(), createBlock(StudeoToast_default, {
					key: item.id,
					variant: item.variant,
					duration: item.duration,
					onVnodeMounted: _cache[0] || (_cache[0] = ($event) => isRef(reserved) ? reserved.value -= 1 : reserved -= 1),
					onDismiss: ($event) => remove(item.id)
				}, {
					title: withCtx(() => [createTextVNode(toDisplayString(item.title), 1)]),
					default: withCtx(() => [createTextVNode(" " + toDisplayString(item.message), 1)]),
					_: 2
				}, 1032, [
					"variant",
					"duration",
					"onDismiss"
				]);
			}), 128))], 8, _hoisted_1);
		};
	}
});
export { StudeoAlert_default as StudeoAlert, StudeoAvatar_default as StudeoAvatar, StudeoAvatarUpload_default as StudeoAvatarUpload, StudeoBadge_default as StudeoBadge, StudeoButton_default as StudeoButton, StudeoCard_default as StudeoCard, StudeoCheckbox_default as StudeoCheckbox, StudeoCodeInput_default as StudeoCodeInput, StudeoDataTable_default as StudeoDataTable, StudeoDialog_default as StudeoDialog, StudeoError_default as StudeoError, StudeoField_default as StudeoField, StudeoFileInput_default as StudeoFileInput, StudeoHeading_default as StudeoHeading, StudeoIcon_default as StudeoIcon, StudeoImageCrop_default as StudeoImageCrop, StudeoInput_default as StudeoInput, StudeoLabel_default as StudeoLabel, StudeoLink_default as StudeoLink, StudeoMenu_default as StudeoMenu, StudeoMenuItem_default as StudeoMenuItem, StudeoMenuSeparator_default as StudeoMenuSeparator, StudeoPagination_default as StudeoPagination, StudeoSelect_default as StudeoSelect, StudeoSpinner_default as StudeoSpinner, StudeoSwitch_default as StudeoSwitch, StudeoTable_default as StudeoTable, StudeoTableCell_default as StudeoTableCell, StudeoTableColumn_default as StudeoTableColumn, StudeoTableRow_default as StudeoTableRow, StudeoText_default as StudeoText, StudeoTextarea_default as StudeoTextarea, StudeoToast_default as StudeoToast, StudeoToastRegion_default as StudeoToastRegion, isSafeUrl, messagesKey };
