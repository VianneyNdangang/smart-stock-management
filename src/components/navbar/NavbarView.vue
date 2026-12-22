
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

        <!-- Profil desktop & mobile via DropdownMenu -->
        <UDropdownMenu
          :items="userMenuItems"
          :content="{ align: 'end' }"
          :ui="{ content: 'w-72' }"
        >
          <UButton
            color="neutral"
            variant="ghost"
            class="hidden max-w-56 items-center gap-2 px-2 md:inline-flex"
            :aria-label="t('navbar.profile')"
          >
            <Profile
              :src="connectedUser?.avatar ?? connectedUser?.profileUrl"
              :name="connectedUser?.username"
              :email="connectedUser?.email"
              showName
              size="md"
            />
          </UButton>

          <template #user-info>
            <div class="flex w-full flex-col gap-3 py-1 text-left">
              <div class="flex items-center gap-3">
                <UAvatar
                  :src="connectedUser?.avatar ?? connectedUser?.profileUrl"
                  :alt="connectedUser?.username || t('navbar.profile')"
                  :text="connectedUser?.username?.slice(0, 1)?.toUpperCase() || 'U'"
                  size="lg"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-(--text-primary)">
                    {{ connectedUser?.username || '-' }}
                  </p>
                  <p class="truncate text-xs text-(--text-muted)">
                    {{ [connectedUser?.first_name, connectedUser?.last_name].filter(Boolean).join(' ') || '-' }}
                  </p>
                </div>
              </div>

              <div class="space-y-1 border-t border-(--border) pt-2 text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form.first_name') }}</span>
                  <span class="font-medium text-(--text-primary)">
                    {{ connectedUser?.first_name || '-' }}
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form.last_name') }}</span>
                  <span class="font-medium text-(--text-primary)">
                    {{ connectedUser?.last_name || '-' }}
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form.email') }}</span>
                  <span class="truncate font-medium text-(--text-primary)">
                    {{ connectedUser?.email || '-' }}
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form.phone') }}</span>
                  <span class="font-medium text-(--text-primary)">
                    {{ connectedUser?.phone || '-' }}
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form_extra.role') }}</span>
                  <Badge type="primary" :message="connectedUser?.role || '-'" />
                </div>
              </div>
            </div>
          </template>
        </UDropdownMenu>

        <UDropdownMenu
          :items="userMenuItems"
          :content="{ align: 'end' }"
          :ui="{ content: 'w-72' }"
        >
          <UButton
            class="md:hidden"
            color="neutral"
            variant="ghost"
            icon="i-tabler-dots-vertical"
            :aria-label="t('navbar.menu')"
          />

          <template #user-info>
            <div class="flex w-full flex-col gap-3 py-1 text-left">
              <div class="flex items-center gap-3">
                <UAvatar
                  :src="connectedUser?.avatar ?? connectedUser?.profileUrl"
                  :alt="connectedUser?.username || t('navbar.profile')"
                  :text="connectedUser?.username?.slice(0, 1)?.toUpperCase() || 'U'"
                  size="lg"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-(--text-primary)">
                    {{ connectedUser?.username || '-' }}
                  </p>
                  <p class="truncate text-xs text-(--text-muted)">
                    {{ [connectedUser?.first_name, connectedUser?.last_name].filter(Boolean).join(' ') || '-' }}
                  </p>
                </div>
              </div>

              <div class="space-y-1 border-t border-(--border) pt-2 text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form.first_name') }}</span>
                  <span class="font-medium text-(--text-primary)">
                    {{ connectedUser?.first_name || '-' }}
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form.last_name') }}</span>
                  <span class="font-medium text-(--text-primary)">
                    {{ connectedUser?.last_name || '-' }}
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form.email') }}</span>
                  <span class="truncate font-medium text-(--text-primary)">
                    {{ connectedUser?.email || '-' }}
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form.phone') }}</span>
                  <span class="font-medium text-(--text-primary)">
                    {{ connectedUser?.phone || '-' }}
                  </span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-(--text-muted)">{{ t('form_extra.role') }}</span>
                  <Badge type="primary" :message="connectedUser?.role || '-'" />
                </div>
              </div>
            </div>
          </template>
        </UDropdownMenu>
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

  <!-- Confirmation de déconnexion -->
  <Modal
    v-model="isLogoutConfirm"
    :title="t('navbar.logoutConfirmTitle')"
    :description="t('navbar.logoutConfirmMessage')"
    icon="i-tabler-logout-2"
    :confirm-label="t('navbar.logout')"
    :ui="{ content: 'sm:max-w-md' }"
    @confirm="handleConfirmLogout"
  />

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
import type { DropdownMenuItem, NavigationMenuItem } from '@nuxt/ui'
import { useProfileStore } from '@/store/profilStore'

import Badge from '../badge/Badge.vue'
import Modal from '../molecules/Modal.vue'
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
const isUpdate = ref(false)
const isLogoutConfirm = ref(false)

const userMenuItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      slot: 'user-info',
      type: 'label',
    },
  ],
  [
    {
      label: t('navbar.updateProfile'),
      icon: 'i-tabler-edit',
      onSelect: () => {
        isUpdate.value = true
      },
    },
  ],
  [
    {
      label: t('navbar.logout'),
      icon: 'i-tabler-logout-2',
      color: 'error',
      onSelect: () => {
        isLogoutConfirm.value = true
      },
    },
  ],
])

const handleConfirmLogout = () => {
  isLogoutConfirm.value = false
  store.logoutUser()
}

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
</script>
