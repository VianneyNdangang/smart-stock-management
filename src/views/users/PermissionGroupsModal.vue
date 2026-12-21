<template>
  <Modal
    v-model="open"
    title="Groupes de permissions"
    description="Créez et modifiez des groupes de droits réutilisables pour vos utilisateurs"
    icon="i-tabler-users-group"
    hide-footer
    :ui="{ content: 'sm:max-w-3xl' }"
  >
    <div class="grid grid-cols-1 gap-5 md:grid-cols-5">
      <!-- Liste des groupes -->
      <div class="space-y-3 md:col-span-2">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wider text-(--secondary)">
            Groupes ({{ store.groups.length }})
          </p>
          <Button
            type="button"
            name="new-group"
            variant="ghost"
            color="secondary"
            size="xs"
            icon="i-tabler-plus"
            label="Nouveau"
            @click="resetEditor"
          />
        </div>

        <div class="max-h-80 divide-y divide-(--border)/60 overflow-y-auto pr-1">
          <div
            v-for="group in store.groups"
            :key="group.id"
            class="flex items-center justify-between gap-2 px-2 py-2 transition-colors"
            :class="
              editingId === group.id
                ? 'bg-(--primary)/8 text-(--primary)'
                : 'hover:bg-(--hover)'
            "
          >
            <button
              type="button"
              class="min-w-0 flex-1 cursor-pointer text-left"
              @click="selectGroup(group)"
            >
              <p class="truncate text-sm font-medium text-(--text-primary)">
                {{ group.name }}
              </p>
              <p class="text-xs text-(--text-muted)">
                {{ group.permissions?.length ?? 0 }} permission(s)
              </p>
            </button>

            <Button
              type="button"
              :name="`delete-group-${group.id}`"
              variant="ghost"
              color="error"
              size="xs"
              icon="i-tabler-trash"
              aria-label="Supprimer le groupe"
              @click="handleDeleteGroup(group.id)"
            />
          </div>

          <p v-if="store.groups.length === 0" class="py-6 text-center text-xs text-(--text-muted)">
            Aucun groupe créé.
          </p>
        </div>
      </div>

      <!-- Éditeur de groupe -->
      <UForm
        :schema="schema"
        :state="state"
        class="space-y-4 border-t border-(--border) pt-4 md:col-span-3 md:border-t-0 md:border-l md:pt-0 md:pl-5"
        @submit="onSubmit"
      >
        <p class="text-sm font-semibold text-(--text-primary)">
          {{ editingId ? "Modifier le groupe" : "Nouveau groupe" }}
        </p>

        <Input
          v-model="state.name"
          type="text"
          name="name"
          label="Nom du groupe"
          placeholder="Ex: Gestionnaire Stock"
        />

        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-(--text-secondary)">
              Permissions ({{ state.permission_ids.length }})
            </span>
            <Button
              v-if="state.permission_ids.length > 0"
              type="button"
              name="uncheck-all-group-permissions"
              variant="ghost"
              color="neutral"
              size="xs"
              label="Tout décocher"
              @click="state.permission_ids = []"
            />
          </div>

          <Input
            v-model="permissionSearch"
            type="text"
            name="permissionSearch"
            :icon="IconSearch"
            placeholder="Rechercher une permission..."
          />

          <div class="max-h-52 space-y-1 overflow-y-auto pr-1">
            <label
              v-for="perm in filteredPermissions"
              :key="perm.id"
              class="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-(--hover)"
            >
              <Checkbox
                :model-value="state.permission_ids.includes(perm.id)"
                :label="perm.name"
                @update:model-value="togglePermission(perm.id)"
              />
            </label>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <Button
            v-if="editingId"
            type="button"
            name="cancel-group-edit"
            variant="secondary"
            color="neutral"
            label="Annuler"
            @click="resetEditor"
          />
          <Button
            type="submit"
            name="save-group"
            variant="primary"
            color="secondary"
            :loading="store.accessLoading"
            :label="editingId ? 'Mettre à jour' : 'Créer le groupe'"
          />
        </div>
      </UForm>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useToast } from "@nuxt/ui/composables";
import { IconSearch } from "@tabler/icons-vue";
import { z } from "zod";
import Button from "@/components/button/Button.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import { useUserStore, type PermissionGroup } from "@/store/userStore";

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const store = useUserStore();
const toast = useToast();
const editingId = ref<number | undefined>(undefined);
const permissionSearch = ref("");

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const schema = z.object({
  name: z.string().trim().min(1, "Le nom du groupe est requis"),
});

const state = reactive({
  name: "",
  permission_ids: [] as number[],
});

const filteredPermissions = computed(() => {
  const q = permissionSearch.value.trim().toLowerCase();
  if (!q) return store.permissions;
  return store.permissions.filter((p) => p.name.toLowerCase().includes(q));
});

const resetEditor = () => {
  editingId.value = undefined;
  state.name = "";
  state.permission_ids = [];
};

const selectGroup = (group: PermissionGroup) => {
  editingId.value = group.id;
  state.name = group.name;
  state.permission_ids = (group.permissions ?? []).map((p) => p.id);
};

watch(
  () => props.isOpen,
  async (isOpen) => {
    if (!isOpen) return;
    resetEditor();
    permissionSearch.value = "";
    await Promise.all([
      store.permissions.length === 0 ? store.fetchPermissions() : Promise.resolve(),
      store.fetchGroups(),
    ]);
  },
  { immediate: true },
);

const togglePermission = (id: number) => {
  const idx = state.permission_ids.indexOf(id);
  if (idx === -1) state.permission_ids.push(id);
  else state.permission_ids.splice(idx, 1);
};

async function onSubmit() {
  try {
    await store.saveGroup(
      { name: state.name, permission_ids: state.permission_ids },
      editingId.value,
    );
    toast.add({
      title: editingId.value ? "Groupe mis à jour" : "Groupe créé",
      color: "success",
      icon: "i-tabler-circle-check",
    });
    resetEditor();
  } catch {
    toast.add({
      title: "Échec de l'opération",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  }
}

const handleDeleteGroup = async (id: number) => {
  try {
    await store.deleteGroup(id);
    if (editingId.value === id) resetEditor();
    toast.add({
      title: "Groupe supprimé",
      color: "success",
      icon: "i-tabler-circle-check",
    });
  } catch {
    toast.add({
      title: "Impossible de supprimer ce groupe",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  }
};
</script>
