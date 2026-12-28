import { afterEach, describe, expect, it, vi } from 'vitest'
import { inject } from '@vercel/analytics'
import { publicPageView, setConsent, startLandingAnalytics } from './landingAnalytics'

vi.mock('@vercel/analytics', () => ({ inject: vi.fn() }))

const origin = 'https://motionlab.qzeybei.com'

function setup() {
  const data = new Map<string, string>()
  vi.stubGlobal('location', { origin })
  vi.stubGlobal('navigator', {})
  vi.stubGlobal('localStorage', {
    setItem: (key: string, value: string) => data.set(key, value),
    getItem: (key: string) => data.get(key),
    removeItem: (key: string) => data.delete(key),
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('landing-only Vercel Analytics', () => {
  it('drops custom events, private routes, unknown hosts and sensitive URL fields', () => {
    const dirty = { type: 'pageview' as const, url: origin + '/it/?file=private#coordinates', data: 'private' }
    expect(publicPageView(dirty)).toEqual({ type: 'pageview', url: origin + '/it' })
    expect(publicPageView({ type: 'event', url: origin })).toBeNull()
    for (const url of ['/app', '/app?lang=tr', '/other', 'https://example.org/tr', 'http://[']) {
      expect(publicPageView({ type: 'pageview', url })).toBeNull()
    }
  })

  it('fails closed for blocked storage, local previews, GPC and DNT', () => {
    setup()
    for (const signal of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
      vi.stubGlobal('navigator', signal)
      expect(setConsent(true)).toBe(false)
      startLandingAnalytics()
    }
    vi.stubGlobal('navigator', {})
    vi.stubGlobal('location', { origin: 'http://localhost' })
    expect(setConsent(true)).toBe(false)
    vi.stubGlobal('location', { origin })
    vi.stubGlobal('localStorage', undefined)
    expect(setConsent(true)).toBe(false)
    startLandingAnalytics()
    expect(inject).not.toHaveBeenCalled()
  })

  it('initializes only after opt-in, once, and rechecks consent before each event', () => {
    setup()
    startLandingAnalytics()
    expect(inject).not.toHaveBeenCalled()
    expect(setConsent(true)).toBe(true)
    startLandingAnalytics()
    startLandingAnalytics()
    expect(inject).toHaveBeenCalledTimes(1)
    const filter = vi.mocked(inject).mock.calls[0]![0]!.beforeSend!
    const view = { type: 'pageview' as const, url: origin + '/tr' }
    expect(filter(view)).toEqual(view)
    expect(setConsent(false)).toBe(false)
    expect(filter(view)).toBeNull()
  })
})
