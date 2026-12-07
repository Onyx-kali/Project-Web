import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

export interface Product {
  id: string
  name: string
  price: number
  category: string
  tag: string
  accent: string
  discount: number
  imageUrl?: string
}

export const productCategories = ['Elektronik', 'Mode', 'Home', 'Sport']

export const accentOptions = [
  { value: 'purple', label: 'Lila' },
  { value: 'gold', label: 'Gold' },
  { value: 'green', label: 'Grün' },
  { value: 'blue', label: 'Blau' },
]

// Local illustrations in src/assets/products. Vite bundles them and resolves their URLs,
// so they load regardless of the page URL. Products store the stable key
// (e.g. 'products/headset.svg'), never the generated, hashed asset URL.
const illustrationAssets = import.meta.glob<string>('../assets/products/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

function resolveIllustration(key: string) {
  return illustrationAssets[`../assets/${key}`]
}

export const productIllustrations = [
  { url: 'products/headset.svg', label: 'Kopfhörer' },
  { url: 'products/watch.svg', label: 'Smartwatch' },
  { url: 'products/lamp.svg', label: 'Lampe' },
  { url: 'products/sneaker.svg', label: 'Sneaker' },
  { url: 'products/ball.svg', label: 'Ball' },
  { url: 'products/box.svg', label: 'Paket' },
]

const categoryIllustrations: Record<string, string> = {
  Elektronik: 'products/headset.svg',
  Home: 'products/lamp.svg',
  Mode: 'products/sneaker.svg',
  Sport: 'products/ball.svg',
}

export function productImage(product: Pick<Product, 'category' | 'imageUrl'>) {
  const key = product.imageUrl ?? categoryIllustrations[product.category] ?? 'products/box.svg'
  // Unknown keys (e.g. outdated data) fall back to the neutral package illustration.
  return resolveIllustration(key) ?? resolveIllustration('products/box.svg')
}

const storageKey = 'nova-products'
const cartStorageKey = 'nova-cart'

export interface CartItem {
  product: Product
  quantity: number
}

const defaultProducts: Product[] = [
  {
    id: 'wireless-headset',
    name: 'Wireless Headset',
    price: 89.99,
    category: 'Elektronik',
    tag: 'Top Seller',
    accent: 'purple',
    discount: 10,
    imageUrl: 'products/headset.svg',
  },
  {
    id: 'minimal-lamp',
    name: 'Minimal Lamp',
    price: 49.99,
    category: 'Home',
    tag: 'Neu',
    accent: 'gold',
    discount: 0,
    imageUrl: 'products/lamp.svg',
  },
  {
    id: 'sneaker-pro',
    name: 'Sneaker Pro',
    price: 119.99,
    category: 'Mode',
    tag: 'Popular',
    accent: 'green',
    discount: 0,
    imageUrl: 'products/sneaker.svg',
  },
  {
    id: 'smart-watch',
    name: 'Smart Watch',
    price: 199.99,
    category: 'Elektronik',
    tag: 'Bestseller',
    accent: 'blue',
    discount: 20,
    imageUrl: 'products/watch.svg',
  },
]

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false

  const product = value as Record<string, unknown>
  return (
    typeof product.id === 'string' &&
    typeof product.name === 'string' &&
    typeof product.price === 'number' &&
    typeof product.category === 'string' &&
    typeof product.tag === 'string' &&
    typeof product.accent === 'string' &&
    typeof product.discount === 'number' &&
    (product.imageUrl === undefined || typeof product.imageUrl === 'string')
  )
}

function loadProducts(): Product[] {
  try {
    const savedProducts = localStorage.getItem(storageKey)
    if (savedProducts === null) return structuredClone(defaultProducts)

    const parsed: unknown = JSON.parse(savedProducts)
    if (!Array.isArray(parsed) || !parsed.every(isProduct)) {
      throw new Error('Der gespeicherte Produktkatalog hat ein ungültiges Format.')
    }

    return parsed
  } catch (error) {
    console.error('Der Produktkatalog konnte nicht geladen werden.', error)
    return structuredClone(defaultProducts)
  }
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false

  const item = value as Record<string, unknown>
  return isProduct(item.product) && Number.isInteger(item.quantity) && (item.quantity as number) > 0
}

