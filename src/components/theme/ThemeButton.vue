<template>
  <UButton
    type="button"
    color="neutral"
    variant="ghost"
    :icon="isDark ? 'i-tabler-sun' : 'i-tabler-moon-stars'"
    :aria-label="t('navbar.theme')"
    :title="t('navbar.theme')"
    @click="themeStore.toggleTheme()"
  />
</template>

<script setup lang="ts">
import { useThemeStore } from "@/store/themeStore";
import { storeToRefs } from "pinia";
import { useI18n } from "vue-i18n";

const themeStore = useThemeStore();

const { isDark } = storeToRefs(themeStore);
const { t } = useI18n();
</script>