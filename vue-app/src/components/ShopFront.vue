<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  accentOptions,
  productCategories,
  productIllustrations,
  productImage,
  useProductStore,
  type Product,
} from '../stores/products'
import ModalDialog from './ModalDialog.vue'
import './ShopFront.css'
import novaLogo from '../assets/Leuchtendes NOVA-Orbit-Logo-Photoroom.png'

type ThemeMode = 'quartz' | 'onyx' | 'bismuth'

interface ProductForm {
  name: string
  price: number | ''
  category: string
  discount: number | ''
  accent: string
  /** Empty string means "choose the illustration from the category". */
  imageUrl: string
}

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()
const themeMode = ref<ThemeMode>('onyx')
const menuOpen = ref(false)
const searchOpen = ref(false)
const cartOpen = ref(false)
const checkoutMessage = ref('')
const searchTerm = ref('')
const themeModeLabels: Record<ThemeMode, string> = {
  quartz: 'Quartz',
  onyx: 'Onyx',
  bismuth: 'Bismuth',
}

const productDialogOpen = ref(false)
const editingProduct = ref<Product | null>(null)
const productToDelete = ref<Product | null>(null)
const formError = ref('')
const productForm = reactive<ProductForm>(emptyProductForm())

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
const formPreviewImage = computed(() =>
  productImage({ category: productForm.category, imageUrl: productForm.imageUrl || undefined }),
)

// Close the mobile menu after navigating.
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

function formatPrice(price: number) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(price)
}

function discountedPrice(product: Product) {
  return product.price * (1 - product.discount / 100)
}

function openCart() {
  checkoutMessage.value = ''
  cartOpen.value = true
}

function completeOrder() {
  if (productStore.cartItems.length === 0) return

  productStore.clearCart()
  checkoutMessage.value = 'Danke! Deine Bestellung wurde aufgenommen.'
}

function selectCategory(category: string) {
  void router.push({ name: 'categories', query: { category } })
}

function emptyProductForm(): ProductForm {
  return {
    name: '',
    price: '',
    category: productCategories[0] ?? 'Elektronik',
    discount: 0,
    accent: 'purple',
    imageUrl: '',
  }
}

function openProductDialog(product?: Product) {
  editingProduct.value = product ?? null
  Object.assign(
    productForm,
    product
      ? {
          name: product.name,
          price: product.price,
          category: product.category,
          discount: product.discount,
          accent: product.accent,
          imageUrl: product.imageUrl ?? '',
        }
      : emptyProductForm(),
  )
  formError.value = ''
  productDialogOpen.value = true
}

function closeProductDialog() {
  productDialogOpen.value = false
  editingProduct.value = null
}

function saveProduct() {
  const name = productForm.name.trim()
  const price = Number(productForm.price)
  const discount = Number(productForm.discount)

  if (!name || !(price > 0) || !(discount >= 0 && discount <= 90)) {
    formError.value = 'Bitte gib einen Namen, einen Preis über 0 € und einen Rabatt von 0–90 % an.'
    return
  }

  const values = {
    name,
    price,
    discount,
    category: productForm.category,
    accent: productForm.accent,
    imageUrl: productForm.imageUrl || undefined,
  }

  if (editingProduct.value) {
    productStore.updateProduct(editingProduct.value.id, { ...values, tag: editingProduct.value.tag })
  } else {
    productStore.addProduct({ ...values, tag: discount > 0 ? 'Deal' : 'Neu' })
  }
  closeProductDialog()
}

