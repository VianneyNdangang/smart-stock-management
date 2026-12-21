<template>
  <Modal
    v-model="open"
    :title="isEdit ? 'Modifier la campagne' : t('campaigns.new')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-speakerphone'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="campaign-form"
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <UForm
      id="campaign-form"
      :schema="createCampaignsSchema"
      :state="state"
      class="space-y-5"
      @submit="onSubmit"
    >
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          v-model="state.campaignName"
          type="text"
          name="campaignName"
          :label="t('campaigns.columns.campaignName')"
          :placeholder="t('campaigns.columns.campaignName')"
        />

        <Combobox
          endpoint="type"
          optionLabel="typeName"
          optionValue="id"
          v-model="state.typeId"
          name="typeId"
          :label="t('campaigns.columns.type')"
          placeholder="Sélectionnez un type"
        />
      </div>

      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <p class="text-sm font-medium text-(--text-primary)">
            Produits ({{ state.products.length }})
          </p>
          <Button
            type="button"
            name="add-campaign-product"
            variant="ghost"
            color="secondary"
            size="sm"
            icon="i-tabler-plus"
            label="Ajouter un produit"
            @click="addProduct"
          />
        </div>

        <div class="max-h-64 divide-y divide-(--border) overflow-y-auto pr-1">
          <div
            v-for="(item, index) in state.products"
            :key="index"
            class="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start"
          >
            <div class="flex-1">
              <Combobox
                endpoint="products"
                optionLabel="name"
                optionValue="id"
                v-model="item.productId"
                :name="`products.${index}.productId`"
                label="Produit"
                placeholder="Sélectionnez un produit"
              />
            </div>

            <div class="w-full sm:w-32">
              <Input
                v-model="item.units"
                type="number"
                :name="`products.${index}.units`"
                label="Quantité"
              />
            </div>

            <Button
              v-if="state.products.length > 1"
              type="button"
              :name="`remove-campaign-product-${index}`"
              variant="ghost"
              color="error"
              size="sm"
              icon="i-tabler-trash"
              aria-label="Retirer le produit"
              class="sm:mt-6"
              @click="removeProduct(index)"
            />
          </div>
        </div>
      </div>
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import type { FormSubmitEvent } from "@nuxt/ui";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import Combobox from "@/components/combobox/Combobox.vue";
import { createCampaignsSchema } from "@/handler/campaignHandler";
import { useCampaignsStore } from "@/store/campaignsStore";

const props = defineProps<{
  campaign?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const store = useCampaignsStore();
const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);

const isEdit = computed(() => !!props.campaign?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const emptyState = () => ({
  campaignName: "",
  typeId: "",
  products: [{ productId: "", units: 1 }],
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.campaign],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      campaignName: props.campaign?.campaignName ?? "",
      typeId: props.campaign?.typeId ?? props.campaign?.type?.id ?? "",
      products: props.campaign?.products?.length
        ? props.campaign.products.map((p: any) => ({
            productId: p.productId ?? p.id ?? "",
            units: Number(p.units ?? 1),
          }))
        : [{ productId: "", units: 1 }],
    });
  },
  { immediate: true },
);

const addProduct = () => {
  state.products.push({ productId: "", units: 1 });
};

const removeProduct = (index: number) => {
  if (state.products.length <= 1) return;
  state.products.splice(index, 1);
};

async function onSubmit(event: FormSubmitEvent<any>) {
  submitting.value = true;
  try {
    await store.createCampaigns(event.data, props.campaign?.id);
    toast.add({
      title: isEdit.value
        ? `La campagne ${event.data.campaignName} a été modifiée`
        : `La campagne ${event.data.campaignName} a été créée`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
    await store.fetchCampaigns(1);
    emit("close");
  } catch {
    toast.add({
      title: "Échec de l'opération",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    submitting.value = false;
  }
}
</script>
