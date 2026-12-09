// Which desktop apps may sync (services/app-version.js). Needs no database.

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { tooOld, before, minimumAppVersion } = require('../services/app-version')

describe('the oldest desktop app that syncs', () => {
  it('compares versions part by part', () => {
    assert.equal(before('1.3.0', '1.4.0'), true)
    assert.equal(before('1.10.0', '1.9.9'), false)
    assert.equal(before('1.4.0', '1.4.0'), false)
    assert.equal(before('2.0.0', '1.99.99'), false)
  })

  it('is 1.3.0 unless set, and takes an app that says nothing as 1.3.0', () => {
    assert.equal(minimumAppVersion({}), '1.3.0')
    assert.equal(minimumAppVersion({ PARALLAX_MIN_DESKTOP_VERSION: '1.5.2' }), '1.5.2')
    assert.equal(minimumAppVersion({ PARALLAX_MIN_DESKTOP_VERSION: 'soon' }), '1.3.0')
    assert.equal(tooOld(undefined, '1.3.0'), false)
    assert.equal(tooOld(undefined, '1.3.1'), true)
    assert.equal(tooOld(' 1.3.1 ', '1.3.1'), false)
    assert.equal(tooOld('1.3.1-beta', '1.3.1'), true)
  })
})
