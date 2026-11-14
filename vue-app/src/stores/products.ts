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
}

const storageKey = 'nova-products'

const defaultProducts: Product[] = [
  {
    id: 'wireless-headset',
    name: 'Wireless Headset',
    price: 89.99,
    category: 'Elektronik',
    tag: 'Top Seller',
    accent: 'purple',
    discount: 10,
  },
  {
    id: 'minimal-lamp',
    name: 'Minimal Lamp',
    price: 49.99,
    category: 'Home',
    tag: 'Neu',
    accent: 'gold',
    discount: 0,
  },
  {
    id: 'sneaker-pro',
    name: 'Sneaker Pro',
    price: 119.99,
    category: 'Mode',
    tag: 'Popular',
    accent: 'green',
    discount: 0,
  },
  {
    id: 'smart-watch',
    name: 'Smart Watch',
    price: 199.99,
    category: 'Elektronik',
    tag: 'Bestseller',
    accent: 'blue',
    discount: 20,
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
    typeof product.discount === 'number'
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

export const useProductStore = defineStore('products', () => {
  const products = ref<Product[]>(loadProducts())
  const cartCount = ref(0)
  const persistenceError = ref<string | null>(null)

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

  const deals = computed(() => products.value.filter((product) => product.discount > 0))

  function addProduct(product: Omit<Product, 'id'>) {
    products.value.push({ ...product, id: crypto.randomUUID() })
  }

  function removeProduct(id: string) {
    products.value = products.value.filter((product) => product.id !== id)
  }

  function addToCart() {
    cartCount.value += 1
  }

  return { products, deals, cartCount, persistenceError, addProduct, removeProduct, addToCart }
})
