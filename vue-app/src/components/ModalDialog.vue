<script setup lang="ts">
import { onMounted, ref, useId } from 'vue'

// Shared modal used for the cart, the product form and the delete confirmation.
// Styling lives in ShopFront.css so all three themes apply automatically.
defineProps<{ title: string; kicker?: string }>()
const emit = defineEmits<{ close: [] }>()

const panel = ref<HTMLElement | null>(null)
const titleId = useId()

onMounted(() => {
  const target = panel.value?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.value
  target?.focus()
})
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')" @keydown.esc="emit('close')">
    <section
      ref="panel"
      class="modal-panel"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      tabindex="-1"
    >
      <div class="modal-heading">
        <div>
          <p v-if="kicker" class="modal-kicker">{{ kicker }}</p>
          <h2 :id="titleId">{{ title }}</h2>
        </div>
        <button class="modal-close" type="button" aria-label="Dialog schließen" @click="emit('close')">
          &times;
        </button>
      </div>
      <slot />
    </section>
  </div>
</template>
