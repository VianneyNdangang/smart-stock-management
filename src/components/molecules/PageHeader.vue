
<template>
  <UPageHeader
    :title="props.title"
    :description="props.subtitle"
    :ui="{
      wrapper: 'flex flex-col md:flex-row md:items-center md:justify-between gap-4',
      title: 'text-2xl md:text-3xl font-bold text-(--text-primary)',
      description: 'text-sm md:text-base text-(--text-secondary)',
      links: 'flex w-full md:w-2/3 justify-end items-center gap-3'
    }"
  >
    <template #links>
      <Button
        v-if="props.new"
        name="new"
        :label="props.new.label"
        type="button"
        variant="primary"
        :icon="props.new.icon"
        :click="props.new.action"
        :responsif="true"
        w="52"
      />

      <Button
        name="refresh"
        label="Refresh"
        type="button"
        variant="secondary"
        :click="props.refresh"
        w="46"
        :loading="props.loading ?? false"
        :icon="IconRefresh"
        :responsif="true"
      />
    </template>
  </UPageHeader>
</template>

<script setup lang="ts">
import { IconRefresh } from '@tabler/icons-vue'
import Button from '../button/Button.vue'

const props = defineProps<{
  refresh?: () => {}
  loading?: boolean
  title?: string
  subtitle?: string
  new?: {
    label: string
    action: () => {}
    icon: any
  }
}>()
</script>
