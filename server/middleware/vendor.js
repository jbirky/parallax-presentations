// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The bundled libraries (/vendor). Each path names its version, so they never
// change. A file that isn't there is answered here: left to the server's error
// handler, it would be logged as a fault in the server.
const express = require('express')

const vendorFiles = dir => [
  express.static(dir, { immutable: true, maxAge: '1y' }),
  (req, res) => res.status(404).end(),
]

module.exports = { vendorFiles }
