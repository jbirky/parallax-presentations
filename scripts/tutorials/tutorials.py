# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC

"""Each tutorial's steps, done in the editor, with the shots it shows.

A function per tutorial takes a capture.Shooter (s.page, s.h, s.shot) and
names its shots and pins as client/src/tutorials/catalog.js does.
"""

import json
import pathlib
import re
import subprocess

from harness import ORIGIN, ME, tile

TALK = 'Dark matter in ten minutes'


# ── The editor, as a person uses it ───────────────────────────────────────

def new_deck(page, title, theme=None, create=True):
    page.goto(f'{ORIGIN}/dashboard')
    page.get_by_role('button', name='New Presentation').last.click()
    page.get_by_placeholder('My Presentation').fill(title)
    if theme:
        page.get_by_text(theme, exact=True).click()
    if create:
        page.get_by_role('button', name='Create').click()
        wait_editor(page)


def wait_editor(page):
    page.get_by_role('button', name='Present', exact=True).first.wait_for(timeout=30000)
    page.wait_for_timeout(1000)


def layouts_button(page):
    """The ▾ beside the toolbar's New slide."""
    return page.locator('button[aria-label="New slide from a layout"]:not(.add-slide-btn)').first


def open_layouts(page):
    layouts_button(page).click()
    page.get_by_text('Title and Content', exact=True).first.wait_for()
    page.wait_for_timeout(300)


def add_layout(page, name):
    open_layouts(page)
    page.get_by_text(name, exact=True).first.click()
    page.wait_for_timeout(600)


def fill(page, placeholder, *lines, leave=True):
    """Types into a layout's placeholder, a line at a time."""
    page.get_by_text(placeholder).first.dblclick()
    page.wait_for_timeout(200)
    for i, line in enumerate(lines):
        if i:
            page.keyboard.press('Enter')
        page.keyboard.type(line, delay=4)
    if leave:
        done(page)


def done(page):
    page.keyboard.press('Escape')
    page.keyboard.press('Escape')
    page.wait_for_timeout(300)


def on_slide(page, text):
    """Text on the slide being edited, not its thumbnail."""
    return page.locator('.slide-canvas').get_by_text(text, exact=False).first


def go_slide(page, n):
    """Shows slide n (from 1), from the Slides panel."""
    page.locator('.slide-list .slide-item').nth(n - 1).click()
    page.wait_for_timeout(400)


def menu(page, top, item):
    page.get_by_role('menubar').get_by_text(top, exact=True).click()
    page.wait_for_timeout(200)
    page.get_by_role('menu').get_by_text(item, exact=False).first.click()
    page.wait_for_timeout(300)


# ── Your first talk ────────────────────────────────────────────────────────

def first_talk(s):
    page = s.page

    # Start a presentation, with a title and a theme
    new_deck(page, TALK, theme='Kourou', create=False)
    dialog = [page.get_by_role('heading', name='New Presentation'), page.get_by_role('button', name='Create')]
    s.shot('new-deck', clip=dialog, pad=26, pins=[
        ('title', page.get_by_placeholder('My Presentation')),
        ('theme', page.get_by_text('Kourou', exact=True).locator('xpath=..')),
        ('create', page.get_by_role('button', name='Create')),
    ])
    page.get_by_role('button', name='Create').click()
    wait_editor(page)

    # Slides from layouts
    add_layout(page, 'Title Slide')
    fill(page, 'Click to add title', TALK)
    fill(page, 'Click to add subtitle', 'Journal club · November 2026')
    open_layouts(page)
    s.shot('layouts', clip=[layouts_button(page), page.get_by_text('Typographic systems', exact=True),
                            page.get_by_text('Big Number', exact=True)], pad=24, pins=[
        ('arrow', layouts_button(page)),
        ('title-content', page.get_by_text('Title and Content', exact=True).first.locator('xpath=..')),
        ('typographic', page.get_by_text('Typographic systems', exact=True)),
    ])
    page.get_by_text('Title and Content', exact=True).first.click()
    page.wait_for_timeout(600)

    # Typing into placeholders, with math from the text toolbar
    fill(page, 'Click to add title', 'Galaxies spin too fast')
    fill(page, 'Click to add text', 'Outer stars orbit as fast as inner ones', 'Visible mass predicts ', leave=False)
    page.once('dialog', lambda d: d.accept('v(r) = \\sqrt{G\\,M(r)/r}'))
    sigma = page.get_by_title('Insert inline math ($…$)')
    sigma.click()
    page.keyboard.type(', which falls with radius', delay=4)
    page.wait_for_timeout(300)
    box = page.locator('.ProseMirror').first
    s.shot('type', clip=(200, 46, 1000, 724), pins=[
        ('box', box),
        ('sigma', sigma),
        ('math', page.locator('.ProseMirror .math-node').first),
    ])
    done(page)

    # More slides, for the outline
    for title in ('Two clues, forty years apart', 'How much of the matter is dark?', 'Lensing sees it too', 'Questions'):
        add_layout(page, 'Title and Content')
        fill(page, 'Click to add title', title)

    # The outline: sections, minutes and notes
    page.get_by_role('tab', name='Outline').click()
    page.wait_for_timeout(600)
    for n, minutes in enumerate([1, 2, 2.5, 2, 2, 0.5], start=1):
        page.get_by_label(f'Minutes for slide {n}').fill(str(minutes))
    length = page.get_by_label('Talk length in minutes')
    length.fill('10')
    notes = page.locator('[data-ph="Add a note"]')
    # Last first, as a filled note's blank line goes from the list
    for i, text in [(3, 'Planck: about 84% of matter is dark'), (2, 'Zwicky, 1933: Coma’s galaxies'), (0, 'Open on the puzzle')]:
        notes.nth(i).click()
        page.keyboard.type(text, delay=4)
    page.locator('body').click(position={'x': 700, 'y': 880})
    page.wait_for_timeout(400)
    panel = page.get_by_role('list', name='Outline')
    s.shot('outline', clip=(0, 46, 600, 520), pins=[
        ('tab', page.get_by_role('tab', name='Outline')),
        ('length', length),
        ('minutes', page.get_by_label('Minutes for slide 3')),
        ('note', page.get_by_text('Zwicky, 1933: Coma’s galaxies')),
    ])

    # The theme, any time
    page.get_by_role('tab', name='Slides').click()
    page.wait_for_timeout(300)
    go_slide(page, 2)
    page.get_by_role('button', name='Theme', exact=True).first.click()
    page.wait_for_timeout(900)
    s.shot('theme', clip=(200, 46, 1240, 854), pins=[
        ('button', page.get_by_role('button', name='Theme', exact=True).first),
        ('custom', page.get_by_text('Customize colors')),
        ('mine', page.get_by_text('My themes', exact=False).first),
    ])
    page.get_by_role('button', name='Theme', exact=True).first.click()
    page.wait_for_timeout(400)

    # Speaker notes, and the ways to present
    go_slide(page, 1)
    page.locator('.notes-strip-empty').click()
    page.keyboard.type('Start with the puzzle. Ask who has seen a rotation curve.', delay=4)
    page.wait_for_timeout(300)
    page.get_by_title('Present options').click()
    page.wait_for_timeout(400)
    s.shot('present', pins=[
        ('notes', page.get_by_text('Start with the puzzle.').first),
        ('presenter', page.get_by_text('Presenter Mode', exact=True)),
        ('practice', page.get_by_text('Practice Talk', exact=True)),
        ('live', page.get_by_text('Live Present', exact=True)),
    ])
    with page.expect_popup() as popped:
        page.get_by_text('Presenter Mode', exact=True).click()
    win = popped.value
    win.wait_for_load_state()
    win.wait_for_timeout(2500)
    s.page = win
    s.shot('speaker-view', pins=[
        ('notes', [win.get_by_text(re.compile(r'^speaker notes$', re.I)), win.get_by_text('Start with the puzzle.', exact=False).first]),
        ('timer', win.get_by_text('Next →').locator('xpath=..')),
        ('upcoming', win.get_by_text(re.compile(r'^upcoming slides$', re.I))),
    ])
    s.page = page
    win.close()


# ── Cite your sources ──────────────────────────────────────────────────────

BIBTEX = r"""@article{rubin1970,
  author = {Rubin, Vera C. and Ford, W. Kent, Jr.},
  title = {Rotation of the Andromeda Nebula from a Spectroscopic Survey of Emission Regions},
  journal = {The Astrophysical Journal},
  year = {1970}, volume = {159}, pages = {379},
  doi = {10.1086/150317}
}
@article{zwicky1933,
  author = {Zwicky, Fritz},
  title = {Die Rotverschiebung von extragalaktischen Nebeln},
  journal = {Helvetica Physica Acta},
  year = {1933}, volume = {6}, pages = {110--127}
}
@article{planck2020,
  author = {{Planck Collaboration}},
  title = {Planck 2018 results. VI. Cosmological parameters},
  journal = {Astronomy \& Astrophysics},
  year = {2020}, volume = {641}, pages = {A6},
  doi = {10.1051/0004-6361/201833910}
}"""


