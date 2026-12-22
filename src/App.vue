<script setup lang="ts">
import MainLayourt from "./layourts/MainLayourt.vue";
import { onMounted } from "vue";
import { useThemeStore } from "@/store/themeStore";

const themeStore = useThemeStore();

onMounted(() => {
  themeStore.applyTheme();
});
</script>

<template>
  <UApp>
    <MainLayourt />
  </UApp>
</template>