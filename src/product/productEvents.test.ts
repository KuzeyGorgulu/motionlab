import { describe, expect, it, vi } from 'vitest'
import { proposedDispatcher, type ProductEvent } from '../../docs/product-events'

describe('proposed events with a test sink only', () => {
  it('sends one allowlisted payload per successful operation and never forwards extra data', () => {
    const sink = vi.fn()
    const emit = proposedDispatcher(() => true, sink)
    const operation = {}
    const example = {
      name: 'export_generated', language: 'tr', detail: 'csv',
      filename: 'private.csv', email: 'private@example.org', coordinates: [123, 456],
    } as const
    emit(operation, example)
    emit(operation, example)
    for (const invalid of [{ name: 'private' }, { language: 'private' }, { detail: 'private' }]) {
      emit({}, { ...example, ...invalid } as ProductEvent)
    }
    expect(sink.mock.calls).toEqual([[{ name: 'export_generated', language: 'tr', detail: 'csv' }]])
  })

  it('does not queue denied events or propagate failures', () => {
    const event = { name: 'app_opened', language: 'it' } as const
    const sink = vi.fn(() => { throw new Error('blocked') })
    let consent = false
    const emit = proposedDispatcher(() => consent, sink)
    const beforeConsent = {}
    emit(beforeConsent, event)
    consent = true
    emit(beforeConsent, event)
    expect(sink).not.toHaveBeenCalled()
    expect(() => emit({}, event)).not.toThrow()
    expect(sink).toHaveBeenCalledOnce()
  })
})
