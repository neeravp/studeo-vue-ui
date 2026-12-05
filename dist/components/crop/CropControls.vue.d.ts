/** The zoom slider with its two buttons, and the buttons that keep the part inside the frame or choose another picture: the lower part of an image crop. */
type __VLS_Props = {
    shown: boolean;
    disabled: boolean;
    loading: boolean;
    limit: number;
    zoom: number;
    zoomText: string;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    change: () => any;
    zoomIn: () => any;
    zoomOut: () => any;
    zoomTo: (event: Event) => any;
    crop: () => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onChange?: (() => any) | undefined;
    onZoomIn?: (() => any) | undefined;
    onZoomOut?: (() => any) | undefined;
    onZoomTo?: ((event: Event) => any) | undefined;
    onCrop?: (() => any) | undefined;
}>, {}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
