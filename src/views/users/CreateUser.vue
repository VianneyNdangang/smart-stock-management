<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('users.modify') : t('users.new')"
    :description="
      isEdit
        ? t('users.modifyDescription', { name: props.user.username })
        : t('users.newDescription')
    "
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-user-plus'"
    :confirm-label="isEdit ? t('users.modify') : t('users.new')"
    :confirm-loading="store.loading"
    form-id="user-form"
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <UForm
      id="user-form"
      :schema="schema"
      :state="state"
      class="space-y-6"
      @submit="onSubmit"
    >
      <!-- Informations personnelles -->
      <section class="space-y-3">
        <p class="text-xs font-semibold text-secondary">
          {{ t("users.sections.personal") }}
        </p>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            v-model="state.first_name"
            type="text"
            name="first_name"
            :label="t('form.first_name')"
            :placeholder="t('form.first_name')"
          />
          <Input
            v-model="state.last_name"
            type="text"
            name="last_name"
            :label="t('form.last_name')"
            :placeholder="t('form.last_name')"
          />
        </div>
        <Input
          v-model="state.username"
          type="text"
          name="username"
          :label="t('form.username')"
          :placeholder="t('form.username')"
        />
      </section>

      <!-- Contacts -->
      <section class="space-y-3">
        <p class="text-xs font-semibold text-secondary">
          {{ t("users.sections.contacts") }}
        </p>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            v-model="state.email"
            type="email"
            name="email"
            :label="t('form.email')"
            :icon="IconMail"
            :placeholder="t('form.email')"
          />
          <Input
            v-model="state.phone"
            type="tel"
            name="phone"
            :label="t('form.phone')"
            :icon="IconPhone"
            :placeholder="t('form.phone')"
          />
        </div>
      </section>

      <!-- Profil -->
      <section class="space-y-3">
        <p class="text-xs font-semibold text-secondary">
          {{ t("users.sections.profile") }}
        </p>
        <Select
          v-model="state.role"
          name="role"
          :label="t('form_extra.role')"
          :options="roleItems"
          :placeholder="t('form_extra.role')"
        />
        <Input
          v-model="state.avatar"
          type="image"
          name="avatar"
          :label="t('form_extra.photo')"
        />
      </section>

      <!-- Sécurité -->
      <section class="space-y-3">
        <p class="text-xs font-semibold text-secondary">
          {{ t("users.sections.security") }}
        </p>
        <p v-if="isEdit" class="text-xs text-muted">
          {{ t("users.passwordOptional") }}
        </p>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            v-model="state.password"
            type="password"
            name="password"
            :label="t('form.password')"
            :placeholder="t('form.password')"
          />
          <Input
            v-model="state.confirmPassword"
            type="password"
            name="confirmPassword"
            :label="t('form.confirmPassword')"
            :placeholder="t('form.confirmPassword')"
          />
        </div>
      </section>
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import type { FormSubmitEvent } from "@nuxt/ui";
import { IconMail, IconPhone } from "@tabler/icons-vue";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import Select from "@/components/select/Select.vue";
import { useUserStore } from "@/store/userStore.ts";
import { createUserSchema, updateUserSchema, type UserRole } from "@/handler/usersHandler";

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

const isEdit = computed(() => !!props.user?.id);
const schema = computed(() => (isEdit.value ? updateUserSchema : createUserSchema));
const showPassword = ref(false);

// v-model du Modal : la fermeture (croix, Échap, clic extérieur) remonte au parent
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

const emptyState = () => ({
  username: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  role: undefined as UserRole | undefined,
  avatar: undefined as File | string | undefined,
  password: "",
  confirmPassword: "",
});

const state = reactive(emptyState());

// Remplit (modification) ou vide (création) le formulaire à chaque ouverture
watch(
  () => [props.isOpen, props.user],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      username: props.user?.username ?? "",
      first_name: props.user?.first_name ?? "",
      last_name: props.user?.last_name ?? "",
      email: props.user?.email ?? "",
      phone: props.user?.phone ?? "",
      role: props.user?.role,
      avatar: props.user?.avatar ?? props.user?.profileUrl ?? undefined,
    });
    showPassword.value = false;
  },
  { immediate: true },
);

const close = () => emit("close");

async function onSubmit(event: FormSubmitEvent<any>) {
  const payload = {
    ...event.data,
    avatar: state.avatar,
  };

  // En modification, un mot de passe vide signifie « ne pas le changer »
  if (isEdit.value && !payload.password) {
    delete payload.password;
    delete payload.confirmPassword;
  }

  try {
    await store.createUser(payload, props.user?.id);
  } catch {
    toast.add({
      title: t("common.operationFailed"),
      color: "error",
      icon: "i-tabler-alert-circle",
    });
    return;
  }

  toast.add({
    title: t("common.operationSuccess"),
    description: t(isEdit.value ? "users.updated" : "users.created", {
      name: payload.username,
    }),
    color: "success",
    icon: "i-tabler-circle-check",
  });

  await store.fetchUsers();
  close();
}
</script>