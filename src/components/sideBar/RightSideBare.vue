<template>
  <!-- Backdrop sur écrans < xl -->
  <Transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-150"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="store.isSidebar"
      class="fixed inset-x-0 top-16 bottom-0 z-20 bg-black/30 backdrop-blur-[1px] xl:hidden"
      @click="store.handleClose()"
    />
  </Transition>

  <Transition
    enter-active-class="transition-transform duration-200 ease-out"
    enter-from-class="translate-x-full"
    enter-to-class="translate-x-0"
    leave-active-class="transition-transform duration-150 ease-in"
    leave-from-class="translate-x-0"
    leave-to-class="translate-x-full"
  >
    <aside
      v-if="store.isSidebar"
      class="fixed inset-x-0 top-16 bottom-0 z-30 flex flex-col border-l border-(--border) bg-(--surface) shadow-lg sm:left-auto sm:w-96"
    >
      <div class="flex h-14 shrink-0 items-center justify-between border-b border-(--border) px-4">
        <span class="text-sm font-semibold text-(--text-primary)">Filtres</span>
        <UButton
          name="close"
          type="button"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-tabler-x"
          aria-label="Fermer le panneau"
          @click="store.handleClose()"
        />
      </div>

      <section class="flex-1 overflow-y-auto p-4">
        <slot />
      </section>
    </aside>
  </Transition>
</template>

<script setup lang="ts">
import { useRSidebarStore } from "@/store/rSideBareStore";

const store = useRSidebarStore();
</script>