def bibliography(page):
    menu(page, 'Tools', 'Citations and bibliography')
    page.get_by_role('button', name='Library', exact=True).wait_for()
    page.wait_for_timeout(400)


def close_bibliography(page):
    # The header's ×, not an entry's (which removes it)
    page.get_by_text('Bibliography', exact=True).locator('xpath=..').get_by_role('button').last.click()
    page.wait_for_timeout(300)


def modal_of(page, title):
    """The dialog holding a title, as a box: the child of its fixed overlay."""
    b = page.get_by_text(title, exact=True).first.evaluate("""el => {
      while (el.parentElement && getComputedStyle(el.parentElement).position !== 'fixed') el = el.parentElement
      const r = el.getBoundingClientRect()
      return [r.x, r.y, r.width, r.height]
    }""")
    return tuple(b)


def citations(s):
    page = s.page
    new_deck(page, TALK, theme='Kourou')
    add_layout(page, 'Title and Content')
    fill(page, 'Click to add title', 'Galaxies spin too fast')

    # Import a .bib, pasted
    bibliography(page)
    page.get_by_role('button', name='Import BibTeX', exact=True).click()
    page.wait_for_timeout(300)
    area = page.locator('textarea').first
    area.fill(BIBTEX)
    area.evaluate('el => { el.scrollTop = 0; el.setSelectionRange(0, 0) }')
    page.wait_for_timeout(300)
    dialog = modal_of(page, 'Bibliography')
    s.shot('import', clip=dialog, pad=0, pins=[
        ('tab', page.get_by_role('button', name='Import BibTeX', exact=True)),
        ('paste', area),
        ('import', page.get_by_role('button', name='Import Entries')),
        ('zotero', page.get_by_role('button', name='Zotero', exact=True)),
    ])
    page.get_by_role('button', name='Import Entries').click()
    page.wait_for_timeout(600)
    close_bibliography(page)


    # Cite at the cursor: with the cursor in the text, cite from the library
    fill(page, 'Click to add text', 'Outer stars orbit as fast as inner ones', 'Clusters hold more mass than we see', leave=False)
    bibliography(page)
    cites = page.get_by_role('button', name='Cite', exact=True)
    s.shot('library', clip=modal_of(page, 'Bibliography'), pins=[
        ('entry', page.get_by_text('Zwicky, 1933', exact=False).first),
        ('cite', cites.nth(1)),
        ('count', page.get_by_text('cited', exact=False).first),
    ])
    cites.nth(1).click()
    page.wait_for_timeout(400)
    close_bibliography(page)
    # Then the end of the first line
    on_slide(page, 'Outer stars orbit').dblclick()
    page.keyboard.press('Control+Home')
    page.keyboard.press('End')
    bibliography(page)
    page.get_by_role('button', name='Cite', exact=True).first.click()
    page.wait_for_timeout(400)
    close_bibliography(page)
    done(page)
    page.locator('body').click(position={'x': 700, 'y': 820})
    page.wait_for_timeout(500)
    markers = page.locator('.slide-canvas [data-cite]')
    s.shot('marker', clip=(200, 46, 1000, 724), pins=[
        ('marker', [markers.first, markers.last]),
    ])

    # The references slide, made for you
    ref = page.locator('.slide-thumbnail').filter(has_text='REF').first
    ref.click()
    page.wait_for_timeout(900)
    preview = page.get_by_text('Auto-generated', exact=True).locator('xpath=..')
    s.shot('references', clip=(0, 46, 1200, 724), pins=[
        ('thumb', ref),
        ('slide', preview),
        ('auto', page.get_by_text('Auto-generated', exact=True)),
    ])

    # Numbered or author and year
    bibliography(page)
    page.get_by_role('button', name='Settings', exact=True).last.click()
    page.wait_for_timeout(400)
    style = page.locator('select').filter(has=page.locator('option', has_text='Author')).first
    s.shot('style', clip=modal_of(page, 'Bibliography'), pins=[
        ('style', style),
        ('order', [page.get_by_text('Presentation order', exact=True), page.get_by_text('Alphabetical order', exact=True)]),
    ])



# ── Rehearse, present and share ────────────────────────────────────────────

SLIDES = [
    ('Title Slide', TALK, 'Journal club · November 2026', 1),
    ('Title and Content', 'Galaxies spin too fast', 'Outer stars orbit as fast as inner ones', 2),
    ('Title and Content', 'Two clues, forty years apart', 'Zwicky, 1933: the Coma cluster', 2.5),
    ('Title and Content', 'How much of the matter is dark?', 'About 84%, from the cosmic microwave background', 2),
    ('Title and Content', 'Lensing sees it too', 'Mass bends light whether it shines or not', 2),
    ('Title and Content', 'Questions', 'Thank you', 0.5),
]


def build_talk(page):
    """The sample talk: six slides with their minutes, and notes on the first."""
    new_deck(page, TALK, theme='Kourou')
    for layout, title, body, _ in SLIDES:
        add_layout(page, layout)
        fill(page, 'Click to add title', title)
        fill(page, 'Click to add subtitle' if layout == 'Title Slide' else 'Click to add text', body)
    page.get_by_role('tab', name='Outline').click()
    page.wait_for_timeout(400)
    for n, (*_, minutes) in enumerate(SLIDES, start=1):
        page.get_by_label(f'Minutes for slide {n}').fill(str(minutes))
    page.get_by_label('Talk length in minutes').fill('10')
    page.get_by_role('tab', name='Slides').click()
    page.wait_for_timeout(300)
    go_slide(page, 1)
    page.locator('.notes-strip-empty').click()
    page.keyboard.type('Start with the puzzle. Ask who has seen a rotation curve.', delay=4)
    page.locator('body').click(position={'x': 700, 'y': 160})
    page.wait_for_timeout(600)


def present_menu(page):
    page.get_by_title('Present options').click()
    page.wait_for_timeout(400)


def present_share(s):
    page = s.page
    # A repository already set up, as Sync › GitHub… keeps it
    s.h.extra['/api/github/config'] = {'owner': 'you', 'repo': 'talks', 'hasToken': True, 'pagesUrl': 'https://you.github.io/talks'}
    build_talk(page)

    # Practice Talk: a timed rehearsal in its own window
    present_menu(page)
    with page.expect_popup() as popped:
        page.get_by_text('Practice Talk', exact=True).click()
    win = popped.value
    win.wait_for_load_state()
    win.wait_for_timeout(2500)
    hud = next(f for f in win.frames if f.get_by_role('button', name='Finish').count())

    def spend(seconds, then_next=True):
        win.clock.fast_forward(seconds * 1000)
        win.wait_for_timeout(400)
        if then_next:
            win.keyboard.press('ArrowRight')
            win.wait_for_timeout(700)

    # A minute or two on each slide, a little over on some
    for seconds in (65, 140, 130):
        spend(seconds)
    spend(70, then_next=False)
    s.page = win
    s.shot('practice', pins=[
        ('slide', hud.get_by_text('Slide 4', exact=False).first.locator('xpath=..')),
        ('talk', hud.get_by_text('Talk', exact=True).first.locator('xpath=..')),
        ('finish', hud.get_by_role('button', name='Finish')),
    ])
    spend(80)
    spend(115)
    spend(45, then_next=False)
    hud.get_by_role('button', name='Finish').click()
    win.wait_for_timeout(1200)
    s.page = page
    win.close()
    page.wait_for_timeout(800)

    # The runs, kept with the talk
    menu(page, 'Tools', 'Practice runs')
    dialog = page.get_by_role('dialog', name='Practice runs')
    dialog.wait_for()
    s.shot('runs', clip=dialog, pins=[
        ('table', dialog.locator('table').first),
        ('use', dialog.get_by_role('button').filter(has_text='plan').first),
    ])
    page.keyboard.press('Escape')
    page.wait_for_timeout(300)
    if dialog.count() and dialog.is_visible():
        dialog.get_by_role('button').first.click()

    # A link anyone can open
    page.get_by_role('button', name='Share', exact=True).click()
    page.wait_for_timeout(300)
    page.get_by_text('Share link…', exact=True).click()
    page.wait_for_timeout(400)
    page.get_by_role('button', name='Enable Sharing').click()
    page.wait_for_timeout(500)
    s.shot('share', clip=modal_of(page, 'Share Presentation'), pad=0, pins=[
        ('link', page.locator('input[readonly]').first),
        ('stop', page.get_by_role('button', name='Disable Sharing')),
    ])
    page.keyboard.press('Escape')
    modal_close = page.get_by_text('Share Presentation', exact=True).locator('xpath=..').get_by_role('button')
    if modal_close.count():
        modal_close.first.click()
    page.wait_for_timeout(300)

    # Files to send, and the talk on GitHub
    page.get_by_role('menubar').get_by_text('File', exact=True).click()
    page.wait_for_timeout(200)
    page.get_by_role('menu').get_by_text('Export', exact=True).hover()
    page.wait_for_timeout(400)
    menus = page.get_by_role('menu')
    s.shot('export', clip=[page.get_by_role('menubar').get_by_text('File', exact=True), menus.last], pad=14, pins=[
        ('export', page.get_by_role('menu').get_by_text('Export', exact=True)),
        ('formats', [menus.last.get_by_text('PDF', exact=True), menus.last.get_by_text('Offline HTML', exact=True)]),
    ])
    page.keyboard.press('Escape')


    # Every push a commit, and a site on GitHub Pages
    page.get_by_role('button', name='Sync', exact=True).click()
    page.wait_for_timeout(300)
    page.get_by_text('GitHub…', exact=True).click()
    page.wait_for_timeout(500)
    message = page.get_by_placeholder(TALK, exact=False)
    message.fill('Add the lensing slide')
    push = page.get_by_role('button', name='Push to GitHub')
    s.shot('github', clip=modal_of(page, 'Save to GitHub'), pins=[
        ('repo', [page.get_by_placeholder('username or org'), page.get_by_placeholder('my-presentations')]),
        ('message', message),
        ('push', push),
    ])


