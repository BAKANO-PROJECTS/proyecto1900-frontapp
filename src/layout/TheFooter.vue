<script setup lang="ts">
import { useRoute } from 'vue-router'
import { site, whatsappLink } from '@/config/site'

const route = useRoute()

const year = new Date().getFullYear()

// Copy local (no está en site.ts).
const COPY = {
  nav: 'Navegación',
  contact: 'Contacto',
  rules: 'Bases del sorteo',
  credit: 'Hecho por',
}
</script>

<template>
  <footer class="footer" :class="{ 'footer--home': route.name === 'Home' }">
    <div class="footer__inner">
      <div class="footer__brand">
        <RouterLink to="/" class="footer__logo">
          <img src="/logo-mark.svg" alt="" width="40" height="45" loading="lazy" />
          <span>{{ site.name }}</span>
        </RouterLink>
        <p class="footer__tagline">{{ site.tagline }}</p>
        <p class="footer__city">{{ site.city }}</p>
      </div>

      <nav class="footer__col" :aria-label="COPY.nav">
        <h2 class="footer__heading">{{ COPY.nav }}</h2>
        <RouterLink v-for="link in site.nav" :key="link.to" :to="link.to">{{
          link.label
        }}</RouterLink>
        <RouterLink to="/bases">{{ COPY.rules }}</RouterLink>
      </nav>

      <div class="footer__col">
        <h2 class="footer__heading">{{ COPY.contact }}</h2>
        <a v-if="site.whatsapp" :href="whatsappLink()" target="_blank" rel="noopener">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp
        </a>
        <a :href="`mailto:${site.email}`">
          <i class="fa-solid fa-envelope" aria-hidden="true"></i> {{ site.email }}
        </a>
      </div>
    </div>

    <div class="footer__legal">
      <p>
        {{ site.legal.note }} <RouterLink to="/bases">{{ COPY.rules }}</RouterLink>.
      </p>
      <p>Responsable: {{ site.legal.owner }}</p>
    </div>

    <div class="footer__bar">
      <span>© {{ year }} {{ site.name }}</span>
      <span>
        {{ COPY.credit }} <a href="https://bakano.ec" target="_blank" rel="noopener">Bakano</a>
      </span>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.footer {
  background: $forest-950;
  color: $on-dark-soft;
  margin-top: auto;
  padding-bottom: env(safe-area-inset-bottom, 0px);

  // En la portada móvil la barra fija de compra tapa el final: se le deja sitio.
  &--home {
    padding-bottom: calc(5rem + env(safe-area-inset-bottom, 0px));

    @include from('md') {
      padding-bottom: env(safe-area-inset-bottom, 0px);
    }
  }

  a:not(.footer__logo) {
    color: $on-dark-soft;
    transition: color 0.2s ease;

    @media (hover: hover) {
      &:hover {
        color: $accent-bright;
      }
    }
  }

  &__inner {
    @include container(1240px);
    @include flex-cards(220px, 2.5rem);
    padding-block: $space-xl 2rem;
  }

  &__brand {
    flex: 2 1 280px;
  }

  &__logo {
    @include flex(row, center, flex-start, 0.7rem);
    @include display($text-xl, 700);
    color: $on-dark;
    margin-bottom: 0.9rem;

    img {
      width: 2.5rem;
      height: auto;
    }
  }

  &__tagline {
    @include display($text-lg, 600);
    color: $on-dark;
  }

  &__city {
    font-size: $text-sm;
    margin-top: 0.3rem;
  }

  &__col {
    @include flex(column, flex-start, flex-start, 0.1rem);
    font-size: $text-sm;

    a {
      @include flex(row, center, flex-start, 0.5rem);
      min-height: 2.75rem;
    }
  }

  &__heading {
    @include eyebrow;
    color: $accent-bright;
    margin-bottom: 0.4rem;
  }

  &__legal {
    @include container(1240px);
    @include flex(column, flex-start, flex-start, 0.3rem);
    padding-block: 1.2rem;
    border-top: 1px solid rgba($on-dark, 0.1);
    font-size: $text-xs;

    a {
      text-decoration: underline;
    }
  }

  &__bar {
    @include container(1240px);
    @include flex(row, center, space-between, 1rem);
    flex-wrap: wrap;
    padding-block: 1.2rem;
    border-top: 1px solid rgba($on-dark, 0.1);
    font-size: $text-xs;
    color: rgba($on-dark, 0.55);

    a {
      color: $on-dark;
    }
  }
}
</style>
