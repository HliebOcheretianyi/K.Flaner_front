import { payments } from '../api/payments'

export function formatPrice(amount) {
  const hryvnias = amount / 100
  return `${Number.isInteger(hryvnias) ? hryvnias : hryvnias.toFixed(2)} грн`
}

/** Creates a Monobank invoice in payment-manager and sends the browser to the payment page. */
export async function startCheckout(accessToken, items, overrideAmount) {
  const token = await accessToken()
  if (!token) throw new Error('Увійдіть, щоб оплатити замовлення.')

  const invoice = await payments.createMonoInvoice(token, {
    items,
    overrideAmount,
    redirectUrl: `${window.location.origin}/payment/result`,
  })
  window.location.assign(invoice.pageUrl)
}
