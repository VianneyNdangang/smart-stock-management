
<template>
  <header
    class="sticky top-0 z-30 flex h-16 w-full shrink-0 items-center border-b border-(--border) bg-(--surface)/90 px-3 backdrop-blur-md transition-colors sm:px-5 lg:px-6"
  >
    <div class="flex w-full min-w-0 items-center gap-2 sm:gap-3">

      <!-- Navigation mobile / tablette -->
      <UButton
        class="lg:hidden"
        color="neutral"
        variant="ghost"
        icon="i-tabler-menu-2"
        :aria-label="t('navbar.openMenu')"
        @click="isMenu = true"
      />

      <!-- Sidebar desktop -->
      <UButton
        class="hidden lg:inline-flex"
        color="neutral"
        variant="ghost"
        :icon="props.sidebarOpen
          ? 'i-tabler-layout-sidebar-left-collapse'
          : 'i-tabler-layout-sidebar-left-expand'"
        :aria-label="props.sidebarOpen
          ? t('navbar.collapseSidebar')
          : t('navbar.expandSidebar')"
        @click="emit('toggle-sidebar')"
      />

      <!-- Informations utilisateur et recherche -->
      <div class="hidden min-w-0 flex-1 items-center gap-4 md:flex">
        <div class="hidden min-w-36 max-w-52 shrink-0 xl:block">
          <p class="truncate text-sm font-semibold text-(--text-primary)">
            {{ greeting }}
            <span class="text-(--secondary)">
              {{ connectedUser?.username || '' }}
            </span>
          </p>
          <p class="truncate text-xs text-(--text-muted)">
            {{ connectedUser?.role || '' }}
          </p>
        </div>

        <DashboardSearch
          endpoint="products"
          property="name"
          routeName="product_detail"
          shortcut="meta_k"
          class="w-full max-w-md lg:max-w-lg"
        />
      </div>

      <!-- Actions -->
      <div class="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">

        <!-- Recherche mobile -->
        <div class="md:hidden">
          <MobileSearchBare />
        </div>

        <!-- Notifications -->
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-tabler-bell"
          :aria-label="t('menu.alerts')"
          to="/alerts"
        />

        <!-- Thème et langue -->
        <ThemeButton />
        <LanguageToggle />

        <USeparator orientation="vertical" class="mx-1 hidden h-6 md:block" />

        <!-- Profil desktop -->
        <UTooltip :text="t('navbar.profile')">
          <UButton
            color="neutral"
            variant="ghost"
            class="hidden max-w-56 items-center gap-2 px-2 md:inline-flex"
            :aria-label="t('navbar.profile')"
            @click="isProfile = true"
          >
            <Profile
              :name="connectedUser?.username"
              :email="connectedUser?.email"
              showName
              size="md"
            />
          </UButton>
        </UTooltip>

        <!-- Actions mobiles -->
        <UButton
          class="md:hidden"
          color="neutral"
          variant="ghost"
          icon="i-tabler-dots-vertical"
          :aria-label="t('navbar.menu')"
          @click="isProfile = true"
        />
      </div>
    </div>
  </header>

  <!-- Navigation mobile -->
  <USlideover
    v-model:open="isMenu"
    side="left"
    :ui="{ content: 'w-[min(20rem,85vw)]' }"
  >
    <template #content>
      <div class="flex h-full flex-col bg-(--surface)">

        <!-- Logo et fermeture -->
        <div class="flex h-16 shrink-0 items-center justify-between border-b border-(--border) px-4">
          <div class="flex min-w-0 items-center gap-2.5">
            <img
              src="/images/glotelho-e-commerce-logo-white-220x60.png"
              alt="Glotelho Ecommerce"
              class="h-10 w-auto shrink-0 object-contain"
            />
            <div class="flex min-w-0 flex-col">
              <p class="truncate text-2xl font-bold leading-tight tracking-tight text-(--text-primary)">
                Glotelho
              </p>
              <p class="text-[9px] font-bold uppercase tracking-widest text-(--secondary)">
                STOCK MANAGEMENT
              </p>
            </div>
          </div>

          <UButton
            color="neutral"
            variant="ghost"
            icon="i-tabler-x"
            :aria-label="t('navbar.closeMenu')"
            @click="isMenu = false"
          />
        </div>

        <!-- Titre -->
        <p class="px-4 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
          {{ t('navbar.menu') }}
        </p>

        <!-- Liens de navigation -->
        <div class="min-h-0 flex-1 overflow-y-auto px-2 py-2">
          <UNavigationMenu
            orientation="vertical"
            :items="props.items"
            color="secondary"
            variant="pill"
            highlight
            highlight-color="secondary"
            :ui="mobileNavigationUi"
            class="w-full"
          />
        </div>

        <!-- Pied de menu -->
        <div class="border-t border-(--border) p-4">
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-(--text-primary)">
                {{ connectedUser?.username }}
              </p>
              <p class="truncate text-xs text-(--text-muted)">
                {{ connectedUser?.role }}
              </p>
            </div>

            <ThemeButton />
          </div>
        </div>
      </div>
    </template>
  </USlideover>

  <!-- Profil utilisateur -->
  <USlideover
    v-model:open="isProfile"
    side="right"
    :ui="{ content: 'w-[min(24rem,90vw)]' }"
  >
    <template #content>
      <div class="flex h-full flex-col bg-(--surface) p-5">

        <!-- En-tête du profil -->
        <div class="mb-5 flex flex-col items-center justify-center">
          <UAvatar
            :src="connectedUser?.profileUrl"
            :alt="connectedUser?.username || t('navbar.profile')"
            :text="connectedUser?.username?.slice(0, 1)?.toUpperCase() || 'U'"
            size="3xl"
          />

          <p class="mt-3 text-lg font-semibold text-(--text-primary)">
            {{ connectedUser?.username }}
          </p>

          <p class="text-sm text-(--secondary)">
            {{ connectedUser?.email }}
          </p>
        </div>

        <!-- Informations -->
        <div class="flex-1 border-t border-(--border) pt-4">
          <dl class="grid grid-cols-2 gap-4 text-sm">
            <dt class="text-(--secondary)">
              {{ t('form.first_name') }}
            </dt>
            <dd class="text-right text-(--text-muted)">
              {{ connectedUser?.first_name || '-' }}
            </dd>

            <dt class="text-(--secondary)">
              {{ t('form.last_name') }}
            </dt>
            <dd class="text-right text-(--text-muted)">
              {{ connectedUser?.last_name || '-' }}
            </dd>

            <dt class="text-(--secondary)">
              {{ t('form.email') }}
            </dt>
            <dd class="break-all text-right text-(--text-muted)">
              {{ connectedUser?.email || '-' }}
            </dd>

            <dt class="text-(--secondary)">
              {{ t('form.phone') }}
            </dt>
            <dd class="text-right text-(--text-muted)">
              {{ connectedUser?.phone || '-' }}
            </dd>

            <dt class="text-(--secondary)">
              {{ t('form_extra.role') }}
            </dt>
            <dd class="text-right text-(--text-muted)">
              {{ connectedUser?.role || '-' }}
            </dd>
          </dl>
        </div>

        <!-- Actions du profil -->
        <div class="mt-4 flex flex-col gap-2">
          <Button
            name="updateProfile"
            :label="t('navbar.updateProfile')"
            type="button"
            variant="primary"
            w="full"
            :click="handleUpdateProfile"
          />

          <Button
            name="logout"
            variant="secondary"
            :click="store.logoutUser"
            type="button"
            :label="t('navbar.logout')"
            w="full"
            :icon="IconLogout2"
          />
        </div>
      </div>
    </template>
  </USlideover>

  <!-- Modification du profil -->
  <UpdateProfile
    :isOpen="isUpdate"
    @close="isUpdate = false"
  />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { IconLogout2 } from '@tabler/icons-vue'
