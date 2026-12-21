<script setup lang="ts">
import { useRouter } from "vue-router";

const router = useRouter();

const goBack = () => {
  router.go(-1);
};
</script>

<template>
  <div class="sticky top-16 z-20 mb-3 -mx-3 border-b border-(--border) bg-(--surface)/95 px-3 py-2 backdrop-blur sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6">
    <UButton
      type="button"
      color="neutral"
      variant="ghost"
      icon="i-tabler-arrow-left"
      label="Back"
      class="font-bold"
      @click="goBack"
    />
  </div>
</template>