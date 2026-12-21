<template>
  <div class="w-full">
    <!-- Skeleton rows -->
    <div
      v-for="i in 10"
      :key="i"
      class="flex w-full items-center gap-4 border-b border-(--border) px-3 py-3"
    >
      <!-- Checkbox -->
      <USkeleton class="h-4 w-4 shrink-0" />

      <!-- Product / Name -->
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <USkeleton class="h-9 w-9 shrink-0 rounded-full" />

        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <USkeleton class="h-4 w-3/5" />
          <USkeleton class="h-3 w-2/5" />
        </div>
      </div>

      <!-- Category -->
      <div class="hidden w-1/6 md:block">
        <USkeleton class="h-4 w-4/5" />
      </div>

      <!-- Price -->
      <div class="hidden w-1/6 md:block">
        <USkeleton class="h-4 w-3/5" />
      </div>

      <!-- Stock -->
      <div class="hidden w-1/6 md:block">
        <USkeleton class="h-4 w-1/2" />
      </div>

      <!-- Status -->
      <div class="hidden w-1/6 md:block">
        <USkeleton class="h-6 w-16 rounded-full" />
      </div>

      <!-- Actions -->
      <div class="flex shrink-0 items-center gap-2">
        <USkeleton class="h-7 w-7" />
        <USkeleton class="h-7 w-7" />
      </div>
    </div>
  </div>
</template>