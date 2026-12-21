<template>
  <div
    v-if="currentAlert"
    class="w-full"
    @mouseenter="pauseRotation"
    @mouseleave="resumeRotation"
  >
    <Transition
      name="alert"
      mode="out-in"
    >
      <AlertMessage
        :key="currentIndex"
        :type="currentAlert.type"
        :title="currentAlert.title"
        :message="currentAlert.message"
        :closable="false"
      />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import AlertMessage from "./AlertMessage.vue";

type AlertType = "success" | "danger" | "warning" | "info";

interface Alert {
  type: AlertType;
  title?: string;
  message: string;
}

const props = defineProps<{
  messages: Alert[];
}>();

const currentIndex = ref(0);
const currentAlert = computed(() => props.messages[currentIndex.value]);

let timeout: ReturnType<typeof setTimeout> | null = null;

const clearRotation = () => {
  if (timeout) {
    clearTimeout(timeout);
    timeout = null;
  }
};

const nextAlert = () => {
  if (!props.messages.length) return;
  currentIndex.value = (currentIndex.value + 1) % props.messages.length;
  startRotation();
};

const startRotation = () => {
  clearRotation();
  if (props.messages.length <= 1) return;

  timeout = setTimeout(() => {
    nextAlert();
  }, 10000);
};

const pauseRotation = () => {
  clearRotation();
};

const resumeRotation = () => {
  startRotation();
};

watch(
  () => props.messages.length,
  (length) => {
    if (length === 0) {
      currentIndex.value = 0;
      clearRotation();
      return;
    }
    if (currentIndex.value >= length) {
      currentIndex.value = 0;
    }
    startRotation();
  },
);

onMounted(() => {
  startRotation();
});

onUnmounted(() => {
  clearRotation();
});
</script>

<style scoped>
.alert-enter-active,
.alert-leave-active {
  transition: all 0.4s ease;
}

.alert-enter-from {
  opacity: 0;
  transform: translateX(-10px);
}

.alert-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>