function loadCart(): CartItem[] {
  try {
    const savedCart = localStorage.getItem(cartStorageKey)
    if (savedCart === null) return []

    const parsed: unknown = JSON.parse(savedCart)
    if (!Array.isArray(parsed) || !parsed.every(isCartItem)) {
      throw new Error('Der gespeicherte Warenkorb hat ein ungültiges Format.')
    }

    return parsed
  } catch (error) {
    console.error('Der Warenkorb konnte nicht geladen werden.', error)
    return []
  }
}

export const useProductStore = defineStore('products', () => {
  const products = ref<Product[]>(loadProducts())
  const cartItems = ref<CartItem[]>(loadCart())
  const persistenceError = ref<string | null>(null)

  // Reconcile restored cart snapshots with the validated current catalog.
  cartItems.value = cartItems.value.flatMap((item) => {
    const currentProduct = products.value.find((product) => product.id === item.product.id)
    return currentProduct ? [{ ...item, product: { ...currentProduct } }] : []
  })

  watch(
    products,
    (value) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(value))
        persistenceError.value = null
      } catch (error) {
        persistenceError.value = 'Änderungen konnten nicht im Browser gespeichert werden.'
        console.error('Der Produktkatalog konnte nicht gespeichert werden.', error)
      }
    },
    { deep: true },
  )

  watch(
    cartItems,
    (value) => {
      try {
        localStorage.setItem(cartStorageKey, JSON.stringify(value))
      } catch (error) {
        console.error('Der Warenkorb konnte nicht gespeichert werden.', error)
      }
    },
    { deep: true },
  )

  const deals = computed(() => products.value.filter((product) => product.discount > 0))
  const cartCount = computed(() =>
    cartItems.value.reduce((count, item) => count + item.quantity, 0),
  )
  const cartTotal = computed(() =>
    cartItems.value.reduce(
      (total, item) =>
        total + item.product.price * (1 - item.product.discount / 100) * item.quantity,
      0,
    ),
  )

  function addProduct(product: Omit<Product, 'id'>) {
    products.value.push({ ...product, id: crypto.randomUUID() })
  }

  function updateProduct(id: string, changes: Omit<Product, 'id'>) {
    const index = products.value.findIndex((product) => product.id === id)
    if (index === -1) return

    const updatedProduct = { ...products.value[index], ...changes, id }
    products.value[index] = updatedProduct

    const cartItem = cartItems.value.find((item) => item.product.id === id)
    if (cartItem) cartItem.product = { ...updatedProduct }
  }

  function removeProduct(id: string) {
    products.value = products.value.filter((product) => product.id !== id)
    cartItems.value = cartItems.value.filter((item) => item.product.id !== id)
  }

  function addToCart(product: Product) {
    const item = cartItems.value.find((cartItem) => cartItem.product.id === product.id)
    if (item) {
      item.quantity += 1
      item.product = { ...product }
      return
    }

    cartItems.value.push({ product: { ...product }, quantity: 1 })
  }

  function setCartQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      cartItems.value = cartItems.value.filter((item) => item.product.id !== productId)
      return
    }

    const item = cartItems.value.find((cartItem) => cartItem.product.id === productId)
    if (item) item.quantity = quantity
  }

  function removeFromCart(productId: string) {
    cartItems.value = cartItems.value.filter((item) => item.product.id !== productId)
  }

  function clearCart() {
    cartItems.value = []
  }

  return {
    products,
    deals,
    cartItems,
    cartCount,
    cartTotal,
    persistenceError,
    addProduct,
    updateProduct,
    removeProduct,
    addToCart,
    setCartQuantity,
    removeFromCart,
    clearCart,
  }
})
