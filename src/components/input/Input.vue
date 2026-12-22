<template>
  <UFormField :label="props.label" :name="props.name" :error="props.error" class="w-full">
    <UInput
      v-if="props.type !== 'image'"
      v-model="inputModel"
      :id="props.name"
      :name="props.name"
      :type="props.type === 'password' && showPassword ? 'text' : props.type"
      :placeholder="props.placeholder"
      :accept="props.accept"
      :color="props.error ? 'error' : 'primary'"
      :highlight="!!props.error"
      class="w-full"
      :ui="{ trailing: 'pe-1' }"
    >
      <template v-if="props.icon" #leading>
        <component :is="props.icon" class="size-4 text-muted" />
      </template>
      <template v-if="props.type === 'password'" #trailing>
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="xs"
          :icon="showPassword ? 'i-tabler-eye-off' : 'i-tabler-eye'"
          :aria-label="showPassword ? 'Hide password' : 'Show password'"
          @click="showPassword = !showPassword"
        />
      </template>
    </UInput>

    <div v-else class="space-y-2">
      <img v-if="displayedPreview" :src="displayedPreview" alt="Image preview" class="h-36 w-full rounded-md object-cover" />
      <UInput
        :id="props.name"
        :name="props.name"
        type="file"
        :accept="props.accept || 'image/*'"
        :color="props.error ? 'error' : 'primary'"
        :highlight="!!props.error"
        class="w-full"
        @change="handleFile"
      />
    </div>
  </UFormField>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';

const showPassword = ref(false);
const preview = ref('');
const model = defineModel<string | number | File>();

const props = defineProps<{
  label?: string;
  type: 'text' | 'email' | 'password' | 'number' | 'image' | 'date' | 'tel';
  name: string;
  placeholder?: string;
  error?: string;
  accept?: string;
  icon?: any;
}>();

const inputModel = computed({
  get: () => typeof model.value === 'string' || typeof model.value === 'number' ? model.value : undefined,
  set: (value: string | number | undefined) => {
    model.value = value;
  },
});

const displayedPreview = computed(() =>
  preview.value || (typeof model.value === 'string' ? model.value : ''),
);

const handleFile = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  model.value = file;
  if (preview.value) URL.revokeObjectURL(preview.value);
  preview.value = URL.createObjectURL(file);
};

onBeforeUnmount(() => {
  if (preview.value) URL.revokeObjectURL(preview.value);
});
</script>