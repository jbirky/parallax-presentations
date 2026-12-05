// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

import { api } from '../utils/api'

class DatasetManager {
  constructor() {
    this._cache = new Map()
    this._meta = new Map()
    this._listeners = new Map()
    this._ready = Promise.resolve([])
  }

  async loadForPresentation(presentationId) {
    this._presentationId = presentationId
    const datasets = await api.getPresentationDatasets(presentationId)
    if (this._presentationId !== presentationId) return datasets
    this._meta.clear()
    for (const ds of datasets) {
      const key = ds.alias || ds.name
      this._meta.set(key, ds)
    }
    return datasets
  }

  // The deck being edited (null: none): its linked datasets are read, what
  // was loaded before is forgotten, and every listener is told once they're in
  setPresentation(presentationId) {
    if ((presentationId || null) === this._presentationId) return this._ready
    return this._open(presentationId)
  }

  // The deck's datasets again, after they changed (new rows, steps or links)
  reload() {
    return this._open(this._presentationId)
  }

  _open(presentationId) {
    this._cache.clear()
    this._meta.clear()
    this._presentationId = presentationId || null
    this._ready = presentationId ? this.loadForPresentation(presentationId).catch(() => []) : Promise.resolve([])
    this._ready.then(() => { for (const name of this._listeners.keys()) this._notify(name) })
    return this._ready
  }

  async load(name) {
    await this._ready
    if (this._cache.has(name)) return
    const meta = this._meta.get(name)
    if (!meta) throw new Error(`Dataset "${name}" not found. Did you link it to the presentation?`)
    const data = await this._read(meta)
    const columnIndex = {}
    const colNames = Object.keys(data.columns)
    colNames.forEach((c, i) => { columnIndex[c] = i })
    this._cache.set(name, { ...data, columnIndex, colNames })
  }

  async query(name, opts = {}) {
    await this._ready
    const meta = this._meta.get(name)
    if (!meta) throw new Error(`Dataset "${name}" not found`)

    if (this._cache.has(name) && !opts._forceServer) {
      return this._queryLocal(name, opts)
    }

    const params = {}
    if (opts.columns) params.columns = opts.columns.join(',')
    if (opts.limit) params.limit = opts.limit
    if (opts.offset) params.offset = opts.offset
    if (opts.orderBy) params.orderBy = typeof opts.orderBy === 'string' ? opts.orderBy : opts.orderBy.column
    if (opts.where) params.where = JSON.stringify(opts.where)
    return this._read(meta, params)
  }

  // Through the deck when there is one: its pinned version, its transforms,
  // and the owner's data for an editor who isn't the owner
  _read(meta, params = {}) {
    return this._presentationId
      ? api.getPresentationDatasetData(this._presentationId, meta.id, params)
      : api.getDatasetData(meta.id, params)
  }

  _queryLocal(name, opts) {
    const cached = this._cache.get(name)
    const selectedCols = opts.columns || cached.colNames
    const total = cached.totalRows
    const result = {}
    for (const col of selectedCols) {
      const arr = cached.columns[col]
      if (!arr) continue
      let values = [...arr]

      if (opts.offset) values = values.slice(opts.offset)
      if (opts.limit) values = values.slice(0, opts.limit)
      result[col] = values
    }
    return { columns: result, totalRows: total }
  }

  schema(name) {
    const meta = this._meta.get(name)
    return meta?.columns || null
  }

  list() {
    return Array.from(this._meta.values()).map(({ id, name, columns, rowCount, alias }) => ({
      id, name: alias || name, columns, rowCount,
    }))
  }

  onChange(name, callback) {
    if (!this._listeners.has(name)) this._listeners.set(name, new Set())
    this._listeners.get(name).add(callback)
    return () => this._listeners.get(name)?.delete(callback)
  }

  _notify(name) {
    const cbs = this._listeners.get(name)
    if (cbs) cbs.forEach(cb => cb())
  }

  invalidate(name) {
    this._cache.delete(name)
    this._notify(name)
  }

  clear() {
    this._presentationId = null
    this._cache.clear()
    this._meta.clear()
    this._listeners.clear()
  }
}

const datasetManager = new DatasetManager()
export default datasetManager
