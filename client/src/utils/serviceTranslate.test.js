// @vitest-environment happy-dom
// Translating with a service in batches: text boxes piece by piece with math
// left alone, little languages skipped, batches within the limits, and a
// failed request ending the run with what was done kept
import { describe, it, expect, vi } from 'vitest'
import { translateSegmentsWithService } from './serviceTranslate'

const seg = (id, kind, source) => ({ id, kind, source })
const upper = vi.fn(async texts => texts.map(t => t.toUpperCase()))

describe('translateSegmentsWithService', () => {
  it('translates plain texts and a text box’s text nodes in one request, keeping math, citations and spaces', async () => {
    upper.mockClear()
    const segs = [
      seg('a', 'plain', 'Hello'),
      seg('b', 'html', '<p>Mass <span data-math-latex="m">m</span> of a <strong>star</strong> <span data-cite="k">[1]</span></p>'),
      seg('c', 'dsl', 'title: Sales'),
    ]
    const onEach = vi.fn()
    const { results, skipped, failed, error } = await translateSegmentsWithService(segs, upper, { onEach })
    expect(upper).toHaveBeenCalledTimes(1)
    expect(upper.mock.calls[0][0]).toEqual(['Hello', 'Mass', 'of a', 'star'])
    expect(results.map(r => r.text)).toEqual(['HELLO', '<p>MASS <span data-math-latex="m">m</span> OF A <strong>STAR</strong> <span data-cite="k">[1]</span></p>'])
    expect(results.map(r => r.seg.id)).toEqual(['a', 'b'])
    expect({ skipped, failed, error }).toEqual({ skipped: 1, failed: [], error: null })
    expect(onEach).toHaveBeenLastCalledWith(2, 2)
  })

  it('splits requests by count and by characters, a text box across two if need be', async () => {
    const call = vi.fn(async texts => texts.map(t => `[${t}]`))
    const segs = [seg('a', 'plain', 'aaaa'), seg('b', 'html', '<p>bb <em>cc</em></p>'), seg('c', 'plain', 'dd')]
    const { results } = await translateSegmentsWithService(segs, call, { batchTexts: 2, batchChars: 6 })
    expect(call.mock.calls.map(c => c[0])).toEqual([['aaaa', 'bb'], ['cc', 'dd']])
    expect(results.map(r => r.text)).toEqual(['[aaaa]', '<p>[bb] <em>[cc]</em></p>', '[dd]'])
  })

  it('refuses a text too long for one request and goes on with the rest', async () => {
    const call = vi.fn(async texts => texts)
    const { results, failed } = await translateSegmentsWithService([seg('a', 'plain', 'x'.repeat(10)), seg('b', 'plain', 'ok')], call, { batchChars: 5 })
    expect(results.map(r => r.seg.id)).toEqual(['b'])
    expect(failed).toEqual([{ seg: expect.objectContaining({ id: 'a' }), reason: expect.stringMatching(/too long/) }])
  })

  it('keeps what was done when a request fails, and lists the rest as not done with the reason', async () => {
    const call = vi.fn()
      .mockResolvedValueOnce(['A'])
      .mockRejectedValueOnce(new Error('Your DeepL quota is used up for now.'))
    const segs = [seg('a', 'plain', 'a'), seg('b', 'plain', 'b'), seg('c', 'plain', 'c')]
    const { results, failed, error } = await translateSegmentsWithService(segs, call, { batchTexts: 1 })
    expect(call).toHaveBeenCalledTimes(2)
    expect(results).toEqual([{ seg: segs[0], text: 'A' }])
    expect(error).toBe('Your DeepL quota is used up for now.')
    expect(failed.map(f => f.seg.id)).toEqual(['b', 'c'])
  })

  it('stops between requests when asked', async () => {
    let stop = false
    const call = vi.fn(async texts => { stop = true; return texts })
    const { results } = await translateSegmentsWithService([seg('a', 'plain', 'a'), seg('b', 'plain', 'b')], call, { batchTexts: 1, shouldStop: () => stop })
    expect(call).toHaveBeenCalledTimes(1)
    expect(results.map(r => r.seg.id)).toEqual(['a'])
  })

  it('takes a text box with only math as it is, without a request', async () => {
    const call = vi.fn()
    const html = '<p><span data-math-latex="x">x</span></p>'
    const { results } = await translateSegmentsWithService([seg('a', 'html', html)], call)
    expect(call).not.toHaveBeenCalled()
    expect(results[0].text).toBe(html)
  })
})
