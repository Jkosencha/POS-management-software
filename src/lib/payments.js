// Payment methods, including a sale paid partly in cash and partly by M-Pesa.

export const SPLIT = 'Cash + M-Pesa'

// How much of a sale's total each method covered.
// Split sales carry cash_amount / mpesa_amount; single-method sales put the
// whole total on their method (older rows may not have the columns filled).
export function paymentParts(sale) {
  const total = Number(sale.total) || 0
  if (sale.method === SPLIT) {
    const mpesa = Number(sale.mpesa_amount) || 0
    return { Cash: total - mpesa, 'M-Pesa': mpesa, Card: 0 }
  }
  return {
    Cash:     sale.method === 'Cash'   ? total : 0,
    'M-Pesa': sale.method === 'M-Pesa' ? total : 0,
    Card:     sale.method === 'Card'   ? total : 0,
  }
}

// Did this sale use the given method (in full or as part of a split)?
export const usesMethod = (sale, method) =>
  sale.method === method || (sale.method === SPLIT && (method === 'Cash' || method === 'M-Pesa'))
