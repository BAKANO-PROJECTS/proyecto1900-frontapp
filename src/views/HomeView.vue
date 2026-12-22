<script setup lang="ts">
import { computed, nextTick, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { site } from '@/config/site'
import { prizeShowcase } from '@/config/prizes'
import { useRaffleStore } from '@/stores/raffle'
import { ScrollTrigger } from '@/composables/useGsap'
import PurchaseSection from '@/components/purchase/PurchaseSection.vue'
import TicketLookupSection from '@/components/lookup/TicketLookupSection.vue'
import HomeHero from '@/components/home/HomeHero.vue'
import HeroSkeleton from '@/components/home/HeroSkeleton.vue'
import HomeStatus from '@/components/home/HomeStatus.vue'
import TrustBar from '@/components/home/TrustBar.vue'
import PrizeSection from '@/components/home/PrizeSection.vue'
import PrizesShowcase from '@/components/prizes/PrizesShowcase.vue'
import StepsSection from '@/components/home/StepsSection.vue'
import LiveDrawSection from '@/components/home/LiveDrawSection.vue'
import FaqSection from '@/components/home/FaqSection.vue'
import SoldSection from '@/components/home/SoldSection.vue'
import PromoPopup from '@/components/home/PromoPopup.vue'
import FloatingActions from '@/components/home/FloatingActions.vue'

const store = useRaffleStore()
const { raffle, loading, error, notFound } = storeToRefs(store)
const showcase = computed(() => (raffle.value ? prizeShowcase(raffle.value.slug) : null))

onMounted(() => store.fetchCurrent(!!raffle.value))

// Título y descripción desde el sorteo (el JSON-LD y el index.html van aparte).
function setMeta(description: string) {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'description'
    document.head.appendChild(meta)
  }
  meta.content = description
}

watch(
  () => raffle.value?.id,
  async () => {
    const r = raffle.value
    if (!r) return
    document.title = `${r.title} — ${site.name}`
    const hero = showcase.value?.hero
    setMeta(
      hero ? `${hero.name}. ${hero.lead}` : `${r.prize.name}. ${r.subtitle || site.description}`,
    )
    // Las secciones llegan después del primer pintado: ScrollTrigger recalcula posiciones.
    await nextTick()
    ScrollTrigger.refresh()
  },
  { immediate: true },
)
</script>

<template>
  <div class="home">
    <HeroSkeleton v-if="loading && !raffle" />
    <HomeStatus v-else-if="notFound" kind="empty" />
    <HomeStatus
      v-else-if="error && !raffle"
      kind="error"
      :message="error"
      @retry="store.fetchCurrent()"
    />

    <template v-else-if="raffle">
      <HomeHero :raffle="raffle" :showcase="showcase" />
      <TrustBar />
      <PrizesShowcase v-if="showcase" :showcase="showcase" />
      <SoldSection :sold="raffle.soldTickets" :total="raffle.totalTickets" />
      <PrizeSection v-if="!showcase" :raffle="raffle" />
      <StepsSection />
      <PurchaseSection :raffle="raffle" />
      <LiveDrawSection :raffle="raffle" />
      <TicketLookupSection />
      <FaqSection />
      <PromoPopup v-if="raffle.promo" :key="raffle.promo.endsAt" :promo="raffle.promo" />
      <FloatingActions :ticket-price="raffle.ticketPrice" />
    </template>

    <HeroSkeleton v-else />
  </div>
</template>

<style scoped lang="scss">
.home {
  @include flex(column, stretch, flex-start);
  flex: 1;
}
</style>
