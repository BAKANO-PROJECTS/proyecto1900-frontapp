<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { ApiError, OrderPublic } from '@/types'
import { orderService } from '@/services/order.service'
import { useToastStore } from '@/stores/toast'

const props = defineProps<{ code: string; accessKey: string }>()
const emit = defineEmits<{ uploaded: [order: OrderPublic] }>()

const MAX_BYTES = 8 * 1024 * 1024
const toast = useToastStore()
const file = ref<File | null>(null)
const preview = ref('')
const error = ref('')
const sending = ref(false)

function clearPreview() {
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = ''
}
onBeforeUnmount(clearPreview)

function pick(event: Event) {
  const input = event.target as HTMLInputElement
  const chosen = input.files?.[0]
  input.value = ''
  if (!chosen) return
  error.value = ''
  if (!chosen.type.startsWith('image/') && chosen.type !== 'application/pdf') {
    error.value = 'Sube una foto (JPG, PNG) o un PDF'
    return
  }
  if (chosen.size > MAX_BYTES) {
    error.value = 'El archivo pesa más de 8 MB. Toma una captura o una foto más liviana'
    return
  }
  clearPreview()
  file.value = chosen
  if (chosen.type.startsWith('image/')) preview.value = URL.createObjectURL(chosen)
}

async function send() {
  if (!file.value) {
    error.value = 'Primero elige el comprobante'
    return
  }
  sending.value = true
  try {
    const order = await orderService.uploadReceipt(props.code, props.accessKey, file.value)
    toast.success('Recibimos tu comprobante')
    emit('uploaded', order)
  } catch (e) {
    toast.error((e as ApiError).message || 'No se pudo subir el comprobante, inténtalo otra vez')
  } finally {
    sending.value = false
  }
}

const sizeLabel = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`
</script>

<template>
  <div class="receipt">
    <label class="receipt__drop" :class="{ 'receipt__drop--error': error }" for="receipt-file">
      <img
        v-if="preview"
        :src="preview"
        alt="Vista previa del comprobante"
        class="receipt__preview"
      />
      <span v-else class="receipt__icon">
        <i
          :class="file ? 'fa-solid fa-file-pdf' : 'fa-solid fa-cloud-arrow-up'"
          aria-hidden="true"
        ></i>
      </span>
      <span v-if="file" class="receipt__name">{{ file.name }} · {{ sizeLabel(file.size) }}</span>
      <span class="receipt__cta">{{
        file ? 'Cambiar archivo' : 'Elegir foto o PDF del comprobante'
      }}</span>
      <span class="receipt__hint">Imagen o PDF, máximo 8 MB</span>
    </label>
    <input
      id="receipt-file"
      class="visually-hidden"
      type="file"
      accept="image/*,application/pdf"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? 'receipt-error' : undefined"
      @change="pick"
    />
    <p v-if="error" id="receipt-error" class="field__error">
      <i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
      {{ error }}
    </p>
    <button
      type="button"
      class="btn btn--primary receipt__send"
      :disabled="sending"
      :aria-busy="sending"
      @click="send"
    >
      <i
        :class="sending ? 'fa-solid fa-circle-notch fa-spin' : 'fa-solid fa-paper-plane'"
        aria-hidden="true"
      ></i>
      {{ sending ? 'Subiendo…' : 'Enviar comprobante' }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.receipt {
  @include flex(column, stretch, flex-start, 0.8rem);

  &__drop {
    @include flex(column, center, center, 0.4rem);
    min-height: 11rem;
    margin: 0;
    padding: 1.4rem 1rem;
    border: 2px dashed rgba($accent, 0.4);
    border-radius: $radius-md;
    background: $accent-soft;
    text-align: center;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      border-color 0.15s ease,
      transform 0.12s ease;

    &:active {
      transform: scale(0.99);
    }

    &--error {
      border-color: $danger;
      background: $danger-bg;
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        border-color: $accent;
      }
    }
  }

  // El input está oculto: el foco de teclado se muestra en la zona visible.
  &:has(input:focus-visible) &__drop {
    outline: 2px solid $accent;
    outline-offset: 3px;
  }

  &__icon {
    font-size: 2rem;
    color: $accent-deep;
  }

  &__preview {
    max-height: 12rem;
    max-width: 100%;
    border-radius: $radius-sm;
    object-fit: contain;
  }

  &__name {
    font-size: $text-sm;
    color: $ink;
    overflow-wrap: anywhere;
  }

  &__cta {
    font-weight: 600;
    color: $accent-deep;
  }

  &__hint {
    font-size: $text-xs;
    color: $ink-muted;
  }

  &__send {
    min-height: 3.25rem;
    font-size: 0.95rem;
  }
}
</style>
