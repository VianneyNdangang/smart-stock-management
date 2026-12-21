<template>
  <div class="w-full">
    <div
      v-for="i in 10"
      :key="i"
      class="grid grid-cols-[40px_2fr_1fr_1fr_1fr_100px_80px] items-center gap-4 border-b border-(--border) px-4 py-3"
    >
      <!-- Checkbox -->
      <USkeleton class="h-4 w-4" />

      <!-- Product -->
      <div class="flex min-w-0 items-center gap-3">
        <!-- Product image rectangulaire -->
        <USkeleton class="h-11 w-14 shrink-0 rounded-md" />

        <!-- Product name / reference -->
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <USkeleton class="h-4 w-3/5" />
          <USkeleton class="h-3 w-2/5" />
        </div>
      </div>

      <!-- Category -->
      <USkeleton class="h-4 w-3/4" />

      <!-- Price -->
      <USkeleton class="h-4 w-1/2" />

      <!-- Stock -->
      <USkeleton class="h-4 w-1/2" />

      <!-- Status -->
      <USkeleton class="h-6 w-16 rounded-full" />

      <!-- Actions -->
      <div class="flex items-center gap-2">
        <USkeleton class="h-7 w-7" />
        <USkeleton class="h-7 w-7" />
      </div>
    </div>
  </div>
</template>