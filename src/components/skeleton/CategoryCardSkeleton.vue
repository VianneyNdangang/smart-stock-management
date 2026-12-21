<script setup lang="ts">
import Card from "../card/Card.vue";
</script>

<template>
  <Card>
    <div class="w-full flex flex-col gap-3">
      <!--Header-->
      <div class="space-y-2 p-2 flex justify-between">
        <USkeleton class="h-7 w-1/2" />
        <USkeleton class="w-16 h-7" />
      </div>
      <!-- Description -->
      <div class="space-y-2 p-2">
        <USkeleton class="h-4 w-full" />
        <USkeleton class="h-4 w-5/6" />
        <USkeleton class="h-4 w-3/4" />
      </div>

      <!-- Stats -->
      <div class="flex items-center justify-between">
        <!-- Products -->
        <div class="space-y-2">
          <USkeleton class="h-3 w-16" />
          <USkeleton class="h-5 w-8" />
        </div>

        <!-- Stock -->
        <div class="space-y-2">
          <USkeleton class="h-3 w-12" />
          <USkeleton class="h-5 w-8" />
        </div>

        <!-- Status -->
        <div class="space-y-2">
          <USkeleton class="h-3 w-14" />
          <USkeleton class="h-5 w-16" />
        </div>
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-between">
        <!-- Created at -->
        <div class="flex items-center gap-2">
          <USkeleton class="h-3 w-20" />
          <USkeleton class="h-4 w-24" />
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2">
          <USkeleton class="size-4" />
          <USkeleton class="size-4" />
        </div>
      </div>
    </div>
  </Card>
</template>
