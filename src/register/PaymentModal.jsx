import React, { useState } from 'react'
import Modal from '../components/Modal'
import { Button } from '@/components/ui/button'
import { SPLIT } from '../lib/payments'

const METHODS = ['Cash', 'M-Pesa', SPLIT, 'Card']

const METHOD_NOTE = {
  'M-Pesa': 'Check the Pochi la Biashara confirmation on the shop phone, then confirm here.',
  Card:     'Process the card on your terminal, then confirm here.',
}

const num = v => Number(v) || 0

export default function PaymentModal({ total, money, onClose, onComplete }) {
  const [method, setMethod]     = useState('Cash')
  const [tendered, setTendered] = useState('')

  // Cash + M-Pesa: the two parts are linked so they always add up to the total
  const [cashPart, setCashPart]   = useState('')
  const [mpesaPart, setMpesaPart] = useState('')
  const [cashGiven, setCashGiven] = useState('')   // optional, for change

  const t      = num(tendered)
  const change = t - total

  const quick = [...new Set([
    total,
    Math.ceil(total / 50) * 50,
    Math.ceil(total / 100) * 100,
    Math.ceil(total / 500) * 500,
  ])]

  const onCashPart = v => {
    setCashPart(v)
    setMpesaPart(v === '' ? '' : String(Math.max(0, total - num(v))))
  }
  const onMpesaPart = v => {
    setMpesaPart(v)
    setCashPart(v === '' ? '' : String(Math.max(0, total - num(v))))
  }

  const splitCash  = num(cashPart)
  const splitMpesa = total - splitCash
  const splitValid = splitCash > 0 && splitMpesa > 0
  const givenForSplit = cashGiven === '' ? splitCash : num(cashGiven)
  const splitChange   = givenForSplit - splitCash

  const canConfirm =
    method === 'Cash' ? t >= total
    : method === SPLIT ? splitValid && splitChange >= 0
    : true  // M-Pesa and Card are just recorded

  const confirm = () => {
    if (method === SPLIT) {
      return onComplete({ method, tendered: givenForSplit, mpesa_amount: splitMpesa, ref: '' })
    }
    onComplete({ method, tendered: method === 'Cash' ? t : total, ref: '' })
  }

  return (
    <Modal title="Take payment" onClose={onClose}>
      <div className="font-mono text-4xl font-bold text-center text-accent pb-4">{money(total)}</div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {METHODS.map(m => (
          <button
            key={m}
            className={`rounded-full border py-2.5 px-2 font-semibold text-[13px] whitespace-nowrap transition-all ${
              method === m ? 'bg-accent border-accent text-white' : 'border-line bg-surface-2 text-ink-2 hover:border-accent hover:text-accent'
            }`}
            onClick={() => setMethod(m)}
          >
            {m}
          </button>
        ))}
      </div>

      {method === 'Cash' && (
        <>
          <label className="field">
            <span>Cash received</span>
            <input
              type="number"
              autoFocus
              value={tendered}
              onChange={e => setTendered(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && canConfirm) confirm() }}
              placeholder="0"
            />
          </label>
          <div className="flex gap-2 flex-wrap mb-2.5">
            {quick.map(q => (
              <button
                key={q}
                className="border border-line bg-surface-2 rounded-full font-mono text-[12.5px] font-semibold text-ink-2 transition-all hover:border-accent hover:text-accent hover:bg-accent-tint px-3 py-1.5"
                onClick={() => setTendered(String(q))}
              >
                {money(q)}
              </button>
            ))}
          </div>
          <div className={`font-mono font-bold text-[17px] py-1 ${change < 0 ? 'text-red' : 'text-green'}`}>
            {change >= 0 ? `Change: ${money(change)}` : `Short by ${money(-change)}`}
          </div>
        </>
      )}

      {method === SPLIT && (
        <>
          <div className="field-row">
            <label className="field">
              <span>Paid in cash</span>
              <input
                type="number" min="0" autoFocus
                value={cashPart}
                onChange={e => onCashPart(e.target.value)}
                placeholder="0"
              />
            </label>
            <label className="field">
              <span>Paid by M-Pesa</span>
              <input
                type="number" min="0"
                value={mpesaPart}
                onChange={e => onMpesaPart(e.target.value)}
                placeholder="0"
              />
            </label>
          </div>
          <label className="field">
            <span>Cash handed over (optional, to work out change)</span>
            <input
              type="number" min="0"
              value={cashGiven}
              onChange={e => setCashGiven(e.target.value)}
              placeholder={splitCash > 0 ? String(splitCash) : 'Same as cash part'}
            />
          </label>
          <div className="rounded-sm bg-surface-2 px-3.5 py-2.5 text-[13px] text-ink-2 mb-1">
            {splitCash <= 0 || splitMpesa <= 0 ? (
              <span>Enter the cash part; the rest goes on M-Pesa. Both parts must be more than 0.</span>
            ) : (
              <>
                <div className="flex justify-between"><span>Cash</span><strong className="font-mono text-ink">{money(splitCash)}</strong></div>
                <div className="flex justify-between"><span>M-Pesa (Pochi la Biashara)</span><strong className="font-mono text-ink">{money(splitMpesa)}</strong></div>
                {splitChange !== 0 && (
                  <div className={`flex justify-between font-semibold mt-1 ${splitChange < 0 ? 'text-red' : 'text-green'}`}>
                    <span>{splitChange < 0 ? 'Cash short by' : 'Change'}</span>
                    <span className="font-mono">{money(Math.abs(splitChange))}</span>
                  </div>
                )}
              </>
            )}
          </div>
          <p className="text-xs text-muted mt-2 mb-0">Check the M-Pesa confirmation on the shop phone before confirming.</p>
        </>
      )}

      {(method === 'M-Pesa' || method === 'Card') && (
        <p className="text-muted text-sm m-0 py-3">{METHOD_NOTE[method]}</p>
      )}

      <Button size="lg" className="w-full mt-3" disabled={!canConfirm} onClick={confirm}>
        {method === 'Cash' ? 'Confirm payment' : `Paid with ${method}`}
      </Button>
    </Modal>
  )
}