# ── Make a theme your own ──────────────────────────────────────────────────

def theme_library(h):
    """/api/themes, kept in memory: what Save as theme adds, the list shows."""
    saved = []

    def themes(method, body):
        if method == 'POST':
            theme = {**(body or {}), 'id': f'theme-{len(saved) + 1}', 'version': 1,
                     'createdAt': '2026-11-29T12:00:00Z', 'updatedAt': '2026-11-29T12:00:00Z'}
            saved.append(theme)
            return theme
        return saved
    h.extra['/api/themes'] = themes


def themes_panel(page):
    return page.get_by_role('complementary', name='Themes')


def theme_tab(page, name):
    themes_panel(page).get_by_role('tab', name=name, exact=True).click()
    page.wait_for_timeout(500)


def custom_themes(s):
    page = s.page
    theme_library(s.h)
    new_deck(page, TALK, theme='Simple')
    add_layout(page, 'Title and Content')
    fill(page, 'Click to add title', 'Galaxies spin too fast')
    fill(page, 'Click to add text', 'Outer stars orbit as fast as inner ones', 'Visible mass predicts they should slow down', 'Something unseen holds them in')
    page.mouse.click(600, 110)
    page.get_by_role('button', name='Theme', exact=True).first.click()
    page.wait_for_timeout(700)
    panel = themes_panel(page)
    editor = (200, 46, 1240, 854)

    # The theme's own colors, changed for this deck
    custom = panel.get_by_text('Customize colors', exact=True)
    if not panel.locator('details.theme-customize[open]').count():
        custom.click()
        page.wait_for_timeout(300)
    for key, color in (('heading', '#1d3557'), ('accent', '#d1495b')):
        page.locator(f'#theme-color-{key}').fill(color)
        page.wait_for_timeout(200)
    page.wait_for_timeout(400)
    s.shot('colors', clip=editor, pins=[
        ('tabs', panel.get_by_role('tablist', name='Theme')),
        ('colors', [custom, panel.locator('.theme-colors')]),
        ('accent', page.locator('#theme-color-accent').locator('xpath=ancestor::div[contains(@class, "text-style-row")]')),
    ])

    # Sizes and fonts for every slide's text
    theme_tab(page, 'Text')
    selects = panel.locator('select')
    selects.nth(1).select_option(label='Bricolage Grotesque')
    page.wait_for_timeout(300)
    selects.nth(2).select_option(index=selects.nth(2).locator('option').count() - 1)
    page.wait_for_timeout(500)
    sizes = panel.get_by_text('Sizes', exact=True)
    fonts = panel.get_by_text('Fonts', exact=True)
    s.shot('text', clip=editor, pins=[
        ('specimen', panel.locator('.text-style-specimen')),
        ('sizes', [sizes, panel.locator('.text-style-row').last]),
        ('fonts', [fonts, selects.nth(2)]),
    ])

    # A stylesheet of the deck's own
    theme_tab(page, 'CSS')
    panel.get_by_role('button', name='Start from an example').click()
    page.wait_for_timeout(900)
    page.mouse.click(600, 110)
    page.wait_for_timeout(400)
    panel.get_by_text('What a rule can target', exact=True).click()
    page.wait_for_timeout(400)
    s.shot('css', clip=editor, pins=[
        ('css', panel.get_by_label('Theme CSS')),
        ('title', on_slide(page, 'Galaxies spin too fast')),
        ('hooks', panel.get_by_text('What a rule can target', exact=True)),
    ])

    # A rule for one layout: section headers on the accent color
    add_layout(page, 'Section Header')
    fill(page, 'Click to add title', 'Part two: lensing')
    page.mouse.click(600, 110)
    page.keyboard.press('Escape')
    page.wait_for_timeout(600)
    panel.get_by_label('Theme CSS').evaluate('el => { el.scrollTop = el.scrollHeight }')
    page.wait_for_timeout(300)
    s.shot('section', clip=editor, pins=[
        ('slide', page.locator('.slide-canvas').first),
        ('rule', panel.get_by_label('Theme CSS')),
    ])

    # Saved to My themes, for the next talk
    theme_tab(page, 'Colors')
    page.once('dialog', lambda d: d.accept('Dark matter'))
    panel.get_by_role('button', name='Save as theme').click()
    page.wait_for_timeout(800)
    lib = panel.get_by_role('region', name='My themes')
    s.shot('save', clip=editor, pins=[
        ('save', panel.get_by_role('button', name='Save as theme')),
        ('saved', lib.get_by_text('Dark matter', exact=True)),
        ('files', [panel.get_by_role('button', name='Import theme'), panel.get_by_role('button', name='Export this deck’s theme')]),
    ])


# ── Invite collaborators ───────────────────────────────────────────────────

OWNER = {'id': ME['id'], 'name': 'Alex Rivera', 'email': 'alex.rivera@example.org', 'avatarUrl': '', 'role': 'owner'}
SAM = {'id': 'user_sam', 'name': 'Sam Lee', 'email': 'sam.lee@example.org', 'avatarUrl': '', 'role': 'editor'}
MAYA = {'id': 'user_maya', 'name': 'Maya Chen', 'email': 'maya.chen@example.org', 'avatarUrl': '', 'role': 'editor'}
INVITE = '3f9a6c1e-8b2d-4e7a-a5c0-71d4e2b96f08'


def element_with(deck, text):
    """The slide and element whose text holds text, from a saved deck."""
    for slide in deck['slides']:
        for el in slide.get('elements') or []:
            if text in json.dumps(el.get('content', '')):
                return slide, el
    raise RuntimeError(f'no element with {text!r}')


SAMS = (('Group meeting, November 18', 'Preprint', '2026-11-18T10:00:00Z'),
        ('Thesis committee update', 'Lemma', '2026-11-12T16:30:00Z'))


