<template>
  <div class="flex min-h-svh w-full items-center justify-center bg-(--background) px-6 py-12">
    <div class="flex max-w-md flex-col items-center text-center">
      <div class="mb-4 flex size-16 items-center justify-center rounded-2xl bg-(--danger)/10 text-(--danger)">
        <IconShieldOff class="size-8" />
      </div>

      <Badge type="danger" message="403" />

      <h1 class="mt-4 text-3xl font-bold tracking-tight text-(--text-primary) sm:text-4xl">
        {{ t("security.forbiddenTitle") }}
      </h1>

      <p class="mt-2 text-sm text-(--text-muted) sm:text-base">
        {{ t("security.forbiddenMessage") }}
      </p>

      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          name="forbidden-back"
          variant="secondary"
          color="neutral"
          :icon="IconArrowLeft"
          :label="t('security.back')"
          @click="router.back()"
        />
        <Button
          type="button"
          name="forbidden-home"
          variant="primary"
          color="secondary"
          :icon="IconHome"
          :label="t('security.home')"
          @click="goHome"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { IconArrowLeft, IconHome, IconShieldOff } from "@tabler/icons-vue";
import Badge from "@/components/badge/Badge.vue";
import Button from "@/components/button/Button.vue";
import { getDefaultRouteForRole } from "@/handler/securityHandler";
import { useProfileStore } from "@/store/profilStore";

const { t } = useI18n();
const router = useRouter();
const profileStore = useProfileStore();

const goHome = () => {
  void router.push({
    name: getDefaultRouteForRole(profileStore.connectedUser?.role),
  });
};
</script>
