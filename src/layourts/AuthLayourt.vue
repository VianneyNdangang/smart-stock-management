<script setup lang="ts">
import ThemeButton from "@/components/theme/ThemeButton.vue";
import LanguageToggle from "@/components/navbar/LanguageToggle.vue";
</script>

<template>
  <div class="relative min-h-svh w-full bg-(--background) text-(--text-primary) isolate">
    <div
      class="fixed top-4 right-4 z-20 flex items-center gap-1 rounded-lg border border-(--border) bg-(--surface)/85 p-1 shadow-xs backdrop-blur-md"
    >
      <ThemeButton />
      <LanguageToggle />
    </div>

    <main class="min-h-svh w-full">
      <slot />
    </main>
  </div>
</template>
