import { describe, expect, it } from 'vitest'
import { fitsAccept } from './drop-zone.ts'

const file = (name: string, type = '') => ({ name, type })

describe('fitsAccept', () => {
  it.each([
    ['an ending', file('report.eml'), '.eml,.msg'],
    ['an ending in capitals', file('REPORT.EML'), '.eml'],
    ['an accept in capitals, with spaces', file('report.msg'), ' .EML , .MSG '],
    ['a type', file('report', 'message/rfc822'), 'message/rfc822'],
    ['a type in capitals', file('report', 'message/rfc822'), 'Message/RFC822'],
    ['a type with a parameter', file('a', 'text/plain;charset=utf-8'), 'text/plain'],
    ['a group of types', file('photo', 'image/png'), 'image/*'],
    ['an ending although the type is unknown', file('report.eml'), 'message/rfc822,.eml'],
    ['anything, if nothing is asked for', file('a.exe', 'application/x-msdownload'), ''],
    ['anything, if only commas are left', file('a.exe'), ' , '],
    ['anything for */*', file('a'), '*/*'],
  ])('takes %s', (_what, given, accept) => expect(fitsAccept(given, accept)).toBe(true))

  it.each([
    ['another ending', file('report.pdf', 'application/pdf'), '.eml,.msg'],
    ['an ending in the middle', file('report.eml.exe'), '.eml'],
    ['an ending without its dot', file('reporteml'), '.eml'],
    ['an ending that only looks last, with U+202E', file('report\u202Elme.exe'), '.eml'],
    ['a file without a type, if only a type is asked for', file('report.eml'), 'message/rfc822'],
    ['a type that only starts the same', file('a', 'imagex/png'), 'image/*'],
    ['another type of the group', file('a', 'image/png'), 'image/jpeg'],
  ])('refuses %s', (_what, given, accept) => expect(fitsAccept(given, accept)).toBe(false))
})