function confirmDelete() {
  if (productToDelete.value) productStore.removeProduct(productToDelete.value.id)
  productToDelete.value = null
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

        <button
          class="nav-toggle"
          type="button"
          aria-controls="main-nav"
          :aria-expanded="menuOpen"
          :aria-label="menuOpen ? 'Menü schließen' : 'Menü öffnen'"
          @click="menuOpen = !menuOpen"
        >
          <span aria-hidden="true">{{ menuOpen ? '✕' : '☰' }}</span>
        </button>

        <nav
          id="main-nav"
          class="main-nav"
          :class="{ 'is-open': menuOpen }"
          aria-label="Hauptnavigation"
        >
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
              v-for="(label, mode) in themeModeLabels"
              :key="mode"
              class="theme-option"
              :class="{ 'is-active': themeMode === mode }"
              type="button"
              :aria-pressed="themeMode === mode"
              @click="themeMode = mode"
            >
              {{ label }}
            </button>
          </div>
          <button class="cart-btn" type="button" :aria-expanded="cartOpen" @click="openCart">
            Warenkorb ({{ productStore.cartCount }})
          </button>
        </div>
      </header>

      <ModalDialog
        v-if="cartOpen"
        kicker="NOVA Warenkorb"
        title="Deine Auswahl"
        @close="cartOpen = false"
      >
        <p v-if="checkoutMessage" class="checkout-message" role="status">{{ checkoutMessage }}</p>
        <p v-else-if="productStore.cartItems.length === 0" class="cart-empty">
          Dein Warenkorb ist noch leer.
        </p>
        <ul v-else class="cart-list">
          <li v-for="item in productStore.cartItems" :key="item.product.id" class="cart-item">
            <img class="cart-thumb" :class="item.product.accent" :src="productImage(item.product)" alt="" />
            <div class="cart-item-copy">
              <h3>{{ item.product.name }}</h3>
              <span>{{ formatPrice(discountedPrice(item.product)) }} pro Stück</span>
            </div>
            <div class="cart-item-actions">
              <div class="quantity-control" role="group" :aria-label="`Menge für ${item.product.name}`">
                <button
                  type="button"
                  :aria-label="`Menge verringern für ${item.product.name}`"
                  @click="productStore.setCartQuantity(item.product.id, item.quantity - 1)"
                >
                  −
                </button>
                <span>{{ item.quantity }}</span>
                <button
                  type="button"
                  :aria-label="`Menge erhöhen für ${item.product.name}`"
                  @click="productStore.setCartQuantity(item.product.id, item.quantity + 1)"
                >
                  +
                </button>
              </div>
              <strong>{{ formatPrice(discountedPrice(item.product) * item.quantity) }}</strong>
              <button
                class="cart-remove"
                type="button"
                :aria-label="`${item.product.name} entfernen`"
                @click="productStore.removeFromCart(item.product.id)"
              >
                Entfernen
              </button>
            </div>
          </li>
        </ul>

        <div v-if="productStore.cartItems.length > 0" class="cart-summary">
          <div>
            <span>Zwischensumme</span><strong>{{ formatPrice(productStore.cartTotal) }}</strong>
          </div>
          <p>Versandkosten werden im nächsten Schritt berechnet.</p>
          <button class="primary-btn checkout-btn" type="button" @click="completeOrder">
            Bestellung abschließen
          </button>
        </div>
      </ModalDialog>

      <ModalDialog
        v-if="productDialogOpen"
        kicker="Produktverwaltung"
        :title="editingProduct ? 'Produkt bearbeiten' : 'Neues Produkt'"
        @close="closeProductDialog"
      >
        <form class="product-form" novalidate @submit.prevent="saveProduct">
          <img
            class="form-preview product-image"
            :class="productForm.accent"
            :src="formPreviewImage"
            alt="Vorschau der Produktillustration"
          />
          <label>
            Name
            <input
              v-model="productForm.name"
              data-autofocus
              name="name"
              required
              maxlength="80"
              placeholder="Produktname"
            />
          </label>
          <label>
            Preis (€)
            <input
              v-model.number="productForm.price"
              name="price"
              required
              type="number"
              min="0.01"
              step="0.01"
              placeholder="29,99"
            />
          </label>
          <label>
            Kategorie
            <select v-model="productForm.category" name="category">
              <option v-for="category in productCategories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
          </label>
          <label>
            Rabatt (%)
            <input
              v-model.number="productForm.discount"
              name="discount"
              type="number"
              min="0"
              max="90"
            />
          </label>
          <label>
            Farb-Akzent
            <select v-model="productForm.accent" name="accent">
              <option v-for="accent in accentOptions" :key="accent.value" :value="accent.value">
                {{ accent.label }}
              </option>
            </select>
          </label>
          <label>
            Produktbild
            <select v-model="productForm.imageUrl" name="imageUrl">
              <option value="">Automatisch (nach Kategorie)</option>
              <option v-for="image in productIllustrations" :key="image.url" :value="image.url">
                {{ image.label }}
              </option>
            </select>
          </label>
          <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
          <div class="modal-actions">
            <button class="secondary-btn" type="button" @click="closeProductDialog">
              Abbrechen
            </button>
            <button class="primary-btn" type="submit">
              {{ editingProduct ? 'Änderungen speichern' : 'Produkt speichern' }}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        v-if="productToDelete"
        kicker="Produkt entfernen"
        title="Löschen bestätigen"
        @close="productToDelete = null"
      >
        <p class="confirm-text">Möchtest du {{ productToDelete.name }} wirklich löschen?</p>
        <div class="modal-actions">
          <button class="secondary-btn" type="button" data-autofocus @click="productToDelete = null">
            Abbrechen
          </button>
          <button class="danger-btn" type="button" @click="confirmDelete">
            Endgültig löschen
          </button>
        </div>
      </ModalDialog>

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
          <button
            v-if="route.name === 'shop'"
            class="primary-btn add-product-btn"
            type="button"
            @click="openProductDialog()"
          >
            + Neues Produkt
          </button>
        </div>

        <p v-if="productStore.persistenceError" class="storage-error" role="alert">
          {{ productStore.persistenceError }}
        </p>
        <div class="product-grid">
          <article v-for="product in visibleProducts" :key="product.id" class="product-card">
            <div class="product-image" :class="product.accent">
              <img class="product-illustration" :src="productImage(product)" alt="" />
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
                  <span class="price">{{ formatPrice(discountedPrice(product)) }}</span>
                </span>
                <button type="button" @click="productStore.addToCart(product)">
                  In den Warenkorb
                </button>
              </div>
              <div v-if="route.name === 'shop'" class="product-admin">
                <button class="edit-product" type="button" @click="openProductDialog(product)">
                  Bearbeiten
                </button>
                <button class="remove-product" type="button" @click="productToDelete = product">
                  Produkt entfernen
                </button>
              </div>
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

      <footer class="site-footer">
        <div>
          <h2>Urheber*innen</h2>
          <p>Joram Thieme, Oscar Siegfried &amp; Lennox Baum</p>
          <p class="footer-muted">Hochschule Harz – Web-Technologien WiSe 2026/27</p>
        </div>
        <div>
          <h2>Quellennachweise</h2>
          <ul>
            <li>Logo: eigenes NOVA-Logo</li>
            <li>Produktillustrationen: eigene SVG-Grafiken</li>
            <li>Erstellt mit Vue 3, Pinia und Vue Router</li>
          </ul>
        </div>
      </footer>
    </div>
  </div>
</template>