def collaborators(s):
    page, h = s.page, s.h
    # Two talks of Sam's own, for their dashboard later on
    for title, theme, _ in SAMS:
        new_deck(page, title, theme=theme)
        add_layout(page, 'Title Slide')
        fill(page, 'Click to add title', title)
        fill(page, 'Click to add subtitle', SAM['name'])
        page.wait_for_timeout(2500)
    build_talk(page)
    by_title = {d.get('title'): d for d in h.decks.values()}
    deck = by_title[TALK]
    deck_id = deck['id']

    # Who edits it, and its invite link, as the server keeps them
    access = {'people': [OWNER], 'token': None}
    h.extra[f'/api/presentations/{deck_id}/collaborators'] = lambda method, body: {
        'role': 'owner', 'you': ME['id'], 'people': access['people'], 'inviteToken': access['token'],
        'teamId': None, 'teamRole': None, 'locked': False, 'lockedMessage': None}

    def invite(method, body):
        access['token'] = INVITE if method == 'POST' else None
        return {'inviteToken': access['token']}
    h.extra[f'/api/presentations/{deck_id}/invite'] = invite
    h.extra[f'/api/presentations/{deck_id}/ai-links'] = {'links': []}

    # Share › Editors…
    share = page.get_by_role('button', name='Share', exact=True)
    share.click()
    page.wait_for_timeout(300)
    editors = page.get_by_text('Editors…', exact=True)
    ai = page.get_by_text('AI collaborator link…', exact=True)
    s.shot('share-menu', clip=[share, ai, page.get_by_role('button', name='Present', exact=True)], pad=18, min_width=420, pins=[
        ('share', share),
        ('editors', editors.locator('xpath=..')),
        ('ai', ai.locator('xpath=..')),
    ])
    editors.click()
    page.wait_for_timeout(400)

    # The invite link
    page.get_by_role('button', name='Turn on invite link').click()
    page.wait_for_timeout(500)
    dialog = page.get_by_role('dialog', name='Editors')
    s.shot('invite-link', clip=dialog, pins=[
        ('link', dialog.get_by_label('Invite link')),
        ('copy', dialog.get_by_role('button', name='Copy')),
        ('new', dialog.get_by_role('button', name='New link')),
        ('off', dialog.get_by_role('button', name='Turn off link')),
    ])
    dialog.get_by_role('button', name='Close').click()
    page.wait_for_timeout(300)

    # Sam opens the link, signed in as themself
    h.extra[f'/api/invites/{INVITE}'] = {'title': TALK, 'ownerName': OWNER['name'], 'joined': False}
    h.extra[f'/api/invites/{INVITE}/accept'] = {'id': deck_id, 'title': TALK}
    page.evaluate("localStorage.setItem('tutorial-avatar', 'SL #0f9d58')")
    page.goto(f'{ORIGIN}/invite/{INVITE}')
    accept = page.get_by_role('button', name='Accept and open')
    accept.wait_for()
    page.wait_for_timeout(400)
    card = page.get_by_role('heading', level=1).locator('xpath=..')
    s.shot('accept', clip=card, pad=40, pins=[
        ('who', page.get_by_role('heading', level=1)),
        ('accept', accept),
    ])

    # On Sam's dashboard, beside presentations of their own
    sams = [{**tile(by_title[title]), 'updatedAt': when} for title, _, when in SAMS]
    alexs = {**tile(deck), 'role': 'editor', 'ownerName': OWNER['name'], 'updatedAt': '2026-11-20T15:05:00Z'}
    h.extra['/api/presentations'] = lambda method, body: sams + [alexs]
    page.goto(f'{ORIGIN}/dashboard')
    shared = page.get_by_text('Shared with you', exact=True).first
    shared.wait_for()
    page.wait_for_timeout(800)
    shared_card = page.locator('.presentation-card').filter(has_text='Owned by')
    mine = page.get_by_text('My presentations', exact=True).first
    mine.evaluate("el => el.scrollIntoView({ block: 'start' })")
    page.mouse.wheel(0, -40)
    page.wait_for_timeout(300)
    shared_card.hover()
    page.wait_for_timeout(300)
    s.shot('shared', clip=[mine, page.locator('.presentation-card').nth(1), shared_card], pad=24, pins=[
        ('section', shared),
        ('owner', shared_card.get_by_text('Owned by', exact=False)),
        ('leave', shared_card.get_by_title('Leave')),
    ])

    # Back to Alex, editing live with Sam, Maya and an AI
    del h.extra['/api/presentations']
    access['people'] = [OWNER, SAM, MAYA]
    page.evaluate("localStorage.removeItem('tutorial-avatar'); localStorage.setItem('tutorial-live', '1')")
    h.open_editor(page, deck_id)
    page.wait_for_function('() => typeof window.__tutorialPeers === "function"')
    slide, title = element_with(deck, 'Galaxies spin too fast')
    _, body = element_with(deck, 'Outer stars orbit')
    lensing, lens_title = element_with(deck, 'Lensing sees it too')
    page.evaluate('peers => window.__tutorialPeers(peers)', [
        {'clientId': 101, 'state': {'user': SAM['id'], 'slide': slide['id'], 'selected': [title['id']], 'editing': None}},
        {'clientId': 102, 'state': {'user': MAYA['id'], 'slide': slide['id'], 'selected': [body['id']], 'editing': body['id']}},
        {'clientId': 103, 'state': {'ai': {'link': 'link-claude', 'name': 'Claude'}, 'slide': lensing['id'], 'selected': [lens_title['id']]}},
    ])
    go_slide(page, deck['slides'].index(slide) + 1)
    page.locator('body').click(position={'x': 1300, 'y': 160})
    page.wait_for_timeout(800)
    canvas = page.locator('.slide-canvas')
    # Left of the panel on the right, and above the speaker notes
    s.shot('together', clip=(0, 0, 1190, 770), pins=[
        ('avatars', page.locator('.presence-avatars')),
        ('selected', canvas.locator(f'[data-element-id="{title["id"]}"]')),
        ('editing', canvas.get_by_text('Maya Chen is editing', exact=True)),
        ('dot', page.locator('.slide-list [role="img"][aria-label^="Here:"]').last),
    ])

    # Who edits it
    share.click()
    page.wait_for_timeout(300)
    page.get_by_text('Editors…', exact=True).click()
    page.wait_for_timeout(500)
    dialog = page.get_by_role('dialog', name='Editors')
    rows = dialog.locator('li')
    s.shot('people', clip=dialog, pins=[
        ('owner', rows.nth(0)),
        ('editor', rows.nth(1)),
        ('remove', dialog.get_by_role('button', name=f'Remove {SAM["name"]}')),
    ])
    dialog.get_by_role('button', name='Close').click()
    page.wait_for_timeout(300)

    # An AI collaborator link
    share.click()
    page.wait_for_timeout(300)
    page.get_by_text('AI collaborator link…', exact=True).click()
    dialog = page.get_by_role('dialog', name='AI collaborator links')
    dialog.wait_for()
    page.wait_for_timeout(400)
    s.shot('ai', clip=dialog, pins=[
        ('name', dialog.get_by_placeholder('Claude')),
        ('lasts', dialog.locator('select')),
        ('make', dialog.get_by_role('button', name='Make link')),
    ])


# ── Poll your audience ─────────────────────────────────────────────────────

POLL_TALK = 'Prices in the classroom'
CODE = 'k7m2qd'
REVIEW = 'ZpX0hrDk8Jt3mQy5VbW2sNaC'
FROST = ['It rises', 'It falls', 'It stays the same']
QUESTIONS = [('Does a price floor ever help buyers?', 7), ('What if one farm sets the price?', 4), ('How fast does a market reach that price?', 2)]
PAID = [3, 3.5, 4, 4, 4.5, 5, 5, 5, 5.5, 6, 6, 6, 6.5, 7, 7, 7.5, 8, 8.5, 9, 10]


def server_page(module):
    """A page the server draws itself (server/services/<module>.js), as it sends it."""
    root = pathlib.Path(__file__).resolve().parents[2]
    return subprocess.run(['node', '-e', f"process.stdout.write(require('./server/services/{module}')())"],
                          cwd=root, check=True, capture_output=True, text=True).stdout


def clearing(bids, asks):
    """The market's price, as server/services/live-sessions.js finds it."""
    b, a = sorted(bids, reverse=True), sorted(asks)
    q = 0
    while q < min(len(b), len(a)) and b[q] >= a[q]:
        q += 1
    low = max(a[q - 1], b[q] if q < len(b) else float('-inf'))
    high = min(b[q - 1], a[q] if q < len(a) else float('inf'))
    return q, round((low + high) / 2, 2)


def sample_market():
    values = [9.6, 8.9, 8.1, 7.4, 6.8, 6.1, 5.3, 4.6, 3.7, 2.9]
    costs = [1.4, 2.1, 2.8, 3.6, 4.2, 4.9, 5.7, 6.4, 7.5, 8.8]
    # Offers short of the true values and costs, enough to lose one trade
    bids = [8.9, 8.2, 7.1, 6.6, 6.0, 4.9, 4.7, 4.0, 3.2, 2.5]
    asks = [2.2, 2.9, 3.5, 4.4, 4.9, 5.6, 6.1, 7.0, 8.0, 9.3]
    trades, price = clearing(bids, asks)
    eq_trades, eq = clearing(values, costs)
    gains = sum(values[:trades]) - sum(costs[:trades])
    most = sum(values[:eq_trades]) - sum(costs[:eq_trades])
    return {'id': 'market', 'state': 'revealed', 'voters': 20, 'buyers': 10, 'sellers': 10, 'bids': bids, 'asks': asks,
            'price': price, 'trades': trades, 'buyerValues': values, 'sellerCosts': costs, 'eqPrice': eq, 'eqTrades': eq_trades,
            'efficiency': round(gains / most, 3)}


