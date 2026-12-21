<template>
  <UUser
    :name="showName ? name : undefined"
    :description="showName ? email : undefined"
    :size="size"
  >
  <template #avatar>
    <UAvatar
      v-bind="avatar"
      :size="size"
      :alt="name"
    />
    </template>
    <template #name v-if="showName">
      <p class="text-(--text-primary) text-md font-bold">
        {{ name || "-" }}
      </p>
    </template>
  </UUser>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { AvatarProps, UserProps } from "@nuxt/ui";

const props = withDefaults(
  defineProps<{
    src?: string | null;
    name?: string;
    email?: string;
    size?: UserProps["size"];
    showName?: boolean;
  }>(),
  {
    src: null,
    name: undefined,
    email: undefined,
    size: "xl",
    showName: false,
  },
);

const getInitials = (name?: string) => {
  if (!name) return "?";

  return name
    .split(/[.\s]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
};

const avatar = computed<AvatarProps>(() => ({
  src: props.src || undefined,
  alt: props.name ?? "Profil",
  loading: "lazy",
  text: getInitials(props.name),
  // ui: {
  //   root: "shrink-0 bg-primary/10",
  //   fallback: "font-semibold text-primary",
  // },
}));
</script>