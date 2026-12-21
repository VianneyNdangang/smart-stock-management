
<template>
  <div
    v-if="showNavigation"
    class="flex min-h-svh w-full bg-(--background) text-(--text-primary)"
  >
    <!-- Sidebar desktop / slideover mobile (USidebar réserve son propre espace dans le flex) -->
    <SidebarView v-model:open="isSidebarOpen" :items="navigationItems" />

    <!-- Colonne principale : navbar sticky + contenu fluide -->
    <div
      class="flex min-w-0 flex-1 flex-col transition-[padding] duration-200"
      :class="rightSidebarStore.isSidebar ? 'xl:pr-96' : ''"
    >
      <NavbarView
        :items="navigationItems"
        :sidebar-open="isSidebarOpen"
        @toggle-sidebar="isSidebarOpen = !isSidebarOpen"
      />

      <main class="relative min-w-0 flex-1 px-3 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
        <div class="mx-auto w-full max-w-[1600px]">
          <LoadingView v-if="loadingStore.isLoading" />
          <RouterView />
        </div>
      </main>

      <ScrollButton />
    </div>
  </div>

  <!-- Layout authentification & pages système -->
  <AuthLayourt v-else>
    <LoadingView v-if="loadingStore.isLoading" />
    <RouterView />
  </AuthLayourt>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'

import { MenuList } from '@/router/menu'
import { connectSocket } from '@/helpers/socket'

import { useLoadingStore } from '@/store/loadingStore'
import { useProfileStore } from '@/store/profilStore'
import { useRSidebarStore } from '@/store/rSideBareStore'

import AuthLayourt from './AuthLayourt.vue'
import NavbarView from '@/components/navbar/NavbarView.vue'
import SidebarView from '@/components/sideBar/SidebarView.vue'
import LoadingView from '@/components/molecules/LoadingView.vue'
import ScrollButton from '@/components/scrollButton/ScrollButton.vue'

import { useI18n } from 'vue-i18n'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const rightSidebarStore = useRSidebarStore()
const loadingStore = useLoadingStore()
const profileStore = useProfileStore()

const isSidebarOpen = ref(localStorage.getItem('sidebar') === 'open')

watch(isSidebarOpen, (open) => {
  localStorage.setItem('sidebar', open ? 'open' : 'close')
})

let sessionInitialized = false

const showNavigation = computed(
  () => route.meta.hideNavigation !== true
)

const menuIcons: Record<string, string> = {
  components: 'i-tabler-components',
  dashboard: 'i-tabler-layout-dashboard',
  users: 'i-tabler-users',
  alerts: 'i-tabler-bell-ringing',
  sales: 'i-tabler-shopping-cart',
  stock: 'i-tabler-box-multiple',
  stock_entries: 'i-tabler-package-import',
  warehouse: 'i-tabler-building-warehouse',
  inventory_sessions: 'i-tabler-clipboard-check',
  damaged_items: 'i-tabler-alert-triangle',
  suppliers: 'i-tabler-building-store',
  categories: 'i-tabler-folders',
  products: 'i-tabler-package',
  campaigns: 'i-tabler-speakerphone',
  transits: 'i-tabler-truck-delivery',
}

const navigationItems = computed(() => {
  const mapItem = (item: (typeof MenuList.value)[number]) => ({
    label: t(item.label),
    icon: menuIcons[item.name],
    to: item.path || undefined,
    children: item.children
      ?.filter((child) => child.allow)
      .map((child) => ({
        label: t(child.label),
        icon: menuIcons[child.name],
        to: child.path || undefined,
      })),
  })

  return MenuList.value
    .filter((item) => item.allow)
    .map(mapItem)
})

const initializeSession = () => {
  if (sessionInitialized || !showNavigation.value) return

  sessionInitialized = true
  connectSocket()
  void profileStore.fetchProfile()
}

watch(showNavigation, (visible) => {
  if (!visible) {
    sessionInitialized = false
    return
  }

  initializeSession()
})

onMounted(async () => {
  await router.isReady()
  initializeSession()
})
</script>