def poll_deck():
    def title(i, text):
        return {'id': f'title{i}', 'type': 'text', 'placeholder': 'title', 'sizeMode': 'shrink', 'x': 40, 'y': 28, 'width': 880,
                'height': 96, 'zIndex': 1, 'content': f'<h2>{text}</h2>'}

    def poll(el_id, **fields):
        return {'id': el_id, 'type': 'poll', 'x': 70, 'y': 140, 'width': 820, 'height': 370, 'zIndex': 2, 'fontSize': 24,
                'showResults': 'live', **fields}

    def slide(i, heading, *elements, layout='title-content'):
        return {'id': f's{i}', 'layout': layout, 'notes': '', 'elements': [title(i, heading), *elements]}

    graph = {'id': 'curve', 'type': 'graph', 'x': 80, 'y': 140, 'width': 800, 'height': 370, 'zIndex': 2, 'theme': 'light',
             'background': 'transparent', 'grid': True, 'axes': True, 'axisNumbers': True, 'equalScale': False, 'showSliders': False,
             'view': {'xMin': 0, 'xMax': 22, 'yMin': 0, 'yMax': 12}, 'xLabel': 'How many would pay at least this', 'yLabel': 'Price ($)',
             'expressions': [{'id': f'd{n}', 'text': '', 'color': '#2d70b3',
                              'data': {'dataset': 'poll:price', 'x': 'at_least', 'y': 'answer', 'mark': mark}} for n, mark in enumerate(['line', 'points'])]}
    return {
        'title': POLL_TALK, 'theme': 'equilibrium', 'transition': 'slide', 'slideWidth': 960, 'slideHeight': 540,
        'slides': [
            {'id': 's1', 'layout': 'title', 'notes': '', 'elements': [
                {'id': 'cover', 'type': 'text', 'placeholder': 'title', 'sizeMode': 'shrink', 'x': 60, 'y': 150, 'width': 840, 'height': 120, 'zIndex': 1, 'content': f'<h2 style="text-align:center">{POLL_TALK}</h2>'}]},
            slide(2, 'A frost hits the farms', poll('quiz', question='Half the strawberry crop freezes. What happens to the price?', options=FROST, correct=[0])),
            slide(3, 'What would you pay?', poll('price', kind='number', question='The most you’d pay for a basket of strawberries?', min=0, max=12, prefix='$')),
            slide(4, 'The class’s demand curve', graph),
            slide(5, 'In a word', poll('words', kind='words', question='What moves a price?', maxAnswers=2, moderate=True)),
            slide(6, 'Market day', poll('market', kind='market', question='A basket of strawberries', min=1, max=10, prefix='$')),
            slide(7, 'Questions', poll('qa', kind='qa', question='Questions?', moderate=True)),
            slide(8, 'Where next?', poll('next', question='What should we look at?', options=['Supply shocks', 'Price floors'], goTo=['s9', 's10'])),
            slide(9, 'Supply shocks'),
            slide(10, 'Price floors'),
        ],
    }


def sample_sessions():
    market = sample_market()
    return {'sessions': [
        {'code': CODE, 'startedAt': '2026-11-20T18:02:00Z', 'endedAt': '2026-11-20T18:55:00Z', 'running': False, 'polls': [
            {'id': 'quiz', 'kind': 'choice', 'question': 'Half the strawberry crop freezes. What happens to the price?', 'voters': 23,
             'options': [{'text': t, 'votes': n, 'correct': i == 0} for i, (t, n) in enumerate(zip(FROST, [18, 3, 2]))]},
            {'id': 'price', 'kind': 'number', 'question': 'The most you’d pay for a basket of strawberries?', 'voters': 20, 'min': 0, 'max': 12,
             'prefix': '$', 'suffix': '', 'answer': None, 'median': 6, 'mean': 5.98, 'lowest': 3, 'highest': 10},
            {'id': 'market', 'kind': 'market', 'question': 'A basket of strawberries', 'voters': 20, 'prefix': '$', 'suffix': '',
             **{k: market[k] for k in ('buyers', 'sellers', 'trades', 'price', 'eqPrice', 'eqTrades', 'efficiency')}},
        ]},
        {'code': 'p3w8xe', 'startedAt': '2026-11-18T18:01:00Z', 'endedAt': '2026-11-18T18:50:00Z', 'running': False, 'polls': [
            {'id': 'words', 'kind': 'words', 'question': 'What moves a price?', 'voters': 21, 'words': [{'word': 'demand', 'count': 9, 'status': 'approved'}]},
        ]},
    ]}


# A phone's or the presenter window's feed from the session, in place of the
# server's: phones hear their demo (?demo=…) once, and the presenter window's
# waits for window.__presenter.onmessage to be called
FEEDS = """(demos => {
  window.EventSource = class {
    constructor(url) {
      this.readyState = 1
      if (url.includes('/presenter')) window.__presenter = this
      const demo = demos[new URLSearchParams(location.search).get('demo')]
      if (url.includes('/stream') && demo) setTimeout(() => this.onmessage && this.onmessage({ data: JSON.stringify(demo) }), 80)
    }
    close() {}
  }
})(%s)"""


