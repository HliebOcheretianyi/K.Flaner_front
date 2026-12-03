import { request } from './http'

const BASE_URL = import.meta.env.VITE_PAYMENT_URL ?? '/pm'

export const payments = {
  listProducts: () => request(BASE_URL, '/products'),
  getProduct: (id) => request(BASE_URL, `/products/${id}`),

  /**
   * @param {{ items: {id: string, quantity: number}[], redirectUrl: string, overrideAmount?: number, currency?: string }} order
   * overrideAmount is in kopecks and must not be lower than the cart total.
   * @returns {Promise<{paymentId: string, invoiceId: string, pageUrl: string}>}
   */
  createMonoInvoice: (token, { items, redirectUrl, overrideAmount, currency = 'UAH' }) =>
    request(BASE_URL, '/payment/mono/invoice', {
      method: 'POST',
      token,
      body: {
        intentItems: items.map(({ id, quantity }) => ({ id, amount: quantity })),
        redirectUrl,
        ...(overrideAmount ? { overridePrice: { amount: overrideAmount, currency } } : {}),
      },
    }),
}
