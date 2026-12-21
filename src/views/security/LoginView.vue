<template>
  <div class="grid h-svh max-h-svh w-full grid-cols-1 overflow-hidden bg-(--surface) lg:grid-cols-12">
    <!-- Panneau gauche : identité & aperçu -->
    <section
      class="relative hidden h-full flex-col justify-between overflow-hidden bg-slate-950 p-6 text-white lg:col-span-6 lg:flex xl:col-span-7 xl:p-8"
    >
      <div
        class="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-(--secondary)/20 blur-3xl"
      />
      <div
        class="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-(--primary)/20 blur-3xl"
      />

      <div
        class="pointer-events-none absolute inset-0 flex items-center justify-center p-8 opacity-20"
      >
        <LoginAnimation class="h-full w-full" />
      </div>

      <!-- Logo & badge -->
      <div class="relative z-10 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <img
            src="/images/glotelho-e-commerce-logo-white-220x60.png"
            alt="Glotelho"
            class="h-10 w-auto object-contain"
          />
          <div>
            <p class="text-lg font-bold leading-tight tracking-tight">Glotelho</p>
            <p class="text-[10px] font-semibold uppercase tracking-widest text-(--secondary)">
              Smart Stock Management
            </p>
          </div>
        </div>
        <Badge type="primary" message="v1.0" />
      </div>

      <!-- Contenu central -->
      <div class="relative z-10 my-auto flex flex-col items-center py-2 text-center">
        <h1 class="max-w-md text-2xl font-bold tracking-tight text-white xl:text-3xl">
          Pilotez vos stocks, entrepôts et ventes en toute simplicité
        </h1>
        <p class="mt-3 max-w-md text-sm text-slate-300">
          Centralisez vos mouvements d'inventaire, suivez vos fournisseurs et anticipez les ruptures.
        </p>
      </div>

      <!-- Points clés -->
      <div class="relative z-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-4 text-xs text-slate-300">
        <div class="flex items-center gap-2">
          <IconBuildingWarehouse class="size-4 shrink-0 text-(--secondary)" />
          <span>Multi-entrepôts</span>
        </div>
        <div class="flex items-center gap-2">
          <IconChartBar class="size-4 shrink-0 text-(--secondary)" />
          <span>Analyses & alertes</span>
        </div>
        <div class="flex items-center gap-2">
          <IconShieldCheck class="size-4 shrink-0 text-(--secondary)" />
          <span>Contrôle d'accès</span>
        </div>
      </div>
    </section>

    <!-- Panneau droit : formulaire de connexion -->
    <section
      class="flex h-full flex-col items-center justify-center overflow-y-auto px-6 py-8 sm:px-10 lg:col-span-6 xl:col-span-5"
    >
      <div class="w-full max-w-md space-y-6">
        <!-- En-tête mobile -->
        <div class="flex flex-col items-center gap-2 text-center lg:items-start lg:text-left">
          <img
            src="/images/images.jpg"
            alt="Logo"
            class="h-14 w-auto rounded-lg object-contain lg:hidden"
          />
          <p class="text-xs font-semibold uppercase tracking-widest text-(--secondary)">
            Smart Stock Management
          </p>
          <h2 class="text-2xl font-bold tracking-tight text-(--text-primary) sm:text-3xl">
            {{ t("auth.welcome") }}
          </h2>
          <p class="text-sm text-(--text-muted)">
            {{ t("auth.signin") }}
          </p>
        </div>

        <Separator />

        <form class="space-y-5" @submit.prevent="onSubmit">
          <Input
            v-model="email"
            type="text"
            name="email"
            :label="t('form.email')"
            :placeholder="t('form.email')"
            :icon="IconMail"
            :error="errors.email"
          />

          <Input
            v-model="password"
            type="password"
            name="password"
            :label="t('form.password')"
            :placeholder="t('form.password')"
            :icon="IconLock"
            :error="errors.password"
          />

          <div class="pt-1">
            <Button
              name="login"
              variant="primary"
              color="secondary"
              type="submit"
              :label="t('auth.login')"
              w="full"
              :icon="IconLogin2"
              :loading="loading"
            />
          </div>
        </form>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { toTypedSchema } from "@vee-validate/zod";
import { useForm } from "vee-validate";
import {
  IconBuildingWarehouse,
  IconChartBar,
  IconLock,
  IconLogin2,
  IconMail,
  IconShieldCheck,
} from "@tabler/icons-vue";
import Badge from "@/components/badge/Badge.vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Separator from "@/components/separator/Separator.vue";
import { loginSchema } from "@/handler/securityHandler";
import { useProfileStore } from "@/store/profilStore";
import LoginAnimation from "./LoginAnimation.vue";

const { t } = useI18n();
const log = useProfileStore();
const loading = ref(false);

const { defineField, errors, handleSubmit } = useForm({
  validationSchema: toTypedSchema(loginSchema),
});

const [email] = defineField("email");
const [password] = defineField("password");

const onSubmit = handleSubmit(async (values) => {
  loading.value = true;
  try {
    await log.loginUser(values);
  } catch {
  } finally {
    loading.value = false;
  }
});
</script>