def live_polls(s):
    page, h = s.page, s.h
    deck_id = '5b0c7f31-9a2e-4d1c-8c57-2f64a1e9b0d3'
    h.decks[deck_id] = {**poll_deck(), 'id': deck_id, 'createdAt': '2026-11-20T14:00:00Z', 'updatedAt': '2026-11-20T14:30:00Z'}
    live = f'/api/presentations/{deck_id}/live'
    h.extra[f'{live}/start'] = {'sessionId': CODE, 'url': f'/live/{CODE}', 'joinUrl': f'/j/{CODE}', 'maxVoters': 50, 'reviewToken': REVIEW}
    h.extra[f'{live}/stop'] = {'ok': True}
    # The presenting window tells the server its slide, and hears who's watching
    h.extra[f'/api/live/{CODE}/slide'] = {'viewers': 24}
    h.extra[f'{live}/sessions'] = sample_sessions()
    qa = {'title': 'Questions?', 'questions': [{'id': f'q{i}', 'text': t, 'votes': n} for i, (t, n) in enumerate(QUESTIONS[:2])]}
    asked = {'id': 'quiz', 'kind': 'choice', 'question': 'Half the strawberry crop freezes. What happens to the price?', 'options': FROST, 'multiple': False, 'state': 'open', 'quiz': True}
    number = {'id': 'price', 'kind': 'number', 'question': 'The most you’d pay for a basket of strawberries?', 'min': 0, 'max': 12, 'prefix': '$', 'suffix': '', 'state': 'open', 'quiz': False}
    init = lambda poll, questions=None: {'type': 'init', 'currentSlide': 1, 'unlocked': [0, 1], 'viewers': 24, 'poll': poll, 'qa': questions}
    page.context.add_init_script(FEEDS % json.dumps({'quiz': init(asked), 'number': init(number), 'ask': init(None, qa)}))
    h.extra[f'/api/live/{CODE}/vote'] = lambda method, body: {k: v for k, v in (body or {}).items() if k in ('choices', 'value', 'words')}
    h.extra[f'/api/live/{CODE}/ask'] = {'id': 'q9', 'status': 'pending'}
    h.extra[f'/api/live/{CODE}/review'] = {
        'polls': [{'id': 'words', 'question': 'What moves a price?', 'state': 'open', 'active': False, 'moderate': True, 'voters': 18,
                   'words': [{'key': w.lower(), 'word': w, 'count': n, 'status': st} for w, n, st in [('demand', 7, 'approved'), ('weather', 4, 'approved'), ('greed', 1, 'pending')]]}],
        'qa': {'title': 'Questions?', 'moderate': True, 'questions': [
            {'id': 'q9', 'text': 'Why is the price the same for everyone?', 'votes': 0, 'status': 'pending'},
            {'id': 'q0', 'text': QUESTIONS[0][0], 'votes': 7, 'status': 'approved'}]}}
    h.pages[f'/j/{CODE}'] = server_page('join-page')
    h.pages[f'/m/{CODE}'] = server_page('review-page')

    h.open_editor(page, deck_id)
    insert = page.get_by_title('Everything else that can go on a slide')
    canvas = page.locator('.slide-canvas')
    def panel(text):
        """Selects the element showing text, clicking where the editor listens, over it."""
        box = canvas.get_by_text(text, exact=False).first.bounding_box()
        page.mouse.click(box['x'] + 20, box['y'] + box['height'] / 2)
    right = (1200, 52, 240, 848)

    # Add a poll: Insert, under Interactive
    go_slide(page, 9)
    insert.click()
    page.wait_for_timeout(300)
    item = page.get_by_text('Audience poll', exact=True).first
    item.evaluate("el => el.scrollIntoView({ block: 'center' })")
    item.click()
    page.wait_for_timeout(400)
    last = page.get_by_text('Market game', exact=True).first
    # The menu scrolled so the Interactive tools are at its top
    page.get_by_text('Interactive', exact=True).first.evaluate("el => el.scrollIntoView({ block: 'start' })")
    page.wait_for_timeout(300)
    poll_box, last_box = item.bounding_box(), last.bounding_box()
    top = poll_box['y'] + poll_box['height'] + 4
    kinds = (last_box['x'] - 8, top, 200, last_box['y'] + last_box['height'] + 4 - top)
    s.shot('add', clip=[insert, item, last], pad=26, min_width=520, pins=[
        ('insert', insert),
        ('poll', item.locator('xpath=..')),
        ('kinds', kinds),
    ])
    page.keyboard.press('Escape')
    page.wait_for_timeout(300)

    # The quiz's settings
    go_slide(page, 2)
    panel('Half the strawberry crop')
    page.wait_for_timeout(500)
    question = page.get_by_label('Question', exact=True)
    s.shot('quiz', clip=(200, 98, 1240, 720), pins=[
        ('question', question),
        ('answers', [page.get_by_label('Answer A', exact=True), page.get_by_label('Answer C', exact=True)]),
        ('correct', page.get_by_label('Answer A is correct')),
        ('votes', page.get_by_label('Show votes')),
    ])

    # Other kinds of answer: a word cloud's settings
    go_slide(page, 5)
    panel('What moves a price?')
    page.wait_for_timeout(500)
    approve = page.get_by_text('Approve words before they show', exact=True)
    s.shot('kinds', clip=(200, 98, 1240, 720), pins=[
        ('kind', page.get_by_label('Answer with')),
        ('each', page.get_by_label('Words each person can send')),
        ('approve', approve),
        ('cloud', canvas.locator('[data-element-id="words"]')),
    ])

    # Answers that choose the next slide
    go_slide(page, 8)
    panel('What should we look at?')
    page.wait_for_timeout(500)
    s.shot('branch', clip=(200, 98, 1240, 720), pins=[
        ('check', page.get_by_text('Answers choose the next slide', exact=True)),
        ('goes', [page.get_by_label('Answer A goes to'), page.get_by_label('Answer B goes to')]),
        ('slide', canvas.locator('[data-element-id="next"]')),
    ])

    # Start Live Present
    go_slide(page, 2)
    present_menu(page)
    start = page.get_by_text('Live Present', exact=True)
    results = page.get_by_text('Poll results…', exact=True)
    s.shot('start', clip=[page.get_by_title('Present options'), start, results, page.get_by_text('Practice Talk', exact=True)], pad=22, min_width=420, pins=[
        ('arrow', page.get_by_title('Present options')),
        ('live', start),
        ('results', results),
    ])
    with page.expect_popup() as popped:
        start.click()
    win = popped.value
    win.set_viewport_size({'width': 1280, 'height': 720})
    win.wait_for_load_state()
    win.wait_for_timeout(3500)
    deck = next(f for f in win.frames if f.evaluate('() => !!(window.Reveal && document.querySelector(".reveal"))'))
    say = lambda data: win.evaluate('data => window.__presenter.onmessage({ data: JSON.stringify(data) })',
                                    {'type': 'results', 'viewers': 24, **data})
    s.page = win

    # The quiz's votes arriving
    deck.evaluate('() => Reveal.slide(1)')
    win.wait_for_timeout(900)
    say({'polls': [{'id': 'quiz', 'state': 'open', 'counts': [17, 4, 2], 'voters': 23}]})
    win.wait_for_timeout(900)
    current = deck.locator('section.present')
    s.shot('votes', pins=[
        ('join', current.locator('.pp-poll-join')),
        ('badge', win.locator('.pp-live-code').locator('xpath=..')),
        ('bars', [current.locator('.pp-poll-option').first, current.locator('.pp-poll-option').last]),
        ('status', current.locator('.pp-poll-status')),
    ])

    # The answers on a graph
    say({'polls': [{'id': 'price', 'state': 'closed', 'values': PAID, 'voters': len(PAID)}]})
    deck.evaluate('() => Reveal.slide(3)')
    win.wait_for_timeout(1500)
    frame = current.locator('iframe[data-graph-id="curve"]')
    box = frame.bounding_box()
    at = lambda x, y, w, hh: (box['x'] + box['width'] * x, box['y'] + box['height'] * y, box['width'] * w, box['height'] * hh)
    s.shot('graph', pins=[
        ('price', at(0.012, 0.012, 0.105, 0.085)),
        ('curve', at(0.03, 0.135, 0.895, 0.645)),
        ('count', at(0.68, 0.86, 0.315, 0.075)),
    ])

    # A market, revealed
    deck.evaluate('() => Reveal.slide(5, 0, 1)')
    win.wait_for_timeout(600)
    say({'polls': [sample_market()]})
    win.wait_for_timeout(1200)
    market = current.locator('.pp-market')
    s.shot('market', pins=[
        ('key', current.locator('.pp-market-key')),
        ('price', market.locator('svg text').filter(has_text='Price')),
        ('equilibrium', market.locator('svg text').filter(has_text='Equilibrium')),
        ('status', current.locator('.pp-poll-status')),
    ])
    s.page = page
    win.close()
    page.get_by_role('button', name='Stop', exact=True).click()
    page.wait_for_timeout(500)

    # Past sessions, and their CSV file
    present_menu(page)
    page.get_by_text('Poll results…', exact=True).click()
    dialog = page.get_by_role('dialog', name='Poll results')
    download = dialog.get_by_role('button', name='Download CSV')
    download.wait_for()
    page.wait_for_timeout(500)
    s.shot('results', clip=dialog, pins=[
        ('sessions', dialog.get_by_role('listbox', name='Sessions')),
        ('answers', dialog.locator('section').first),
        ('csv', download),
    ])

    # Phones answering, side by side
    def phones(path, *frames, height=640):
        h.pages[path] = ('<!doctype html><body style="margin:0;background:#eceae3;display:flex;gap:36px;padding:30px 36px">'
                         + ''.join(f'<iframe id="{i}" src="{src}" style="width:340px;height:{height}px;border:10px solid #1f1f22;border-radius:36px;background:#f4f3ef"></iframe>'
                                   for i, src in frames) + '</body>')
        page.goto(f'{ORIGIN}{path}')
        page.wait_for_timeout(1200)
        return [page.frame_locator(f'#{i}') for i, _ in frames]

    quiz, guess = phones('/__phones', ('quiz', f'/j/{CODE}?demo=quiz'), ('guess', f'/j/{CODE}?demo=number'))
    quiz.get_by_role('button', name='It rises').click()
    quiz.get_by_text('Your answer is in', exact=False).wait_for()
    guess.locator('input[type=number]').fill('6.50')
    page.wait_for_timeout(500)
    s.shot('phones', clip=(0, 0, 804, 720), pins=[
        ('options', [quiz.get_by_role('button', name='It rises'), quiz.get_by_role('button', name='It stays the same')]),
        ('sent', quiz.locator('#note')),
        ('number', [guess.locator('.amount'), guess.get_by_role('button', name='Send answer')]),
    ])

    asker, review = phones('/__review', ('asker', f'/j/{CODE}?demo=ask'), ('review', f'/m/{CODE}#{REVIEW}'), height=750)
    asker.get_by_label('Your question').fill('Why is the price the same for everyone?')
    asker.get_by_role('button', name='Ask', exact=True).click()
    asker.get_by_text('It shows once the presenter approves it.').wait_for()
    review.get_by_role('button', name='Answered ' + QUESTIONS[0][0]).wait_for()
    page.wait_for_timeout(500)
    s.shot('review', clip=(0, 0, 804, 830), pins=[
        ('ask', [asker.get_by_label('Your question'), asker.get_by_role('button', name='Ask', exact=True)]),
        ('waiting', asker.locator('.questions li.waiting')),
        ('approve', [review.get_by_role('button', name='Approve Why is the price the same for everyone?'), review.get_by_role('button', name='Hide Why is the price the same for everyone?')]),
        ('answered', review.get_by_role('button', name='Answered ' + QUESTIONS[0][0])),
    ])


# ── Bring in a matplotlib figure ───────────────────────────────────────────

FIGURE = pathlib.Path(__file__).resolve().parent / 'figures' / 'rotation-curve.svg'


def drop_body(page):
    """Deletes the slide's empty text placeholder, from the Format panel."""
    on_slide(page, 'Click to add text').click()
    page.wait_for_timeout(300)
    page.get_by_role('button', name='Delete', exact=True).filter(has_text='Delete').last.click()
    page.wait_for_timeout(300)


def plot_dialog(page):
    return page.get_by_role('dialog', name='Import a plot')


def open_plot_import(page):
    """Toolbar › Charts › Plot from SVG/PDF…, picking the sample figure."""
    page.get_by_title(re.compile('^Graphs, bar, line')).click()
    page.wait_for_timeout(300)
    with page.expect_file_chooser() as chooser:
        page.get_by_text('Plot from SVG/PDF…', exact=True).click()
    chooser.value.set_files(str(FIGURE))
    plot_dialog(page).get_by_role('radiogroup', name='What to make of it').wait_for()
    page.wait_for_timeout(600)


def layer_row(dialog, name):
    return dialog.get_by_role('listitem').filter(has=dialog.page.locator(f'input[value="{name}"]'))


def saved_elements(s, test):
    """The slide canvas's elements that the deck, as saved, has and test passes."""
    for _ in range(40):
        deck = list(s.h.decks.values())[-1]
        ids = [el['id'] for slide in deck.get('slides') or [] for el in slide.get('elements') or [] if test(el)]
        found = [s.page.locator(f'.slide-canvas [data-element-id="{i}"]') for i in ids]
        found = [f for f in found if f.count() and f.first.is_visible()]
        if found:
            return found
        s.page.wait_for_timeout(250)
    raise RuntimeError('no such element saved')


