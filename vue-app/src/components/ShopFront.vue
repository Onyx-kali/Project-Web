<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useProductStore } from '../stores/products'
import './ShopFront.css'
import novaLogo from '../assets/Leuchtendes NOVA-Orbit-Logo-Photoroom.png'

type ThemeMode = 'quartz' | 'onyx' | 'bismuth'

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()
const themeMode = ref<ThemeMode>('onyx')
const searchOpen = ref(false)
const searchTerm = ref('')
const productName = ref('')
const productPrice = ref<number | null>(null)
const productCategory = ref('Elektronik')
const productDiscount = ref(0)
const themeModeLabels = {
  quartz: 'Quartz',
  onyx: 'Onyx',
  bismuth: 'Bismuth',
}

const categories = ['Elektronik', 'Mode', 'Home', 'Sport']
const categoryList = computed(() => [
  ...new Set(productStore.products.map((product) => product.category)),
])
const pageTitle = computed(() => {
  if (route.name === 'shop') return 'Alle Produkte'
  if (route.name === 'categories') return 'Kategorien'
  if (route.name === 'deals') return 'Aktuelle Deals'
  return 'Beliebt'
})
const visibleProducts = computed(() => {
  const search = searchTerm.value.trim().toLocaleLowerCase()
  let products = productStore.products

  if (route.name === 'deals') products = productStore.deals
  if (route.name === 'categories' && typeof route.query.category === 'string') {
    products = products.filter((product) => product.category === route.query.category)
  }
  if (route.name === 'home') products = products.slice(0, 4)

  return search
    ? products.filter((product) =>
        `${product.name} ${product.category}`.toLocaleLowerCase().includes(search),
      )
    : products
})

function formatPrice(price: number) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(price)
}

function selectCategory(category: string) {
  void router.push({ name: 'categories', query: { category } })
}

function addProduct() {
  const name = productName.value.trim()
  if (!name || productPrice.value === null || productPrice.value <= 0) return

  productStore.addProduct({
    name,
    price: productPrice.value,
    category: productCategory.value,
    tag: productDiscount.value > 0 ? 'Deal' : 'Neu',
    accent: 'purple',
    discount: productDiscount.value,
  })
  productName.value = ''
  productPrice.value = null
  productDiscount.value = 0
}
</script>

