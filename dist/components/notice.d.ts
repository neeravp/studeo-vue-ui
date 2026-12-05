import { type Slots, type VNode } from 'vue';
export declare const KINDS: readonly ["info", "success", "warning", "danger"];
/** The variant that is drawn: a variant that is not one of the four is an information message. */
export declare function kindOf(variant: unknown): (typeof KINDS)[number];
/** The background, the colour of the accent and the icon of a variant. */
export declare function variantOf(variant: string): [string, string, string];
/** The button that hides a notice, named by the words of the host. */
export declare function dismissButton(kind: string, label: string, onDismiss: () => void): VNode;
/** The three parts that an alert and a toast share: the icon, the text (title and body) and, when it is given, the dismiss button. */
export declare function noticeParts(kind: string, slots: Slots, props: {
    variant: string;
    icon?: string;
}, dismiss: VNode | null): VNode[];
