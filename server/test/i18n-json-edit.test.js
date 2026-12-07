// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// scripts/i18n/json-edit.js: setting values in a catalog's text leaves the
// rest of the file as it was
const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { setPath } = require('../../scripts/i18n/json-edit')

const catalog = `{
  "_review": ["*"],
  "footer": {
    "privacy": "Privacidad",
    "fine": "© 2026"
  },
  "billing": { "label": "Periodo", "yearly": "Anual" },
  "list": ["a", "b"]
}
`

describe('json-edit', () => {
  it('replaces a value in place', () => {
    const out = setPath(catalog, ['footer', 'privacy'], 'Datenschutz')
    assert.equal(out, catalog.replace('"Privacidad"', '"Datenschutz"'))
  })

  it('adds a key after the sibling English puts before it, in the object’s own layout', () => {
    const out = setPath(catalog, ['footer', 'security'], 'Seguridad', ['privacy'])
    assert.equal(out, catalog.replace('"Privacidad",\n', '"Privacidad",\n    "security": "Seguridad",\n'))
    const oneLine = setPath(catalog, ['billing', 'monthly'], 'Mensual', ['label'])
    assert.ok(oneLine.includes('{ "label": "Periodo", "monthly": "Mensual", "yearly": "Anual" }'))
    assert.deepEqual(JSON.parse(oneLine).billing, { label: 'Periodo', monthly: 'Mensual', yearly: 'Anual' })
  })

  it('adds a key at the end when no sibling before it is there, and missing objects on the way', () => {
    const end = setPath(catalog, ['footer', 'new'], 'Nuevo')
    assert.ok(end.includes('"fine": "© 2026",\n    "new": "Nuevo"\n  }'))
    const nested = setPath(catalog, ['site', 'chrome', 'security'], 'Seguridad')
    assert.deepEqual(JSON.parse(nested).site, { chrome: { security: 'Seguridad' } })
    assert.ok(nested.startsWith(catalog.slice(0, catalog.lastIndexOf('\n}'))))
  })

  it('writes lists, and keeps characters as they are', () => {
    const out = setPath(catalog, ['list'], ['أ', 'ب'])
    assert.ok(out.includes('"list": ["أ","ب"]'))
    assert.deepEqual(JSON.parse(out).list, ['أ', 'ب'])
  })

  it('fills an empty object', () => {
    assert.deepEqual(JSON.parse(setPath('{\n  "a": {}\n}\n', ['a', 'b'], 'x')), { a: { b: 'x' } })
  })
})
