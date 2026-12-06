# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC

"""Screenshots for the landing page's Tutorials tab.

Builds the app as the hosted site has it (vite.capture.mjs), opens it in a
headless Chromium with /api answered in memory (harness.py), and does each
tutorial's steps in the real editor, taking a screenshot where the tutorial
shows one. Writes:

  client/public/tutorials/<tutorial>/<shot>.webp
  client/src/tutorials/shots.json   size and pins of each shot

and with --lang, the editor in another language:

  client/public/tutorials/<lang>/<tutorial>/<shot>.webp
  client/src/tutorials/shots.<lang>.json

A pin is a box on a shot, in percent of its width and height, that the
tutorial numbers and explains (client/src/tutorials/catalog.js names them).

  python3 scripts/tutorials/capture.py              every tutorial
  python3 scripts/tutorials/capture.py first-talk   one of them
  python3 scripts/tutorials/capture.py --lang en,de --lang ar
  python3 scripts/tutorials/capture.py --build-dir <dir> --skip-build

The steps run once, in English (tutorials.py finds things by their English
words); at each shot the page switches to each other language in place
(the capture build's window.__parallaxLocale, client/src/i18n/index.jsx),
is shot with its pins measured on the same elements, and switches back. A
shot that can't be taken in a language (a page without the app, as the
phones') is left out of its manifest, and the tab shows the English one.
In a right-to-left language the editor's chrome is mirrored, so a clip
given as numbers is mirrored too; pins given as numbers are not (they're
measured on slides, which stay left to right).

Needs Python Playwright with its Chromium, and Pillow with WebP.
"""

import argparse
import io
import json
import os
import pathlib
import subprocess
import sys
import tempfile

from PIL import Image

from harness import Harness, ORIGIN
import tutorials

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / 'client' / 'public' / 'tutorials'
# Pictures of the editor for the landing page, kept out of the tutorials' manifest
LANDING = ROOT / 'client' / 'public' / 'landing'
MANIFEST = ROOT / 'client' / 'src' / 'tutorials' / 'shots.json'
LOCALES = ROOT / 'client' / 'src' / 'i18n' / 'locales'
# Right to left, as LANGUAGES in client/src/i18n/index.jsx marks them
RTL = {'ar'}

WIDTH, HEIGHT, SCALE = 1440, 900, 2


def out_dir(lang):
    return OUT if lang == 'en' else OUT / lang


def manifest_path(lang):
    return MANIFEST if lang == 'en' else MANIFEST.with_name(f'shots.{lang}.json')


def build(out_dir):
    env = {**os.environ, 'VITE_PARALLAX_MODE': 'cloud', 'VITE_CLERK_PUBLISHABLE_KEY': 'pk_capture'}
    subprocess.run(['node', '../node_modules/vite/bin/vite.js', 'build', '-c', str(HERE / 'vite.capture.mjs'),
                    '--outDir', str(out_dir), '--emptyOutDir', '--logLevel', 'warn'],
                   cwd=ROOT / 'client', env=env, check=True)


def is_box(target):
    return isinstance(target, (tuple, list)) and len(target) == 4 and all(isinstance(v, (int, float)) for v in target)


# Where an element sits in its document, for finding it again when the app
# draws it anew in the other language
PATH_OF = """el => {
  const parts = []
  for (let n = el; n && n.parentElement; n = n.parentElement) {
    let i = 1
    for (let s = n.previousElementSibling; s; s = s.previousElementSibling) i++
    parts.unshift(`${n.tagName.toLowerCase()}:nth-child(${i})`)
  }
  return parts.length ? `html > ${parts.join(' > ')}` : 'html'
}"""


class Held:
    """An element found by its English words, kept through a change of language: by its handle while the
    app keeps the element, else by its place in the page."""

    def __init__(self, locator):
        self.handle = locator.element_handle(timeout=3000)
        if self.handle is None:
            raise RuntimeError(f'nothing found: {locator}')
        self.frame = self.handle.owner_frame()
        self.path = self.handle.evaluate(PATH_OF)

    def now(self):
        if self.handle.evaluate('el => el.isConnected'):
            return self.handle
        again = self.frame.query_selector(self.path) if self.frame else None
        if again is None:
            raise RuntimeError(f'gone after the change of language: {self.path}')
        return again

    def is_visible(self):
        return self.now().is_visible()

    def bounding_box(self):
        return self.now().bounding_box()

    def __str__(self):
        return self.path


