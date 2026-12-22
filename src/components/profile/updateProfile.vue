<template>
  <Modal
    :model-value="props.isOpen"
    title="Update Your Profile"
    hide-footer
    @close="() => { emit('close'); resetForm(); }"
  >
    <div class="w-full">
          <div class="flex flex-col items-center justify-center w-full">
            <!-- <div class="mt-4 text-sm text-slate-600 w-full dark:text-gray-300">
        <p>Veuillez vous connecter pour continuer.</p>
        <p class="text-sm">Saisissez vos identifiants</p>
      </div> -->

            <form @submit.prevent="onSubmit()" class="mt-4 w-full">
              <section>
                <p class="text-xs text-(--secondary) font-semibold">
                  Personnal
                </p>
                <div
                  class="flex flex-col md:flex-row justify-center items-center gap-0 md:gap-2"
                >
                  <Input
                    :placeholder="t('form.username')"
                    type="text"
                    name="first_name"
                    :label="t('form.first_name')"
                    v-model="first_name"
                    :error="errors.first_name"
                  />
                  <Input
                    :placeholder="t('form.username')"
                    type="text"
                    name="last_name"
                    :label="t('form.last_name')"
                    v-model="last_name"
                    :error="errors.last_name"
                  />
                </div>
                <div>
                  <Input
                    :placeholder="t('form.username')"
                    type="text"
                    name="username"
                    :label="t('form.username')"
                    v-model="username"
                    :error="errors.username"
                  />
                </div>
              </section>
              <section>
                <p class="text-xs text-(--secondary) font-semibold mt-5">
                  Contacts
                </p>
                <div
                  class="flex flex-col md:flex-row justify-center items-center gap-0 md:gap-2"
                >
                  <Input
                    :placeholder="t('form.email')"
                    type="email"
                    name="email"
                    :label="t('form.email')"
                    v-model="email"
                    :error="errors.email"
                  />
                  <Input
                    :placeholder="t('form.phone')"
                    type="text"
                    name="phone"
                    :label="t('form.phone')"
                    v-model="phone"
                    :error="errors.phone"
                  />
                </div>
              </section>
              <!-- <section>
                <p class="text-xs text-(--secondary) font-semibold mt-5">Profil</p>
                <div
                  class="flex flex-col md:flex-row justify-center items-center gap-0 md:gap-2"
                >
                  <Input
                v-model="image"
                type="image"
                name="image"
                label="Photo de profil"
                :error="errors.image"
              />
                </div>
              </section> -->
              <div
                class="flex flex-col md:flex-row justify-between items-center gap-3 w-full mt-8"
              >
                <div class="flex justify-end items-center gap-3 w-full">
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
              </div>
            </form>
            <div class="w-full flex justify-center mt-2 items-center">
              <Button
                name="update"
                variant="ghost"
                type="button"
                :label="t('form.updatePassword')"
                w="full"
                :click="
                  () => {
                    isPass = true;
                  }
                "
              />
            </div>
          </div>
        </div>
  </Modal>
  <UpdatePwd :isOpen="isPass" @close="isPass = false" />
</template>
<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import Input from "@/components/input/Input.vue";
import Button from "@/components/button/Button.vue";
import Modal from "@/components/molecules/Modal.vue";
import { useProfileStore } from "@/store/profilStore";
import { updateProfileSchema } from "@/handler/profileHanler";
import { ref, watch } from "vue";
import { useI18n } from 'vue-i18n'
import UpdatePwd from "./UpdatePwd.vue";
import { storeToRefs } from "pinia";
import { apiClient } from "@/store/api.ts";
import { useToast } from "@nuxt/ui/composables";

const props = defineProps<{
  isOpen: boolean;
}>();

const store = useProfileStore();
const { connectedUser } = storeToRefs(store);

const emit = defineEmits<{
  (e: "close"): void;
}>();
const { defineField, errors, handleSubmit, resetForm } = useForm({
  validationSchema: toTypedSchema(updateProfileSchema),
});
watch(
  connectedUser,
  (user) => {
    if (!user) return;
    resetForm({
      values: {
        username: user.username,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone: user.phone,
      },
    });
  },
  { immediate: true },
);

const [username] = defineField("username");
const [first_name] = defineField("first_name");
const [last_name] = defineField("last_name");
const [email] = defineField("email");
const [phone] = defineField("phone");
// const [image] = defineField("image");

const toast = useToast();
const loading = ref(false);
const onSubmit = handleSubmit(async (values) => {
  loading.value = true;
  try {
    const response = await apiClient.patch(`/users/me/`, values);
    connectedUser.value = response.data;
    emit("close");
    toast.add({
      title: "Opération effectuée",
      description: "Votre profil a été mis à jour",
      color: "success",
      icon: "i-tabler-circle-check",
    });
  } catch (error) {
    toast.add({
      title: "Échec de l'opération",
      description: "Votre profil n'a pas été mis à jour",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    loading.value = false;
  }
});

const isPass = ref(false);
const { t } = useI18n();
</script>
