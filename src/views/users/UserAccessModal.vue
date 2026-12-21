<template>
  <Modal
    v-model="open"
    title="Droits et accès utilisateur"
    :description="
      props.user
        ? `Gérer le rôle, le statut, les groupes et les permissions de ${props.user.username}`
        : ''
    "
    icon="i-tabler-shield-lock"
    confirm-label="Enregistrer les droits"
    :confirm-loading="store.accessLoading"
    form-id="user-access-form"
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <UForm
      id="user-access-form"
      :state="state"
      class="space-y-5"
      @submit="onSubmit"
    >
      <!-- Rôle & Statut -->
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Select
          v-model="state.role"
          name="role"
          :label="t('form_extra.role')"
          :options="roleItems"
          :placeholder="t('form_extra.role')"
        />

        <Combobox
          endpoint="warehouses/"
          optionLabel="name"
          optionValue="id"
          v-model="state.warehouse_id"
          name="warehouse_id"
          :label="t('menu.warehouse')"
          placeholder="Assigner un entrepôt"
        />
      </div>

      <div class="flex items-center justify-between py-1">
        <div>
          <p class="text-sm font-medium text-(--text-primary)">Compte actif</p>
          <p class="text-xs text-(--text-muted)">
            Désactiver pour suspendre l'accès de cet utilisateur
          </p>
        </div>
        <Switch v-model="state.is_active" name="is_active" />
      </div>

      <Separator />

      <!-- Groupes de permissions -->
      <section class="space-y-2">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wider text-(--secondary)">
            Groupes de permissions ({{ state.group_ids.length }})
          </p>
          <Button
            v-if="state.group_ids.length > 0"
            type="button"
            name="uncheck-all-groups"
            variant="ghost"
            color="neutral"
            size="xs"
            label="Tout décocher"
            @click="state.group_ids = []"
          />
        </div>

        <div
          v-if="store.groups.length > 0"
          class="grid max-h-40 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2"
        >
          <label
            v-for="group in store.groups"
            :key="group.id"
            class="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-(--hover)"
          >
            <Checkbox
              :model-value="state.group_ids.includes(group.id)"
              :label="group.name"
              @update:model-value="toggleGroup(group.id)"
            />
            <Badge type="neutral" :message="group.permissions?.length ?? 0" />
          </label>
        </div>
        <p v-else class="text-xs text-(--text-muted)">
          Aucun groupe de permissions disponible.
        </p>
      </section>

      <Separator />

      <!-- Permissions directes -->
      <section class="space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-xs font-semibold uppercase tracking-wider text-(--secondary)">
            Permissions directes ({{ state.permission_ids.length }})
          </p>
          <div class="flex items-center gap-2">
            <Button
              type="button"
              name="check-all-permissions"
              variant="ghost"
              color="neutral"
              size="xs"
              label="Tout cocher"
              @click="selectAllPermissions"
            />
            <Button
              v-if="state.permission_ids.length > 0"
              type="button"
              name="uncheck-all-permissions"
              variant="ghost"
              color="neutral"
              size="xs"
              label="Tout décocher"
              @click="state.permission_ids = []"
            />
          </div>
        </div>

        <Input
          v-model="permissionSearch"
          type="text"
          name="permissionSearch"
          :icon="IconSearch"
          placeholder="Filtrer les permissions..."
        />

        <div
          v-if="filteredPermissions.length > 0"
          class="grid max-h-52 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2"
        >
          <label
            v-for="perm in filteredPermissions"
            :key="perm.id"
            class="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-(--hover)"
          >
            <Checkbox
              :model-value="state.permission_ids.includes(perm.id)"
              :label="perm.name"
              @update:model-value="togglePermission(perm.id)"
            />
          </label>
        </div>
        <p v-else class="text-xs text-(--text-muted)">
          Aucune permission correspondante.
        </p>
      </section>
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import { IconSearch } from "@tabler/icons-vue";
import Badge from "@/components/badge/Badge.vue";
import Button from "@/components/button/Button.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import Combobox from "@/components/combobox/Combobox.vue";
import Select from "@/components/select/Select.vue";
import Separator from "@/components/separator/Separator.vue";
import Switch from "@/components/switch/Switch.vue";
import { useUserStore } from "@/store/userStore";
import type { UserRole } from "@/handler/usersHandler";

const props = defineProps<{
  user?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const store = useUserStore();
const toast = useToast();
const { t } = useI18n();
const permissionSearch = ref("");

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const roleItems = computed(() => [
  { label: t("user.role.admin"), value: "ADMIN" },
  { label: t("user.role.categoryManager"), value: "CATEGORY MANAGER" },
  { label: t("user.role.footWorker"), value: "FOOT WORKER" },
  { label: t("user.role.maintainer"), value: "MAINTAINER" },
]);

const state = reactive({
  role: undefined as UserRole | undefined,
  is_active: true,
  warehouse_id: "" as string,
  group_ids: [] as number[],
  permission_ids: [] as number[],
});

const filteredPermissions = computed(() => {
  const q = permissionSearch.value.trim().toLowerCase();
  if (!q) return store.permissions;
  return store.permissions.filter((p) => p.name.toLowerCase().includes(q));
});

watch(
  () => [props.isOpen, props.user],
  async () => {
    if (!props.isOpen || !props.user) return;
    permissionSearch.value = "";
    state.role = props.user.role;
    state.is_active = props.user.is_active ?? true;
    state.warehouse_id = props.user.warehouse?.id ?? props.user.warehouse_id ?? "";
    state.group_ids = (props.user.groups ?? []).map((g: any) => g.id);
    state.permission_ids = (props.user.permissions ?? []).map((p: any) => p.id);

    await Promise.all([
      store.permissions.length === 0 ? store.fetchPermissions() : Promise.resolve(),
      store.groups.length === 0 ? store.fetchGroups() : Promise.resolve(),
    ]);
  },
  { immediate: true },
);

const toggleGroup = (id: number) => {
  const idx = state.group_ids.indexOf(id);
  if (idx === -1) state.group_ids.push(id);
  else state.group_ids.splice(idx, 1);
};

const togglePermission = (id: number) => {
  const idx = state.permission_ids.indexOf(id);
  if (idx === -1) state.permission_ids.push(id);
  else state.permission_ids.splice(idx, 1);
};

const selectAllPermissions = () => {
  const ids = new Set(state.permission_ids);
  filteredPermissions.value.forEach((p) => ids.add(p.id));
  state.permission_ids = [...ids];
};

async function onSubmit() {
  if (!props.user?.id) return;
  try {
    await store.updateUserAccess(props.user.id, {
      role: state.role,
      is_active: state.is_active,
      warehouse_id: state.warehouse_id || null,
      group_ids: state.group_ids,
      permission_ids: state.permission_ids,
    });
    toast.add({
      title: "Droits mis à jour",
      description: `Les accès de ${props.user.username} ont été enregistrés`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
    await store.fetchUsers();
    emit("close");
  } catch {
    toast.add({
      title: "Échec de la mise à jour des droits",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  }
}
</script>
