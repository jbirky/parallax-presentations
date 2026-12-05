// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// The card a click on a timeline's event opens, when the event has a picture
// or details. The editor's canvas (SlideCanvas) colors its card with
// paintTimelineCard; a presented deck carries both functions below in a script
// beside each such timeline, so neither uses anything from outside itself.

// The card's text is the timeline's text color, so it's light behind dark text
// and dark behind light. The browser works out the color, however it's written
// (hex, a name, var()…), and gives it back as rgb()
export function paintTimelineCard(card, textColor) {
  card.style.color = textColor
  const [r, g, b] = (getComputedStyle(card).color.match(/[\d.]+/g) || []).map(Number)
  const darkText = 0.299 * r + 0.587 * g + 0.114 * b < 140
  card.style.background = darkText ? 'rgba(255,255,255,0.96)' : 'rgba(0,0,0,0.75)'
  card.style.border = darkText ? '1px solid rgba(0,0,0,0.2)' : 'none'
}

// In a deck: opens an event's card on a click, and closes it on another. What
// an event says goes in as text, never as HTML
function timelineCardRuntime(box, data, paint) {
  const card = box.querySelector('.tl-overlay')
  const add = (parent, tag, css, text) => {
    const node = document.createElement(tag)
    node.style.cssText = css
    if (text) node.textContent = text
    parent.appendChild(node)
    return node
  }
  box.querySelectorAll('.tl-event').forEach(g => {
    g.addEventListener('click', e => {
      e.stopPropagation()
      const item = data.events[g.getAttribute('data-tl-item')]
      if (!item) return
      card.textContent = ''
      if (item.image) {
        const img = add(card, 'img', 'max-width:' + (item.detailedDescription ? '45%' : '80%') + ';max-height:85%;object-fit:contain;border-radius:6px;flex-shrink:0')
        img.src = item.image
        img.alt = item.label || ''
      }
      const body = add(card, 'div', 'flex:' + (item.image ? '1' : 'none') + ';max-width:' + (item.image ? '45%' : '80%') + ';overflow:auto;max-height:85%')
      const line = (text, css) => { if (text) add(body, 'div', 'color:inherit;' + css, text) }
      const size = data.fontSize
      line(item.label, 'font-weight:700;font-size:' + (size + 4) + 'px;margin-bottom:4px')
      line(item.date, 'opacity:0.5;font-size:' + (size - 1) + 'px;margin-bottom:8px')
      line(item.description, 'opacity:0.7;font-size:' + size + 'px;margin-bottom:8px')
      line(item.detailedDescription, 'opacity:0.85;font-size:' + (size + 1) + 'px;line-height:1.5;white-space:pre-wrap')
      paint(card, data.textColor)
      card.style.display = 'flex'
    })
  })
  card.addEventListener('click', e => {
    e.stopPropagation()
    card.style.display = 'none'
  })
}

// The card's markup and script, to sit beside a timeline's <svg>, whose
// events that open are <g class="tl-event" data-tl-item="n">, n counting
// through `events` ({ label, date, description, detailedDescription, image })
export function timelineCardHtml({ events, textColor, fontSize }) {
  // In a <script>: no "</script>" can come from the events
  const data = JSON.stringify({ events, textColor, fontSize }).replace(/</g, '\\u003c')
  return `<div class="tl-overlay" style="display:none;position:absolute;inset:0;border-radius:6px;z-index:10;cursor:pointer;padding:16px;align-items:center;justify-content:center;gap:16px"></div><script>(${timelineCardRuntime.toString()})(document.currentScript.parentElement,${data},${paintTimelineCard.toString()})<\/script>`
}
