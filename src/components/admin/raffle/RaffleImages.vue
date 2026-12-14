<script setup lang="ts">
// Fotos del premio. Se suben al momento (no esperan a "Guardar"), por eso solo
// existen cuando el sorteo ya tiene id.
import { ref } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import { adminService } from '@/services/admin.service'
import { useToastStore } from '@/stores/toast'
import type { ApiError } from '@/types'

const props = defineProps<{ raffleId: string | null }>()
const imagenes = defineModel<string[]>({ required: true })

const toast = useToastStore()
const subiendo = ref(0)
const quitar = ref<string | null>(null)
const archivo = ref<HTMLInputElement | null>(null)

async function subir(e: Event) {
  const input = e.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  if (!props.raffleId) return
  for (const file of files) {
    if (file.size > 8 * 1024 * 1024) {
      toast.error(`${file.name} pesa más de 8 MB`)
      continue
    }
    subiendo.value++
    try {
      const url = await adminService.uploadImage(props.raffleId, file)
      imagenes.value = [...imagenes.value, url]
      toast.success('Imagen subida')
    } catch (err) {
      toast.error((err as ApiError).message || 'No se pudo subir la imagen')
    } finally {
      subiendo.value--
    }
  }
}

async function confirmarQuitar() {
  const url = quitar.value
  quitar.value = null
  if (!url || !props.raffleId) return
  try {
    imagenes.value = (await adminService.removeImage(props.raffleId, url)).prize.images
    toast.success('Imagen quitada')
  } catch (err) {
    toast.error((err as ApiError).message || 'No se pudo quitar la imagen')
  }
}
</script>

<template>
  <div class="imgs">
    <p v-if="!raffleId" class="imgs__aviso">
      <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
      Guarda el sorteo primero; luego podrás subir las fotos del premio.
    </p>
    <ul v-else class="imgs__lista">
      <li v-for="(url, i) in imagenes" :key="url" class="imgs__item">
        <img :src="url" :alt="`Foto ${i + 1} del premio`" loading="lazy" />
        <button type="button" class="imgs__quitar" :aria-label="`Quitar foto ${i + 1}`" @click="quitar = url">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </li>
      <li v-for="n in subiendo" :key="`s${n}`" class="imgs__item imgs__item--subiendo" aria-label="Subiendo imagen">
        <BaseSkeleton height="100%" radius="0" />
      </li>
      <li class="imgs__item">
        <button type="button" class="imgs__add" @click="archivo?.click()">
          <i class="fa-solid fa-camera" aria-hidden="true"></i>
          <span>Subir foto</span>
        </button>
        <input ref="archivo" type="file" accept="image/*" multiple class="visually-hidden" tabindex="-1" @change="subir" />
      </li>
    </ul>

    <BaseModal
      :open="!!quitar"
      danger
      title="¿Quitar esta foto?"
      message="Dejará de mostrarse en la página del sorteo."
      confirm-label="Quitar"
      @confirm="confirmarQuitar"
      @cancel="quitar = null"
    />
  </div>
</template>

<style scoped lang="scss">
.imgs {
  &__aviso {
    @include flex(row, flex-start, flex-start, 0.5rem);
    padding: 0.85rem 1rem;
    border-radius: $radius-sm;
    font-size: $text-sm;
    color: $info;
    background: $info-bg;

    i {
      margin-top: 0.2rem;
    }
  }

  &__lista {
    @include flex(row, stretch, flex-start, 0.75rem);
    flex-wrap: wrap;
    list-style: none;
    padding: 0;
  }

  &__item {
    position: relative;
    flex: 0 0 calc(50% - 0.375rem);
    aspect-ratio: 1;
    border-radius: $radius-sm;
    overflow: hidden;
    background: $sand;

    @include from('md') {
      flex-basis: 9.5rem;
    }

    img,
    :deep(.skeleton) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__quitar {
    @include flex(row, center, center);
    position: absolute;
    top: 0.25rem;
    right: 0.25rem;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: $radius-pill;
    color: $surface;
    background: rgba($forest-950, 0.65);
  }

  &__add {
    @include flex(column, center, center, 0.4rem);
    width: 100%;
    height: 100%;
    border: 2px dashed $line;
    border-radius: $radius-sm;
    font-size: $text-sm;
    font-weight: 600;
    color: $accent-deep;
    background: $surface;

    i {
      font-size: 1.3rem;
    }

    &:active {
      background: $accent-soft;
    }

    @media (hover: hover) {
      &:hover {
        border-color: $accent;
      }
    }
  }
}
</style>
