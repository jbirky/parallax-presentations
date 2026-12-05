// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// A short id for each request, sent back as X-Request-Id and put at the
// start of every console.error and console.warn line logged while handling
// it, so one request's lines can be found together in the server's logs. A
// response with a 5xx status logs its method, path (without the query
// string, which can hold tokens) and time under that id.

const crypto = require('crypto')
const { AsyncLocalStorage } = require('async_hooks')

const store = new AsyncLocalStorage()

const newRequestId = () => crypto.randomBytes(6).toString('hex')
const currentRequestId = () => store.getStore()?.id || null

let patched = false
function patchConsole() {
  if (patched) return
  patched = true
  for (const level of ['error', 'warn']) {
    const original = console[level].bind(console)
    console[level] = (...args) => {
      const id = currentRequestId()
      return id ? original(`[req ${id}]`, ...args) : original(...args)
    }
  }
}

function requestIdMiddleware() {
  patchConsole()
  return (req, res, next) => {
    const id = newRequestId()
    req.requestId = id
    res.setHeader('X-Request-Id', id)
    const started = Date.now()
    res.on('finish', () => {
      if (res.statusCode >= 500) {
        store.run({ id }, () => console.error(`${req.method} ${req.originalUrl.split('?')[0]} → ${res.statusCode} in ${Date.now() - started} ms`))
      }
    })
    store.run({ id }, next)
  }
}

module.exports = { requestIdMiddleware, currentRequestId, newRequestId }
