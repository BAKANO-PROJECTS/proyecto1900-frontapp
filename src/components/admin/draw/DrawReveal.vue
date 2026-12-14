<script setup lang="ts">
// Revelación tipo bingo: una bola por dígito que cae, gira y muestra su número.
// Se monta cuando llega el resultado, así useGsap anima justo en ese momento.
import { ref } from 'vue'
import { gsap, useGsap } from '@/composables/useGsap'
import { whatsapp } from '@/components/admin/etiquetas'
import type { DrawResult } from '@/services/admin.service'

const props = defineProps<{ result: DrawResult }>()
defineEmits<{ otro: [] }>()

const raiz = ref<HTMLElement | null>(null)
const digitos = props.result.winner.ticket.split('')

useGsap(raiz, () => {
  const tl = gsap.timeline()
  tl.from('.bola', { y: -160, autoAlpha: 0, rotate: -200, duration: 0.7, ease: 'bounce.out', stagger: 0.55 })
  tl.from('.bola__num', { scale: 0, autoAlpha: 0, duration: 0.35, ease: 'back.out(3)', stagger: 0.55 }, 0.45)
  tl.from('.reveal__datos', { y: 24, autoAlpha: 0, duration: 0.6, ease: 'power3.out' }, '+=0.2')
})
</script>

<template>
  <div ref="raiz" class="reveal" aria-live="polite">
    <p class="reveal__premio">{{ result.winner.prize }}</p>
    <div class="reveal__bolas" :aria-label="`Número ganador ${result.winner.ticket}`" role="img">
      <span v-for="(d, i) in digitos" :key="i" class="bola" aria-hidden="true">
        <span class="bola__num">{{ d }}</span>
      </span>
    </div>

    <div class="reveal__datos">
      <p class="reveal__nombre">{{ result.buyer.name }}</p>
      <dl class="reveal__dl">
        <div><dt>Celular</dt><dd>{{ result.buyer.phone }}</dd></div>
        <div><dt>Correo</dt><dd><a :href="`mailto:${result.buyer.email}`">{{ result.buyer.email }}</a></dd></div>
        <div><dt>Ciudad</dt><dd>{{ result.buyer.city }}</dd></div>
      </dl>
      <div class="reveal__acciones">
        <a :href="whatsapp(result.buyer.phone)" target="_blank" rel="noopener" class="btn reveal__wa">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Escribir al ganador
        </a>
        <button type="button" class="btn reveal__otro" @click="$emit('otro')">
          <i class="fa-solid fa-dice" aria-hidden="true"></i> Sortear otro premio
        </button>
      </div>
      <p class="reveal__nota">
        <i class="fa-solid fa-tower-broadcast" aria-hidden="true"></i>
        El número ya aparece en vivo en la web pública.
      </p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.reveal {
  @include flex(column, center, flex-start, 1.25rem);
  padding: 2rem 1.25rem;
  border-radius: $radius-md;
  text-align: center;
  color: $on-dark;
  background: radial-gradient(120% 90% at 50% 0%, $forest-700, $forest-950);
  overflow: hidden;

  &__premio {
    @include eyebrow;
    color: $gold;
  }

  &__bolas {
    @include flex(row, center, center, 0.5rem);
    flex-wrap: wrap;
    min-height: 5rem;

    @include from('md') {
      gap: 0.9rem;
    }
  }

  &__datos {
    @include flex(column, center, flex-start, 0.9rem);
    width: 100%;
    max-width: 26rem;
  }

  &__nombre {
    @include display($display-sm, 600);
  }

  &__dl {
    width: 100%;
    margin: 0;

    div {
      @include flex(row, baseline, space-between, 1rem);
      padding: 0.45rem 0;
      border-bottom: 1px solid rgba($on-dark, 0.12);
    }

    dt {
      font-size: $text-sm;
      color: $on-dark-soft;
    }

    dd {
      margin: 0;
      min-width: 0;
      overflow-wrap: anywhere;
      font-variant-numeric: tabular-nums;
    }

    a {
      color: $on-dark;
      text-decoration: underline;
    }
  }

  &__acciones {
    @include flex(row, center, center, 0.6rem);
    flex-wrap: wrap;
    width: 100%;

    .btn {
      flex: 1 1 12rem;
      min-height: 2.9rem;
    }
  }

  &__wa {
    color: $forest-950;
    background: #25d366;
  }

  &__otro {
    border: 1px solid rgba($on-dark, 0.4);
    color: $on-dark;
  }

  &__nota {
    @include flex(row, center, center, 0.5rem);
    font-size: $text-sm;
    color: $on-dark-soft;
  }
}

.bola {
  @include flex(row, center, center);
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 28%, #fff7dc, $gold 55%, darken($gold, 22%));
  box-shadow:
    inset -6px -8px 14px rgba(0, 0, 0, 0.22),
    0 12px 24px rgba(0, 0, 0, 0.35);

  @include from('md') {
    width: 5.5rem;
    height: 5.5rem;
  }

  &__num {
    @include flex(row, center, center);
    width: 62%;
    height: 62%;
    border-radius: 50%;
    font-family: $font-display;
    font-size: 1.7rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: $forest-950;
    background: #fff;

    @include from('md') {
      font-size: 2.3rem;
    }
  }
}
</style>