def plot_import(s):
    page = s.page
    new_deck(page, TALK, theme='Beamline')
    add_layout(page, 'Title and Content')
    fill(page, 'Click to add title', 'Galaxies spin too fast')
    # Only the title: the figure takes the rest
    drop_body(page)
    page.mouse.click(700, 775)
    page.wait_for_timeout(400)

    # Charts › Plot from SVG/PDF…
    charts = page.get_by_title(re.compile('^Graphs, bar, line'))
    charts.click()
    page.wait_for_timeout(300)
    item = page.get_by_text('Plot from SVG/PDF…', exact=True)
    s.shot('charts', clip=[charts, item, page.get_by_text('Pie chart', exact=False).first], pad=24, min_width=440, pins=[
        ('charts', charts),
        ('plot', item.locator('xpath=..')),
    ])
    page.keyboard.press('Escape')
    page.wait_for_timeout(200)
    open_plot_import(page)
    dialog = plot_dialog(page)

    # What was read: the axes, the layers, and the two ways to bring it in
    s.shot('read', clip=dialog, pins=[
        ('axes', dialog.locator('[title="The axes that were read"]').first),
        ('modes', dialog.get_by_role('radiogroup', name='What to make of it')),
        ('layers', dialog.get_by_role('list', name='Layers')),
    ])

    # Each layer a step: the measurements first, then what stars alone give, then the halo
    measured = layer_row(dialog, 'Measured')
    measured.get_by_role('combobox').first.select_option(label='With the slide')
    page.wait_for_timeout(300)
    for name, step in (('Stars and gas', 1), ('With a dark halo', 2)):
        layer_row(dialog, name).get_by_role('combobox').first.select_option(label=f'At step {step}')
        page.wait_for_timeout(200)
    disk = layer_row(dialog, 'Stars and gas')
    # (by its place in the list: renamed, its row no longer has the old name)
    halo_name = dialog.get_by_label('Layer name').nth(1)
    halo_name.fill('Stars, gas and a dark halo')
    page.wait_for_timeout(400)
    s.shot('steps', clip=dialog, pins=[
        ('name', halo_name),
        ('appears', disk.get_by_role('combobox').first),
        ('leaves', disk.get_by_role('combobox').nth(1)),
        ('order', dialog.get_by_role('button', name='One a step')),
    ])

    # For a dark slide: no white box, white axes and text, the black points
    # made white, and words of the talk's own
    dialog.get_by_text('Transparent background', exact=True).click()
    dialog.get_by_role('button', name='Dark', exact=True).click()
    dialog.get_by_label('Color of Measured').fill('#ffffff')
    title = dialog.get_by_role('group', name='Titles and labels').get_by_role('textbox').first
    title.fill('Speeds stay flat far from the center')
    page.wait_for_timeout(1500)
    dialog.locator('[data-look]').wait_for()
    page.wait_for_timeout(600)
    s.shot('look', clip=dialog, pins=[
        ('clear', dialog.get_by_text('Transparent background', exact=True)),
        ('dark', dialog.get_by_role('group', name='Axes and text')),
        ('color', layer_row(dialog, 'Measured').get_by_title('Change its color')),
        ('words', title),
    ])

    # An arrow to a measurement, with words of its own
    notes = dialog.get_by_role('group', name='Annotations')
    notes.get_by_role('button', name='+ Arrow').click()
    page.wait_for_timeout(200)
    sketch = dialog.locator('svg[data-notes]')
    axes = dialog.locator('[title="The axes that were read"]').first.bounding_box()

    def at(x, y):
        """A point in the figure's data (0–31 kpc, 0–240 km/s), on the screen."""
        return axes['x'] + axes['width'] * x / 31, axes['y'] + axes['height'] * (1 - y / 240)
    # The point measured farthest out: it snaps to it
    page.mouse.click(*at(28, 129.7))
    page.wait_for_timeout(300)
    words = notes.get_by_label('Arrow: words')
    words.fill('Still fast at 28 kpc')
    page.wait_for_timeout(400)
    # Its words dragged up, clear of the curves
    text = sketch.locator('g[data-note] text').first
    tb = text.bounding_box()
    page.mouse.move(tb['x'] + tb['width'] / 2, tb['y'] + tb['height'] / 2)
    page.mouse.down()
    to = at(19, 205)
    page.mouse.move(*to, steps=8)
    page.mouse.up()
    page.mouse.move(10, 10)
    page.wait_for_timeout(600)
    notes.scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    s.shot('annotate', clip=dialog, pins=[
        ('arrow', notes.get_by_role('button', name='+ Arrow')),
        ('note', sketch.locator('g[data-note]').first),
        ('row', notes.locator('div[data-note]').first),
    ])

    # On the slide, a step at a time
    dialog.get_by_role('button', name=re.compile('^Insert figure')).click()
    dialog.wait_for(state='detached', timeout=20000)
    page.wait_for_timeout(1200)
    # (inserted in the middle of the slide, selected: down, clear of the title)
    for _ in range(6):
        page.keyboard.press('Shift+ArrowDown')
    page.wait_for_timeout(600)
    pieces = saved_elements(s, lambda el: bool(el.get('figure')) and el.get('type') == 'image')
    # Right-clicked to the left, so its menu leaves the figure in view
    fb = pieces[0].first.bounding_box()
    page.mouse.click(fb['x'] + 60, fb['y'] + fb['height'] * 0.35, button='right')
    page.wait_for_timeout(400)
    edit = page.get_by_text('Edit figure layers…', exact=True)
    s.shot('slide', clip=(200, 46, 1240, 854), pins=[
        ('figure', [p.first for p in pieces]),
        ('edit', edit),
    ])
    page.keyboard.press('Escape')
    page.wait_for_timeout(300)

    # Or a graph of its data, in the deck's look
    add_layout(page, 'Title and Content')
    fill(page, 'Click to add title', 'The same data, as a graph')
    drop_body(page)
    page.mouse.click(700, 775)
    open_plot_import(page)
    dialog = plot_dialog(page)
    dialog.get_by_text('Make a graph of its data', exact=True).click()
    dialog.get_by_label('Color of Measured').fill('#ffffff')
    page.wait_for_timeout(500)
    s.shot('graph', clip=dialog, pins=[
        ('mode', dialog.get_by_text('Make a graph of its data', exact=True).locator('xpath=../..')),
        ('fidelity', [dialog.get_by_text('Exact', exact=True).first, dialog.get_by_text('As drawn', exact=True).first]),
        ('dataset', dialog.get_by_text('The data goes into a dataset', exact=False)),
    ])
    dialog.get_by_role('button', name=re.compile('^Insert graph')).click()
    dialog.wait_for(state='detached', timeout=20000)
    page.wait_for_timeout(1000)
    for _ in range(6):
        page.keyboard.press('Shift+ArrowDown')
    page.wait_for_timeout(1000)
    page.mouse.click(700, 775)
    page.wait_for_timeout(600)
    s.shot('graph-slide', clip=(200, 46, 1240, 854), pins=[
        ('graph', saved_elements(s, lambda el: el.get('type') == 'graph')[0].first),
    ])


# ── Translate a presentation ───────────────────────────────────────────────

# The sample talk in Spanish, as a translation service would send it back
SPANISH = {
    TALK: 'La materia oscura en diez minutos',
    'Start with the puzzle. Ask who has seen a rotation curve.': 'Empieza por el enigma. Pregunta quién ha visto una curva de rotación.',
    'Journal club · November 2026': 'Club de lectura · noviembre de 2026',
    'Galaxies spin too fast': 'Las galaxias giran demasiado rápido',
    'Outer stars orbit as fast as inner ones': 'Las estrellas exteriores orbitan tan rápido como las interiores',
    'Two clues, forty years apart': 'Dos pistas, con cuarenta años de diferencia',
    'Zwicky, 1933: the Coma cluster': 'Zwicky, 1933: el cúmulo de Coma',
    'How much of the matter is dark?': '¿Cuánta materia es oscura?',
    'About 84%, from the cosmic microwave background': 'Alrededor del 84 %, según el fondo cósmico de microondas',
    'Lensing sees it too': 'Las lentes gravitacionales también la ven',
    'Mass bends light whether it shines or not': 'La masa curva la luz, brille o no',
    'Questions': 'Preguntas',
    'Thank you': 'Gracias',
}


def deck_settings(page):
    page.get_by_role('button', name='Deck settings').click()
    page.get_by_role('heading', name='Deck settings').wait_for()
    page.wait_for_timeout(400)


