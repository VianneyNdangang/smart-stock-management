<template>
    <UCard :class="props.w ? `w-${props.w}` : 'w-full'" :ui="cardUi">
        <template v-if="hasTitle" #header>
            <slot name="title">
                <h3 class="text-lg font-semibold">{{ props.title ? t(props.title) : '' }}</h3>
            </slot>
        </template>
        <slot />
    </UCard>
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'

const props = defineProps<{ w?: string; title?: string }>()
const { t } = useI18n()

const hasTitle = computed(() => !!props.title)
const cardUi = {
    root: 'rounded-(--radius) border border-(--border) bg-(--card) shadow-xs',
    header: 'p-2 md:p-3',
    body: 'p-2 md:p-3',
}
</script>