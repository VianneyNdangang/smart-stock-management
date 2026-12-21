<template>
  <UDropdownMenu :items="languageItems" :content="{ align: 'end' }">
    <UButton
      name="language"
      color="neutral"
      variant="outline"
      size="sm"
      icon="i-tabler-language"
      :label="localeCode"
      :aria-label="t('navbar.language')"
      :title="t('navbar.language')"
    />
  </UDropdownMenu>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { computed } from "vue";

const { locale, t } = useI18n();
const localeCode = computed(() => (locale.value === "fr-FR" ? "FR" : "EN"));
const languageItems = computed(() => [
  [
    {
      label: "Français",
      type: "checkbox" as const,
      checked: locale.value === "fr-FR",
      onUpdateChecked: () => {
        locale.value = "fr-FR";
      },
    },
    {
      label: "English",
      type: "checkbox" as const,
      checked: locale.value === "en-GB",
      onUpdateChecked: () => {
        locale.value = "en-GB";
      },
    },
  ],
]);
</script>
