<template>
  <div
    class="fixed inset-0 z-100 flex items-center justify-center bg-(--background)/70 backdrop-blur-xs"
    role="status"
    aria-live="polite"
    aria-label="Chargement"
  >
    <div class="flex flex-col items-center justify-center gap-3 rounded-lg border border-(--border) bg-(--surface) p-6 shadow-md">
      <img src="/images/logo.jpg" alt="Logo" class="h-auto w-12 rounded-md" />
      <UProgress animation="carousel" color="secondary" size="sm" class="w-45" />
    </div>
  </div>
</template>