def translations(s):
    page, h = s.page, s.h
    build_talk(page)
    # A DeepL key saved under Translation services, and DeepL's answers
    h.extra['/api/translate/config'] = {'deepl': True, 'google': False}
    h.extra['/api/translate'] = lambda method, body: {'texts': [SPANISH.get(t.strip(), t) for t in body['texts']]}

    # The language the slides are written in
    settings = page.get_by_role('button', name='Deck settings')
    deck_settings(page)
    dialog = page.get_by_role('heading', name='Deck settings').locator('xpath=../..')
    content = page.locator('#deck-lang')
    content.select_option('en')
    page.wait_for_timeout(300)
    content.scroll_into_view_if_needed()
    s.shot('language', clip=[page.get_by_text('Resolution', exact=True).first, page.get_by_text('Each translation keeps its own words', exact=False)], pad=16, pins=[
        ('content', content),
        ('help', page.get_by_text('Marks the language the slides are written in', exact=False)),
        ('none', page.get_by_text('No translations yet.', exact=True)),
    ])

    # Add Spanish
    page.locator('#deck-add-lang').select_option('es')
    page.wait_for_timeout(500)
    row = page.get_by_role('button', name='Review', exact=True).locator('xpath=../..')
    s.shot('add', clip=[page.get_by_text('Translations', exact=True).first, page.get_by_text('Each translation keeps its own words', exact=False)], pad=16, pins=[
        ('language', row),
        ('counts', page.locator('.translation-counts')),
        ('review', page.get_by_role('button', name='Review', exact=True)),
        ('swap', page.get_by_role('button', name='Make this the source language')),
        ('more', page.locator('#deck-add-lang')),
    ])

    # The review table, at the side of the editor
    page.get_by_role('button', name='Review', exact=True).click()
    panel = page.locator('.translation-review')
    panel.wait_for()
    page.wait_for_timeout(600)
    s.shot('review', clip=panel, pins=[
        ('filters', [panel.get_by_label('Status', exact=True), panel.get_by_label('Slide', exact=True)]),
        ('source', panel.locator('.translation-source').nth(4)),
        ('box', panel.locator('tbody tr').nth(4).locator('td').nth(3)),
        ('status', panel.locator('tbody tr').nth(4).locator('td').last),
    ])

    # Translate every missing text at once
    deepl = panel.get_by_role('button', name='Translate with DeepL')
    first = panel.locator('tbody tr').nth(1)
    s.shot('machine', clip=[panel.get_by_role('heading').first, first], pad=8, pins=[
        ('browser', panel.get_by_role('button', name='Translate with your browser')),
        ('deepl', deepl),
        ('chat', [panel.get_by_role('button', name='Copy for an AI chat'), panel.get_by_role('button', name='Paste translations')]),
        ('keys', panel.get_by_role('button', name='Translation services')),
    ])
    deepl.click()
    panel.get_by_text('Translated as drafts', exact=False).wait_for(timeout=15000)
    page.wait_for_timeout(600)
    s.shot('drafts', clip=panel, pins=[
        ('done', panel.locator('.translation-notice')),
        ('draft', panel.locator('tbody tr').nth(4).locator('td').last),
        ('fix', panel.locator('tbody tr').nth(4).locator('td').nth(3)),
        ('all', panel.get_by_role('button', name=re.compile(r'^Confirm all drafts'))),
    ])
    panel.get_by_role('button', name='Close').click()
    page.wait_for_timeout(400)

    # Edit the slides in Spanish
    switch = page.get_by_label('Editing language')
    switch.select_option('es')
    page.wait_for_timeout(800)
    go_slide(page, 2)
    on_slide(page, 'Las galaxias giran demasiado rápido').click()
    page.wait_for_timeout(500)
    banner = page.locator('.translation-banner')
    s.shot('edit', clip=(0, 0, 1190, 770), pins=[
        ('switch', switch),
        ('banner', banner.locator('div').first),
        ('slide', on_slide(page, 'Las galaxias giran demasiado rápido')),
        ('status', banner.locator('.translation-badges')),
    ])
    banner.get_by_role('button', name='Confirm').click()
    page.wait_for_timeout(300)
    page.keyboard.press('Escape')

    # Present it, in either language
    with page.expect_popup() as popped:
        page.get_by_role('button', name='Present', exact=True).first.click()
    win = popped.value
    win.wait_for_load_state()
    win.wait_for_timeout(2500)
    s.page = win
    deck = win.frame_locator('iframe').first
    deck.locator('#lang-btn').click()
    win.wait_for_timeout(400)
    s.shot('present', pins=[
        ('menu', deck.locator('#lang-btn')),
        ('languages', deck.locator('#lang-list')),
    ])
    win.close()
    s.page = page


# ── The landing page's Work collaboratively tab ───────────────────────────

DESIGN_TALK = 'Mill Creek footbridge'


def design_deck():
    """A team's engineering design review, in the Parti theme."""
    def text(el_id, html, x, y, w, h, **more):
        return {'id': el_id, 'type': 'text', 'x': x, 'y': y, 'width': w, 'height': h, 'zIndex': 1, 'content': html, **more}

    def title(i, words):
        return text(f'title{i}', f'<h2>{words}</h2>', 40, 28, 880, 96, placeholder='title', sizeMode='shrink')

    def slide(i, *elements, layout='title-content'):
        return {'id': f's{i}', 'layout': layout, 'notes': '', 'elements': list(elements)}

    specs = {'id': 'specs', 'type': 'table', 'x': 500, 'y': 150, 'width': 420, 'height': 300, 'zIndex': 2, 'headerRow': True,
             'fontSize': 20, 'cellPadding': 10, 'data': [
                 ['', 'Target', 'Ours'],
                 ['Span', '24 m', '24 m'],
                 ['Live load', '4 kPa', '5 kPa'],
                 ['Midspan deflection', '< 40 mm', '31 mm'],
                 ['First mode', '> 3 Hz', '3.8 Hz'],
                 ['Steel', '< 20 t', '17.6 t'],
             ]}
    return {
        'title': DESIGN_TALK, 'theme': 'parti', 'transition': 'slide', 'slideWidth': 960, 'slideHeight': 540,
        'slides': [
            slide(1, text('title1', '<h1>Mill Creek footbridge</h1>', 60, 170, 840, 120, placeholder='title', sizeMode='shrink'),
                  text('sub1', '<p>Capstone design review · Team 4</p>', 60, 300, 840, 60, placeholder='subtitle', sizeMode='shrink'),
                  layout='title'),
            slide(2, title(2, 'Our team’s design'),
                  text('body2', '<ul><li>A Warren truss of steel tubes, 24 m between the abutments</li>'
                                '<li>Bolted gusset plates, so it goes up in three pieces</li>'
                                '<li>A timber deck on steel cross beams</li></ul>', 40, 150, 430, 330, placeholder='body'),
                  specs),
            slide(3, title(3, 'Load testing the scale model'),
                  text('body3', '<p>A 1:10 model under sandbags, measured at midspan</p>', 40, 150, 880, 330, placeholder='body')),
            slide(4, title(4, 'Cost and schedule'),
                  text('body4', '<p>$182,000 and eleven weeks on site</p>', 40, 150, 880, 330, placeholder='body')),
        ],
    }


def landing(s):
    """Not a tutorial: the picture beside the landing page's Work collaboratively tab."""
    page, h = s.page, s.h
    deck_id = '8e4b2d17-3c6a-4f95-b0e1-6d2a9c7f4b58'
    deck = {**design_deck(), 'id': deck_id, 'createdAt': '2026-11-20T14:00:00Z', 'updatedAt': '2026-11-20T15:05:00Z'}
    h.decks[deck_id] = deck
    h.extra[f'/api/presentations/{deck_id}/collaborators'] = {
        'role': 'owner', 'you': ME['id'], 'people': [OWNER, SAM, MAYA], 'inviteToken': INVITE,
        'teamId': None, 'teamRole': None, 'locked': False, 'lockedMessage': None}
    h.extra[f'/api/presentations/{deck_id}/ai-links'] = {'links': []}
    page.context.add_init_script("try { localStorage.setItem('tutorial-live', '1') } catch {}")
    h.open_editor(page, deck_id)
    page.wait_for_function('() => typeof window.__tutorialPeers === "function"')
    page.evaluate('peers => window.__tutorialPeers(peers)', [
        {'clientId': 101, 'state': {'user': SAM['id'], 'slide': 's2', 'selected': ['title2'], 'editing': None}},
        {'clientId': 102, 'state': {'user': MAYA['id'], 'slide': 's2', 'selected': ['body2'], 'editing': 'body2'}},
        {'clientId': 103, 'state': {'ai': {'link': 'link-claude', 'name': 'Claude'}, 'slide': 's3', 'selected': ['title3']}},
    ])
    go_slide(page, 2)
    page.locator('body').click(position={'x': 1300, 'y': 160})
    page.wait_for_timeout(800)
    s.picture('collab', clip=(0, 0, 1190, 770))


TUTORIALS = {
    'first-talk': first_talk,
    'citations': citations,
    'present-share': present_share,
    'live-polls': live_polls,
    'custom-themes': custom_themes,
    'collaborators': collaborators,
    'plot-import': plot_import,
    'translations': translations,
    # Not shown in the Tutorials tab: capture.py landing
    'landing': landing,
}