<template>
  <div class="page-theme" :class="`theme-${themeMode}`">
    <div v-if="themeMode === 'bismuth'" class="bismuth-stars" aria-hidden="true">
      <span class="bismuth-star star-one">✦</span>
      <span class="bismuth-star star-two">✧</span>
      <span class="bismuth-star star-three">✦</span>
      <span class="bismuth-star star-four">✧</span>
      <span class="bismuth-star star-five">✦</span>
      <span class="bismuth-star star-six">✧</span>
      <span class="bismuth-star star-seven">✦</span>
    </div>
    <div class="shop-shell">
      <header class="topbar">
        <div class="brand-wrap">
          <span class="brand-mark">
            <img class="brand-symbol" :src="novaLogo" alt="" />
          </span>
          <span class="brand-name">NOVA</span>
        </div>

        <nav class="main-nav" aria-label="Hauptnavigation">
          <RouterLink :to="{ name: 'home' }">Home</RouterLink>
          <RouterLink :to="{ name: 'shop' }">Shop</RouterLink>
          <RouterLink :to="{ name: 'categories' }">Categories</RouterLink>
          <RouterLink :to="{ name: 'deals' }">Deals</RouterLink>
        </nav>

        <div class="top-actions">
          <button
            class="ghost-btn"
            type="button"
            :aria-expanded="searchOpen"
            @click="searchOpen = !searchOpen"
          >
            Suche
          </button>
          <input
            v-if="searchOpen"
            v-model="searchTerm"
            class="search-input"
            type="search"
            placeholder="Produkte suchen"
            aria-label="Produkte suchen"
          />
          <div class="theme-switcher" role="group" aria-label="Darstellung">
            <button
              class="theme-option"
              :class="{ 'is-active': themeMode === 'quartz' }"
              type="button"
              :aria-pressed="themeMode === 'quartz'"
              @click="themeMode = 'quartz'"
            >
              {{ themeModeLabels.quartz }}
            </button>
            <button
              class="theme-option"
              :class="{ 'is-active': themeMode === 'onyx' }"
              type="button"
              :aria-pressed="themeMode === 'onyx'"
              @click="themeMode = 'onyx'"
            >
              {{ themeModeLabels.onyx }}
            </button>
            <button
              class="theme-option"
              :class="{ 'is-active': themeMode === 'bismuth' }"
              type="button"
              :aria-pressed="themeMode === 'bismuth'"
              @click="themeMode = 'bismuth'"
            >
              {{ themeModeLabels.bismuth }}
            </button>
          </div>
          <button class="cart-btn" type="button">Warenkorb ({{ productStore.cartCount }})</button>
        </div>
      </header>

      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">Frühjahrsangebot</p>
          <h1>Your Next Obsession.</h1>
          <p class="hero-text">
            Entdecke moderne Produkte für den Alltag – stilvoll, funktional und günstig.
          </p>

          <div class="hero-actions">
            <RouterLink class="primary-btn" :to="{ name: 'shop' }">Jetzt shoppen</RouterLink>
            <RouterLink class="secondary-btn" :to="{ name: 'categories' }">
              Kategorien entdecken
            </RouterLink>
          </div>

          <div class="hero-stats">
            <div>
              <strong>12k+</strong>
              <span>Bestellungen</span>
            </div>
            <div>
              <strong>4.9/5</strong>
              <span>Kundenbewertung</span>
            </div>
            <div>
              <strong>48h</strong>
              <span>Versand</span>
            </div>
          </div>
        </div>

        <div class="hero-visual" aria-label="Featured product card">
          <div class="visual-card large-card">
            <span class="mini-tag">Featured</span>
            <div class="product-glow" />
            <div class="product-box">
              <div class="box-shape" />
            </div>
          </div>
        </div>
      </section>

      <section v-if="route.name === 'home' || route.name === 'categories'" class="category-strip">
        <div class="section-head">
          <h2>{{ route.name === 'categories' ? 'Produkte nach Kategorie' : 'Kategorien' }}</h2>
        </div>

        <div class="category-list">
          <button
            v-for="category in categoryList"
            :key="category"
            class="category-pill"
            type="button"
            :aria-pressed="route.query.category === category"
            @click="selectCategory(category)"
          >
            {{ category }}
          </button>
          <button
            v-if="route.query.category"
            class="category-pill"
            type="button"
            @click="router.push({ name: 'categories' })"
          >
            Alle Kategorien
          </button>
        </div>
      </section>

      <section class="products-section">
        <div class="section-head split">
          <h2>{{ pageTitle }}</h2>
          <RouterLink v-if="route.name === 'home'" :to="{ name: 'shop' }">
            Alle ansehen
          </RouterLink>
        </div>

        <form v-if="route.name === 'shop'" class="product-form" @submit.prevent="addProduct">
          <h3>Produkt hinzufügen</h3>
          <label>
            Name
            <input v-model="productName" required maxlength="80" placeholder="Produktname" />
          </label>
          <label>
            Preis (€)
            <input
              v-model.number="productPrice"
              required
              type="number"
              min="0.01"
              step="0.01"
              placeholder="29,99"
            />
          </label>
          <label>
            Kategorie
            <select v-model="productCategory">
              <option v-for="category in categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
          </label>
          <label>
            Rabatt (%)
            <input v-model.number="productDiscount" type="number" min="0" max="90" />
          </label>
          <button class="primary-btn" type="submit">Produkt speichern</button>
        </form>

        <p v-if="productStore.persistenceError" class="storage-error" role="alert">
          {{ productStore.persistenceError }}
        </p>
        <div class="product-grid">
          <article v-for="product in visibleProducts" :key="product.id" class="product-card">
            <div class="product-image" :class="product.accent">
              <span class="product-badge">{{ product.tag }}</span>
              <span v-if="product.discount > 0" class="discount-badge">
                -{{ product.discount }}%
              </span>
            </div>
            <div class="product-info">
              <h3>{{ product.name }}</h3>
              <p class="product-category">{{ product.category }}</p>
              <div class="product-meta">
                <span class="price-stack">
                  <del v-if="product.discount > 0" class="original-price">
                    {{ formatPrice(product.price) }}
                  </del>
                  <span class="price">
                    {{ formatPrice(product.price * (1 - product.discount / 100)) }}
                  </span>
                </span>
                <button type="button" @click="productStore.addToCart()">
                  In den Warenkorb
                </button>
              </div>
              <button
                v-if="route.name === 'shop'"
                class="remove-product"
                type="button"
                @click="productStore.removeProduct(product.id)"
              >
                Produkt entfernen
              </button>
            </div>
          </article>
        </div>
        <p v-if="visibleProducts.length === 0" class="empty-products">
          Für diese Auswahl wurden keine Produkte gefunden.
        </p>
      </section>

      <section v-if="route.name === 'home' || route.name === 'deals'" class="promo-banner">
        <div>
          <p>Limited Time Offer</p>
          <h3>Bis zu 30% Rabatt auf ausgewählte Artikel</h3>
        </div>
        <RouterLink class="primary-btn" :to="{ name: 'deals' }">Jetzt sparen</RouterLink>
      </section>
    </div>
  </div>
</template>
