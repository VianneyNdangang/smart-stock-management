<template>
  <Modal
    :model-value="props.isOpen"
    title="Update Your Password"
    hide-footer
    @close="() => { emit('close'); resetForm(); }"
  >
    <div class="w-full">
          <div class="flex flex-col items-center justify-center w-full">
            <form @submit.prevent="onSubmit()" class="mt-4 w-full">
              <section>
                <p class="text-xs text-(--secondary) font-semibold mt-5">
                  Security
                </p>
                <div
                  class="flex flex-col justify-center items-center gap-1 md:gap-3 mb-2"
                >
                  <Input
                    :placeholder="t('form.password')"
                    type="password"
                    name="password"
                    :label="t('form.oldPassword')"
                    v-model="password"
                    :error="errors.password"
                    :icon="IconSearch"
                  />
                  <Input
                    :placeholder="t('form.newPassword')"
                    type="password"
                    name="newPassword"
                    :label="t('form.newPassword')"
                    v-model="newPassword"
                    :error="errors.newPassword"
                    :icon="IconSearch"
                  />
                  <Input
                    :placeholder="t('form.confirmPassword')"
                    type="password"
                    name="confirmPassword"
                    :label="t('form.confirmPassword')"
                    v-model="confirmPassword"
                    :error="errors.confirmPassword"
                    :icon="IconSearch"
                  />
                </div>
              </section>
              <div class="flex justify-end items-center gap-3 w-full mt-8">
                <Button
                 name="cancel"
                  variant="secondary"
                  type="button"
                  :label="t('form.cancel')"
                  :click="
                    () => {
                      emit('close');
                      resetForm();
                    }
                  "
                />
                <Button
                 name="update"
                  variant="primary"
                  type="submit"
                  :label="t('form.update')"
                  :loading="loading"
                />
              </div>
            </form>
          </div>
        </div>
  </Modal>
</template>
<script setup lang="ts">
import { useForm } from "vee-validate";
import { IconSearch } from "@tabler/icons-vue";
import { toTypedSchema } from "@vee-validate/zod";
import Input from "@/components/input/Input.vue";
import Button from "@/components/button/Button.vue";
import Modal from "@/components/molecules/Modal.vue";
import { updatePasswordSchema } from "@/handler/profileHanler";
import { ref } from "vue";
import { apiClient } from "@/store/api";
import { useToast } from "@nuxt/ui/composables";
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  isOpen: boolean;
}>();

const loading = ref(false);
const emit = defineEmits<{
  (e: "close"): void;
}>();
const { defineField, errors, handleSubmit, resetForm } = useForm({
  validationSchema: toTypedSchema(updatePasswordSchema),
});
const toast = useToast();

const [confirmPassword] = defineField("confirmPassword");
const [password] = defineField("password");
const [newPassword] = defineField("newPassword");
const message = ref<string>('')

const onSubmit = handleSubmit(async (values) => {
  loading.value = true;
  try {
    const response = await apiClient.patch(`/profile`, values);
    message.value = response.data?.message || "";
    toast.add({
      title: "Opération effectuée",
      description: message.value,
      color: "success",
      icon: "i-tabler-circle-check",
    });
    emit("close");
    resetForm();
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      "Une erreur est survenue";
    toast.add({
      title: "Échec de l'opération",
      description: errorMessage,
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    loading.value = false;
  }
});
const { t } = useI18n();
</script>
