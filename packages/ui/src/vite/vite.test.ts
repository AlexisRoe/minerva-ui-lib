import { resolveConfig } from 'vite'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { contentSecurityPolicy, securityHeaders } from '../headers/index.ts'
import { defineMinervaConfig, findSecretEnvNames, findWeakeningOverrides } from './index.ts'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('findSecretEnvNames', () => {
  it('flags prefixed names that look like secrets', () => {
    expect(findSecretEnvNames(['VITE_API_URL', 'VITE_API_TOKEN', 'VITE_db_password', 'VITE_PRIVATE_KEY', 'VITE_CLIENT_SECRET', 'GITHUB_TOKEN'])).toEqual([
      'VITE_API_TOKEN',
      'VITE_CLIENT_SECRET',
      'VITE_PRIVATE_KEY',
      'VITE_db_password',
    ])
  })
})

describe('findWeakeningOverrides', () => {
  it('names each weakening setting', () => {
    expect(
      findWeakeningOverrides({
        build: { assetsInlineLimit: 4096 },
        server: { headers: { 'content-security-policy': 'default-src *' }, host: '0.0.0.0' },
        preview: { headers: { 'X-Frame-Options': 'SAMEORIGIN' } },
      }),
    ).toEqual([
      'build.assetsInlineLimit (inlined assets need data: or blob: in the policy)',
      "server.headers['content-security-policy']",
      "preview.headers['X-Frame-Options']",
      'server.host (the dev server is reachable from other machines)',
    ])
    expect(findWeakeningOverrides({ build: { outDir: 'out' } })).toEqual([])
  })

  it('names the extra headers of the self-contained profile only there', () => {
    const overrides = { preview: { headers: { 'origin-agent-cluster': '?0' } } }
    expect(findWeakeningOverrides(overrides, 'self-contained')).toEqual(["preview.headers['origin-agent-cluster']"])
    expect(findWeakeningOverrides(overrides)).toEqual([])
  })
})

describe('defineMinervaConfig', () => {
  it('sets the build and server rules from spec section 9', async () => {
    const config = await resolveConfig(defineMinervaConfig(), 'build', 'production')
    expect(config.build.assetsInlineLimit).toBe(0)
    expect(config.build.sourcemap).toBe('hidden')
    expect(config.resolve.dedupe).toEqual(expect.arrayContaining(['react', 'react-dom', 'i18next', 'react-i18next', 'zustand']))
    expect(config.server.host).toBe('localhost')
    expect(config.server.strictPort).toBe(true)
  })

  it('serves the production policy from preview', async () => {
    const config = await resolveConfig(defineMinervaConfig({ connectSrc: ['https://api.example.com'] }), 'serve', 'production', 'production', true)
    expect(config.preview.headers?.['Content-Security-Policy']).toBe(contentSecurityPolicy({ connectSrc: ['https://api.example.com'] }))
  })

  it('passes the profile and the policy names on to both servers', async () => {
    const options = { profile: 'self-contained', trustedTypes: ['default'] } as const
    const preview = await resolveConfig(defineMinervaConfig(options), 'serve', 'production', 'production', true)
    expect(preview.preview.headers).toEqual(securityHeaders({ ...options, mode: 'preview' }))
    const dev = await resolveConfig(defineMinervaConfig(options), 'serve', 'development')
    expect(dev.server.headers?.['Content-Security-Policy']).toMatch(/worker-src 'none'.*trusted-types default$/)
  })

  it('throws at once on an extra origin in the self-contained profile', () => {
    expect(() => defineMinervaConfig({ profile: 'self-contained', connectSrc: ['https://api.example.com'] })).toThrow(/Use the profile 'app'/)
  })

  it('gives the dev server a fresh nonce on each start', async () => {
    const first = await resolveConfig(defineMinervaConfig(), 'serve', 'development')
    const second = await resolveConfig(defineMinervaConfig(), 'serve', 'development')
    const nonce = first.html?.cspNonce
    expect(nonce).toMatch(/^[A-Za-z0-9+/]{24}$/)
    expect(second.html?.cspNonce).not.toBe(nonce)
    const policy = String(first.server.headers?.['Content-Security-Policy'])
    expect(policy).toContain(`script-src 'self' 'nonce-${nonce}'`)
    expect(policy).toContain("connect-src 'self' ws://localhost:5173 ws://127.0.0.1:5173")
    expect(policy).toContain("require-trusted-types-for 'script'")
  })

  it('fails on a VITE_ variable that looks like a secret', async () => {
    vi.stubEnv('VITE_API_TOKEN', 'abc')
    await expect(resolveConfig(defineMinervaConfig(), 'build', 'production')).rejects.toThrow(/VITE_API_TOKEN would be built into the JavaScript/)
  })

  it('throws at once on an unsafe origin', () => {
    expect(() => defineMinervaConfig({ connectSrc: ['*'] })).toThrow(/connectSrc/)
  })

  it('warns when overrides weaken a setting, and still applies them', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const config = defineMinervaConfig({ overrides: { build: { assetsInlineLimit: 4096 } } })
    expect(config.build?.assetsInlineLimit).toBe(4096)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('build.assetsInlineLimit'))
  })
})
