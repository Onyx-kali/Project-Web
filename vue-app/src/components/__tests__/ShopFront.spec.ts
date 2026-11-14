import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import ShopFront from '../ShopFront.vue'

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

  it('adds products to the reactive catalog and persists them', async () => {
    const { wrapper, router } = await mountShopFront()
    await router.push('/shop/products')

    await wrapper.get('input[placeholder="Produktname"]').setValue('Sternenlampe')
    await wrapper.get('input[placeholder="29,99"]').setValue('39.95')
    await wrapper.get('form').trigger('submit')

    expect(wrapper.text()).toContain('Sternenlampe')
    expect(JSON.parse(localStorage.getItem('nova-products') ?? '[]')).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: 'Sternenlampe', price: 39.95 })]),
    )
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
