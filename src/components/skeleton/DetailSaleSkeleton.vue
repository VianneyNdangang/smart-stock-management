<template>
  <Card>
    <div class="flex flex-col gap-5">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex flex-col gap-2">
          <USkeleton class="h-4 w-16" />
          <USkeleton class="h-6 w-40" />
        </div>

        <!-- Status -->
        <USkeleton class="h-7 w-24 rounded-full" />
      </div>

      <!-- Informations générales -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          v-for="i in 4"
          :key="i"
          class="rounded-lg border border-(--border) p-3 flex flex-col gap-2"
        >
          <USkeleton class="h-4 w-20" />
          <USkeleton class="h-5 w-32" />
        </div>
      </div>

      <!-- Produits -->
      <div>
        <USkeleton class="h-6 w-24 mb-3" />

        <div class="overflow-hidden rounded-lg border border-(--border)">
          <!-- Header table -->
          <div class="grid grid-cols-4 gap-4 px-4 py-3 border-b border-(--border)">
            <USkeleton class="h-4 w-20" />
            <USkeleton class="h-4 w-16 mx-auto" />
            <USkeleton class="h-4 w-20 ml-auto" />
            <USkeleton class="h-4 w-16 ml-auto" />
          </div>

          <!-- Rows -->
          <div
            v-for="i in 2"
            :key="i"
            class="grid grid-cols-4 gap-4 px-4 py-4 border-b border-(--border) last:border-0"
          >
            <!-- Produit -->
            <div class="flex flex-col gap-2">
              <USkeleton class="h-4 w-32" />
              <USkeleton class="h-3 w-20" />
            </div>

            <!-- Quantité -->
            <USkeleton class="h-4 w-8 mx-auto" />

            <!-- Prix -->
            <USkeleton class="h-4 w-20 ml-auto" />

            <!-- Total -->
            <USkeleton class="h-4 w-24 ml-auto" />
          </div>
        </div>
      </div>

      <!-- Résumé -->
      <div class="flex justify-end">
        <div class="w-full sm:w-80 flex flex-col gap-3">
          <!-- Sous-total -->
          <div class="flex justify-between">
            <USkeleton class="h-4 w-20" />
            <USkeleton class="h-4 w-24" />
          </div>

          <!-- Remise -->
          <div class="flex justify-between">
            <USkeleton class="h-4 w-16" />
            <USkeleton class="h-4 w-20" />
          </div>

          <!-- Total -->
          <div class="flex justify-between border-t border-(--border) pt-3 mt-2">
            <USkeleton class="h-6 w-14" />
            <USkeleton class="h-7 w-28" />
          </div>
        </div>
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import Card from "@/components/card/Card.vue";
</script>