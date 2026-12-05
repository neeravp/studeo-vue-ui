<script setup lang="ts">
withDefaults(defineProps<{ required?: boolean }>(), { required: false });
</script>

<template>
    <label
        data-studeo-label
        class="text-(color:--studeo-color-text) text-sm font-medium"
    ><slot /><span
        v-if="required"
        aria-hidden="true"
        class="ml-1 text-(color:--studeo-color-danger-text)"
    >*</span></label>
</template>