def handles(target):
    """A target held by its elements (a locator finds them by their English words, which change)."""
    if target is None or is_box(target):
        return target
    if isinstance(target, list):
        return [handles(t) for t in target]
    return Held(target)


def box_of(page, target):
    """A target's box in CSS pixels: a locator or element handle, a list of them, or (x, y, w, h)."""
    if is_box(target):
        return tuple(target)
    targets = target if isinstance(target, list) else [target]
    boxes = []
    for t in targets:
        if not t.is_visible():
            raise RuntimeError(f'not on screen: {t}')
        b = t.bounding_box()
        if not b:
            raise RuntimeError(f'nothing to measure: {t}')
        boxes.append((b['x'], b['y'], b['x'] + b['width'], b['y'] + b['height']))
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    return (x0, y0, x1 - x0, y1 - y0)


def set_language(page, code):
    """Switches the app on the page to a language in place, and waits for its words."""
    if not page.evaluate('() => typeof window.__parallaxLocale === "function"'):
        raise RuntimeError('no language switch on this page (not the app, or not a capture build)')
    page.evaluate('c => window.__parallaxLocale(c)', code)
    page.wait_for_function('c => document.documentElement.dataset.i18nReady === c', arg=code, timeout=10000)
    page.evaluate('() => document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))')
    page.wait_for_timeout(450)
    settle(page, code)


def saving_words(lang):
    """The editor's "Saving..." in a language (editor.save.saving), English where it has none."""
    for code in (lang, 'en'):
        try:
            return json.loads((LOCALES / code / 'editor.json').read_text())['save']['saving']
        except (OSError, KeyError, ValueError):
            pass
    return 'Saving...'


def settle(page, lang):
    """Waits for the editor's save status to settle."""
    saving = page.get_by_text(saving_words(lang), exact=True)
    if saving.count():
        saving.first.wait_for(state='hidden', timeout=5000)


