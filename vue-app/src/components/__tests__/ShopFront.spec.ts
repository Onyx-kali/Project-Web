import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import ShopFront from '../ShopFront.vue'
import { productImage } from '../../stores/products'

async function mountShopFront() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: ShopFront },
      { path: '/shop/products', name: 'shop', component: ShopFront },
      { path: '/shop/categories', name: 'categories', component: ShopFront },
      { path: '/shop/deals', name: 'deals', component: ShopFront },
    ],
  })
  await router.push('/')

  const wrapper = mount(ShopFront, {
    global: { plugins: [createPinia(), router] },
  })

  return { wrapper, router }
}

function buttonByText(wrapper: VueWrapper, text: string) {
  const button = wrapper.findAll('button').find((candidate) => candidate.text() === text)
  if (!button) throw new Error(`Button "${text}" not found`)
  return button
}

beforeEach(() => {
  localStorage.clear()
})

describe('ShopFront theme selector', () => {
  it('starts in Onyx and switches among all three themes', async () => {
    const { wrapper } = await mountShopFront()
    const theme = wrapper.find('.page-theme')
    const quartzButton = wrapper.get('.theme-option:nth-child(1)')
    const onyxButton = wrapper.get('.theme-option:nth-child(2)')
    const bismuthButton = wrapper.get('.theme-option:nth-child(3)')

    expect(theme.classes()).toContain('theme-onyx')
    expect(quartzButton.text()).toBe('Quartz')
    expect(quartzButton.attributes('aria-pressed')).toBe('false')
    expect(onyxButton.text()).toBe('Onyx')
    expect(onyxButton.classes()).toContain('is-active')
    expect(onyxButton.attributes('aria-pressed')).toBe('true')
    expect(bismuthButton.text()).toBe('Bismuth')
    expect(bismuthButton.attributes('aria-pressed')).toBe('false')

    await bismuthButton.trigger('click')

    expect(theme.classes()).toContain('theme-bismuth')
    expect(bismuthButton.classes()).toContain('is-active')
    expect(bismuthButton.attributes('aria-pressed')).toBe('true')
    expect(wrapper.findAll('.bismuth-star')).toHaveLength(7)
    expect(onyxButton.classes()).not.toContain('is-active')

    await quartzButton.trigger('click')

    expect(theme.classes()).toContain('theme-quartz')
    expect(quartzButton.classes()).toContain('is-active')
    expect(quartzButton.attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('.bismuth-stars').exists()).toBe(false)

    await onyxButton.trigger('click')

    expect(theme.classes()).toContain('theme-onyx')
    expect(onyxButton.classes()).toContain('is-active')
  })

  it('navigates to each shop page from the main navigation', async () => {
    const { wrapper, router } = await mountShopFront()

    const links = wrapper.get('.main-nav').findAll('a')
    for (const [label, name] of [
      ['Home', 'home'],
      ['Shop', 'shop'],
      ['Categories', 'categories'],
      ['Deals', 'deals'],
    ]) {
      await links.find((link) => link.text() === label)?.trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.name).toBe(name)
    }
  })

  it('adds products through the dialog and persists them', async () => {
    const { wrapper, router } = await mountShopFront()
    await router.push('/shop/products')
    await flushPromises()

    expect(wrapper.find('form').exists()).toBe(false)
    await buttonByText(wrapper, '+ Neues Produkt').trigger('click')

    const dialog = wrapper.get('[role="dialog"]')
    expect(dialog.text()).toContain('Neues Produkt')
    await dialog.get('input[name="name"]').setValue('Sternenlampe')
    await dialog.get('input[name="price"]').setValue('39.95')
    await dialog.get('select[name="category"]').setValue('Home')
    await dialog.get('input[name="discount"]').setValue('15')
    await dialog.get('select[name="accent"]').setValue('gold')
    await dialog.get('select[name="imageUrl"]').setValue('products/box.svg')
    await dialog.get('form').trigger('submit')

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    const card = wrapper.findAll('.product-card').find((c) => c.text().includes('Sternenlampe'))
    expect(card?.get('.product-image').classes()).toContain('gold')
    expect(card?.get('.product-illustration').attributes('src')).toBe(
      productImage({ category: 'Home', imageUrl: 'products/box.svg' }),
    )
    expect(JSON.parse(localStorage.getItem('nova-products') ?? '[]')).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'Sternenlampe',
          price: 39.95,
          category: 'Home',
          discount: 15,
          accent: 'gold',
          tag: 'Deal',
          imageUrl: 'products/box.svg',
        }),
      ]),
    )
  })

  it('keeps the add dialog open for invalid input and closes it on cancel', async () => {
    const { wrapper, router } = await mountShopFront()
    await router.push('/shop/products')
    await flushPromises()

    await buttonByText(wrapper, '+ Neues Produkt').trigger('click')
    await wrapper.get('[role="dialog"] form').trigger('submit')

    expect(wrapper.get('[role="dialog"] [role="alert"]').text()).toContain('Preis über 0')
    expect(wrapper.findAll('.product-card')).toHaveLength(4)

    await buttonByText(wrapper, 'Abbrechen').trigger('click')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })

  it('edits a product through a prefilled dialog and updates the cart', async () => {
    const { wrapper, router } = await mountShopFront()
    await router.push('/shop/products')
    await flushPromises()
    await wrapper.get('.product-meta button').trigger('click')

    await wrapper.get('.edit-product').trigger('click')
    const dialog = wrapper.get('[role="dialog"]')
    expect(dialog.text()).toContain('Produkt bearbeiten')
    expect((dialog.get('input[name="name"]').element as HTMLInputElement).value).toBe(
      'Wireless Headset',
    )
    expect((dialog.get('input[name="price"]').element as HTMLInputElement).value).toBe('89.99')
    expect((dialog.get('select[name="accent"]').element as HTMLSelectElement).value).toBe('purple')

    await dialog.get('input[name="name"]').setValue('Studio Headset')
    await dialog.get('input[name="price"]').setValue('100')
    await dialog.get('form').trigger('submit')

    expect(wrapper.text()).toContain('Studio Headset')
    expect(wrapper.text()).not.toContain('Wireless Headset')
    expect(wrapper.findAll('.product-card')).toHaveLength(4)

    const savedCart = JSON.parse(localStorage.getItem('nova-cart') ?? '[]')
    expect(savedCart[0].product).toEqual(
      expect.objectContaining({ id: 'wireless-headset', name: 'Studio Headset', price: 100 }),
    )

    await wrapper.get('.cart-btn').trigger('click')
    // 100 € minus 10 % discount
    expect(wrapper.get('.cart-summary').text()).toContain('90,00')
  })

  it('asks for confirmation before deleting and removes the product from the cart', async () => {
    const { wrapper, router } = await mountShopFront()
    await router.push('/shop/products')
    await flushPromises()
    await wrapper.get('.product-meta button').trigger('click')

    await wrapper.get('.remove-product').trigger('click')
    expect(wrapper.get('[role="dialog"]').text()).toContain(
      'Möchtest du Wireless Headset wirklich löschen?',
    )

    await buttonByText(wrapper, 'Abbrechen').trigger('click')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(wrapper.findAll('.product-card')).toHaveLength(4)

    await wrapper.get('.remove-product').trigger('click')
    await buttonByText(wrapper, 'Endgültig löschen').trigger('click')

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(wrapper.findAll('.product-card')).toHaveLength(3)
    expect(wrapper.text()).not.toContain('Wireless Headset')
    expect(wrapper.get('.cart-btn').text()).toContain('Warenkorb (0)')
    expect(JSON.parse(localStorage.getItem('nova-cart') ?? '[]')).toEqual([])
  })

  it('restores the cart from localStorage after a reload', async () => {
    const first = await mountShopFront()
    await first.wrapper.get('.product-meta button').trigger('click')
    await first.wrapper.get('.product-meta button').trigger('click')
    first.wrapper.unmount()

    const { wrapper } = await mountShopFront()
    expect(wrapper.get('.cart-btn').text()).toContain('Warenkorb (2)')
  })

  it('drops invalid or stale cart data when restoring', async () => {
    localStorage.setItem('nova-cart', '{"kaputt": true}')
    const invalid = await mountShopFront()
    expect(invalid.wrapper.get('.cart-btn').text()).toContain('Warenkorb (0)')
    invalid.wrapper.unmount()

    const headset = {
      id: 'wireless-headset',
      name: 'Alter Name',
      price: 1,
      category: 'Elektronik',
      tag: 'Top Seller',
      accent: 'purple',
      discount: 10,
    }
    localStorage.setItem(
      'nova-cart',
      JSON.stringify([
        { product: headset, quantity: 3 },
        { product: { ...headset, id: 'geloescht' }, quantity: 5 },
      ]),
    )
    const { wrapper } = await mountShopFront()

    expect(wrapper.get('.cart-btn').text()).toContain('Warenkorb (3)')
    await wrapper.get('.cart-btn').trigger('click')
    // Price comes from the current catalog (89,99 € −10 % × 3), not from the stale snapshot.
    expect(wrapper.get('.cart-summary').text()).toContain('242,97')
  })

  it('toggles the main navigation with the hamburger button', async () => {
    const { wrapper, router } = await mountShopFront()
    const toggle = wrapper.get('.nav-toggle')
    const nav = wrapper.get('.main-nav')

    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(toggle.attributes('aria-controls')).toBe(nav.attributes('id'))
    expect(nav.classes()).not.toContain('is-open')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(nav.classes()).toContain('is-open')

    await nav.findAll('a').find((link) => link.text() === 'Deals')?.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('deals')
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })

  it('shows local product illustrations and the credits footer', async () => {
    const { wrapper } = await mountShopFront()

    const sources = wrapper.findAll('.product-illustration').map((image) => image.attributes('src'))
    expect(sources).toEqual(
      ['headset', 'lamp', 'sneaker', 'watch'].map((name) =>
        productImage({ category: '', imageUrl: `products/${name}.svg` }),
      ),
    )
    // Every product shows its own bundled illustration, never a plain relative path.
    expect(new Set(sources).size).toBe(4)
    expect(sources.every((src) => src?.startsWith('data:image/svg+xml') || src?.includes('/assets/'))).toBe(true)
    const footer = wrapper.get('footer')
    expect(footer.text()).toContain('Urheber*innen')
    expect(footer.text()).toContain('Hochschule Harz – Web-Technologien WiSe 2026/27')
    expect(footer.text()).toContain('Vue 3, Pinia und Vue Router')
  })

  it('adds products to the cart, updates quantities, and completes an order', async () => {
    const { wrapper } = await mountShopFront()
    await wrapper.get('.product-meta button').trigger('click')
    await wrapper.get('.product-meta button').trigger('click')

    expect(wrapper.get('.cart-btn').text()).toContain('Warenkorb (2)')
    expect(JSON.parse(localStorage.getItem('nova-cart') ?? '[]')).toHaveLength(1)

    await wrapper.get('.cart-btn').trigger('click')
    expect(wrapper.get('[role="dialog"]').text()).toContain('Wireless Headset')
    expect(wrapper.get('.cart-summary').text()).toContain('161,98')

    await wrapper.get('button[aria-label="Menge erhöhen für Wireless Headset"]').trigger('click')
    expect(wrapper.get('.cart-btn').text()).toContain('Warenkorb (3)')

    await wrapper.get('.checkout-btn').trigger('click')
    expect(wrapper.get('[role="status"]').text()).toContain('Bestellung wurde aufgenommen')
    expect(wrapper.get('.cart-btn').text()).toContain('Warenkorb (0)')
  })

  it('filters products by the selected category and shows only discounted deals', async () => {
    const { wrapper, router } = await mountShopFront()
    await router.push('/shop/categories')
    await wrapper.get('.category-pill').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('Wireless Headset')
    expect(wrapper.text()).toContain('Smart Watch')
    expect(wrapper.text()).not.toContain('Minimal Lamp')

    await router.push('/shop/deals')
    await flushPromises()
    expect(wrapper.text()).toContain('Wireless Headset')
    expect(wrapper.text()).toContain('Smart Watch')
    expect(wrapper.text()).not.toContain('Minimal Lamp')
  })
})