import type { NavigationMenuItem } from '@nuxt/ui'

import { useProfileStore } from '@/store/profilStore'

import Button from '../button/Button.vue'
import DashboardSearch from '../search/DashboardSearch.vue'
import MobileSearchBare from '../search/MobileSearchBare.vue'
import ThemeButton from '../theme/ThemeButton.vue'
import LanguageToggle from './LanguageToggle.vue'
import UpdateProfile from '../profile/updateProfile.vue'
import Profile from '../profile/Profile.vue'

const props = withDefaults(
  defineProps<{
    items?: NavigationMenuItem[]
    sidebarOpen?: boolean
  }>(),
  {
    items: () => [],
    sidebarOpen: false,
  },
)

const emit = defineEmits<{
  (e: 'toggle-sidebar'): void
}>()

const { t } = useI18n()
const route = useRoute()

const store = useProfileStore()

const { connectedUser } = storeToRefs(store)

const isMenu = ref(false)
const isProfile = ref(false)
const isUpdate = ref(false)

const mobileNavigationUi = {
  root: 'w-full',
  list: 'w-full gap-1',
  link: 'px-3 py-2 text-sm font-medium',
  linkLeadingIcon: 'size-5 shrink-0',
}

watch(
  () => route.fullPath,
  () => {
    isMenu.value = false
  },
)

const currentHour = new Date().getHours()

const greeting = computed(() =>
  t(
    currentHour < 12
      ? 'navbar.greeting.morning'
      : currentHour < 17
        ? 'navbar.greeting.afternoon'
        : 'navbar.greeting.evening'
  )
)

const handleUpdateProfile = () => {
  isProfile.value = false
  isUpdate.value = true
}
</script>
