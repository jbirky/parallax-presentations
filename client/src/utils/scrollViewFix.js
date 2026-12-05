// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// reveal.js shows a deck on a phone (435 px wide or less) as its scroll view:
// the slides one under another, scrolled. Some of that is wrong (in 5.1, and
// 6.0.2 still), and this plugin puts it right. reveal.js gives a plugin its
// own controllers, the scroll view among them.
//
// - Each slide's range is its share of the whole scrolled height, but going
//   to a slide took that share of the height less one screen. It stopped
//   short, and the scroll snapped to the slide before: for Reveal.slide(), a
//   #/n link, a "go to slide" action and someone joining a live session.
// - The ranges are added up one by one, and over a long deck come to just
//   under 1, so at the very bottom no slide was the current one.
// - Starting in the scroll view writes the first slide's hash to the address
//   before the address is read, so a #/n link opened on the first slide.
// - It keeps its place in sessionStorage, which a sandboxed deck (every one
//   the server sends) can't read: the error stopped it as it started, and the
//   page stayed hidden.
//
// A string, not a function's source, so the editor's pages and the server's
// are the same.
export const SCROLL_VIEW_PLUGIN = `{
        id: 'parallax-scroll-view',
        init: function(deck) {
          var view = deck.scroll;
          if (!view || !view.scrollToSlide || !view.setTriggerRanges) return;
          // Only its place between visits is lost
          try { window.sessionStorage.getItem('reveal-scroll-top'); }
          catch (e) { view.storeScrollPosition = view.restoreScrollPosition = function() {}; }
          var toSlide = view.scrollToSlide, setRanges = view.setTriggerRanges;
          view.scrollToSlide = function(slide) {
            var trigger = this.active && this.getScrollTriggerBySlide(slide);
            // Not active yet: reveal.js calls this again once it is
            if (!trigger) return toSlide.call(this, slide);
            this.viewportElement.scrollTop = trigger.range[0] * this.viewportElement.scrollHeight;
          };
          // The address as it was opened, for reveal.js's first reading of it
          var link = window.location.hash, place = deck.location, readURL = place.readURL;
          place.readURL = function() {
            place.readURL = readURL;
            if (link && view.active) window.history.replaceState(null, '', link);
            readURL.call(place);
          };
          view.setTriggerRanges = function() {
            setRanges.call(this);
            var last = this.slideTriggers[this.slideTriggers.length - 1];
            if (!last) return;
            last.range[1] = 1;
            var inner = last.page.scrollTriggers;
            if (inner.length) inner[inner.length - 1].range[1] = 1;
          };
        }
      }`