class Shooter:
    def __init__(self, harness, page, tutorial, manifests, langs=('en',)):
        self.h = harness
        self.page = page
        self.tutorial = tutorial
        # {lang: {"<tutorial>/<shot>": {w, h, pins}}}
        self.manifests = manifests
        self.langs = list(langs)
        self.missed = []

    def picture(self, name, clip=None):
        """Saves the page (or clip) as client/public/landing/[<lang>/]<name>.webp, in each language asked
        for, with no pins and no entry in the tutorials' manifest."""
        self.shot(name, clip, landing=True)

    def shot(self, name, clip=None, pins=(), pad=0, min_width=0, landing=False):
        """Saves the page (or the box round clip, padded) as <tutorial>/<name>.webp, with pins: [(id, target)],
        in each language asked for."""
        page = self.page
        page.wait_for_timeout(250)
        settle(page, 'en')
        if 'en' in self.langs:
            self.take(name, clip, pins, pad, min_width, 'en', landing)
        others = [lang for lang in self.langs if lang != 'en']
        if not others:
            return
        try:
            held_clip, held_pins = handles(clip), [(i, handles(t)) for i, t in pins]
        except Exception as e:
            for lang in others:
                self.miss(lang, name, e)
            return
        for lang in others:
            try:
                set_language(page, lang)
                self.take(name, held_clip, held_pins, pad, min_width, lang, landing)
            except Exception as e:
                self.miss(lang, name, e)
            finally:
                try:
                    set_language(page, 'en')
                except Exception:
                    pass

    def miss(self, lang, name, why):
        self.missed.append((lang, f'{self.tutorial}/{name}', str(why).splitlines()[0][:160]))
        print(f'  {lang}/{self.tutorial}/{name}  not taken: {str(why).splitlines()[0][:160]}')

    def take(self, name, clip, pins, pad, min_width, lang, landing=False):
        page = self.page
        vw, vh = page.viewport_size['width'], page.viewport_size['height']
        if clip is None:
            x, y, w, h = 0, 0, vw, vh
        else:
            x, y, w, h = box_of(page, clip)
            if is_box(clip) and lang in RTL:
                # The chrome's mirrored, so is a clip given in numbers
                x = vw - x - w
            x, y, w, h = x - pad, y - pad, w + 2 * pad, h + 2 * pad
            if w < min_width:
                x, w = x - (min_width - w) / 2, min_width
            x, y = max(0, x), max(0, y)
            w, h = min(w, vw - x), min(h, vh - y)
        x, y, w, h = round(x), round(y), round(w), round(h)
        png = page.screenshot(clip={'x': x, 'y': y, 'width': w, 'height': h}, animations='disabled', caret='hide')
        out = (LANDING if lang == 'en' else LANDING / lang) / f'{name}.webp' if landing else out_dir(lang) / self.tutorial / f'{name}.webp'
        out.parent.mkdir(parents=True, exist_ok=True)
        Image.open(io.BytesIO(png)).convert('RGB').save(out, 'WEBP', quality=86, method=6)
        if landing:
            print(f'  {out.relative_to(ROOT)}  {w}x{h}  {out.stat().st_size // 1024} KB')
            return
        placed = {}
        for pin_id, target in pins:
            px, py, pw, ph = box_of(page, target)
            placed[pin_id] = [round((px - x) / w * 100, 2), round((py - y) / h * 100, 2),
                              round(pw / w * 100, 2), round(ph / h * 100, 2)]
        self.manifests[lang][f'{self.tutorial}/{name}'] = {'w': w, 'h': h, 'pins': placed}
        where = self.tutorial if lang == 'en' else f'{lang}/{self.tutorial}'
        print(f'  {where}/{name}  {w}x{h}  {out.stat().st_size // 1024} KB  pins: {", ".join(placed) or "none"}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('only', nargs='*', help='tutorials to capture (default: all)')
    ap.add_argument('--build-dir', help='where the capture build goes (default: a temporary folder)')
    ap.add_argument('--skip-build', action='store_true', help='use the build already in --build-dir')
    ap.add_argument('--lang', action='append', help='languages to shoot the editor in: repeat, or a comma list (default: en)')
    args = ap.parse_args()

    langs = list(dict.fromkeys(c.strip() for v in (args.lang or ['en']) for c in v.split(',') if c.strip()))
    known = sorted(p.name for p in LOCALES.iterdir() if p.is_dir())
    bad = [c for c in langs if c not in known]
    if bad:
        sys.exit(f'unknown language: {", ".join(bad)} (have {", ".join(known)})')

    names = args.only or list(tutorials.TUTORIALS)
    unknown = [n for n in names if n not in tutorials.TUTORIALS]
    if unknown:
        sys.exit(f'unknown tutorial: {", ".join(unknown)} (have {", ".join(tutorials.TUTORIALS)})')

    build_dir = pathlib.Path(args.build_dir or tempfile.mkdtemp(prefix='parallax-capture-'))
    if not args.skip_build:
        print(f'building into {build_dir}')
        build(build_dir)

    manifests = {lang: json.loads(manifest_path(lang).read_text()) if manifest_path(lang).exists() else {} for lang in langs}
    missed = []
    for name in names:
        print(name)
        # The shots this run takes replace the tutorial's old ones
        for lang in langs:
            manifests[lang] = {k: v for k, v in manifests[lang].items() if not k.startswith(f'{name}/')}
            folder = out_dir(lang) / name
            for old in folder.glob('*.webp') if folder.exists() else []:
                old.unlink()
        harness = Harness(build_dir)
        storage = {'parallax-getting-started': json.dumps({'dismissed': True}), 'parallax-deck-count': '4'}
        with harness.run(WIDTH, HEIGHT, SCALE, storage=storage) as page:
            shooter = Shooter(harness, page, name, manifests, langs)
            tutorials.TUTORIALS[name](shooter)
            missed += shooter.missed
    for lang in langs:
        path = manifest_path(lang)
        path.parent.mkdir(parents=True, exist_ok=True)
        # A line a shot, so a recapture's diff shows which moved
        lines = [f' {json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(manifests[lang].items())]
        path.write_text('{\n' + ',\n'.join(lines) + '\n}\n')
        print(f'wrote {path.relative_to(ROOT)}')
    if missed:
        print(f'{len(missed)} shots not taken (the tab shows the English ones):')
        for lang, shot, why in missed:
            print(f'  {lang} {shot}: {why}')


if __name__ == '__main__':
    main()
