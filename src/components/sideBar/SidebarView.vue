<template>
  <USidebar
    v-model:open="isOpen"
    collapsible="icon"
    breakpoint="lg"
    rail
    :ui="{
      container: 'h-full bg-(--surface) border-r border-(--border)',
      header: 'p-0',
      body: 'px-2 py-3',
      footer: 'border-t border-(--border) px-3 py-3',
    }"
  >
    <template #header>
      <div class="w-full">
        <div
          class="flex h-16 w-full items-center gap-2.5 border-b border-(--sidebar-border) px-3"
          :class="isOpen ? 'justify-start' : 'justify-center px-2'"
        >
          <img
            src="/images/glotelho-e-commerce-logo-white-220x60.png"
            alt="Glotelho Ecommerce"
            class=" h-full w-auto shrink-0 object-contain"
          />
          <div v-if="isOpen" class="flex min-w-0 flex-col">
            <p class="truncate text-[30px] font-bold leading-tight tracking-tight text-(--text-primary)">
              Glotelho
            </p>
            <p class="text-[9px] font-bold uppercase tracking-widest text-(--secondary)">
              STOCK MANAGEMENT
            </p>
          </div>
        </div>

        <p
          v-if="isOpen"
          class="px-4 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)"
        >
          {{ t("navbar.menu") }}
        </p>
      </div>
    </template>

    <UNavigationMenu
      orientation="vertical"
      :items="items"
      :collapsed="!isOpen"
      :tooltip="!isOpen"
      :popover="!isOpen"
      color="secondary"
      variant="pill"
      highlight
      highlight-color="secondary"
      :ui="navigationUi"
      class="w-full"
    />
  </USidebar>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { NavigationMenuItem } from "@nuxt/ui";

defineProps<{ items: NavigationMenuItem[] }>();

const isOpen = defineModel<boolean>("open", { default: true });
const { t } = useI18n();

const navigationUi = computed(() => ({
  root: "w-full",
  list: "w-full gap-1",
  link: isOpen.value ? "px-3 py-2 text-sm font-medium" : "justify-center px-2 py-2",
  linkLeadingIcon: "size-5 shrink-0",
}));
</script>