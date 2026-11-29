import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Parallax',
  description: 'A self-hostable WYSIWYG presentation editor powered by reveal.js',
  base: '/parallax-presentations/',
  ignoreDeadLinks: true,

  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Features', link: '/features/overview' },
      { text: 'Tutorials', link: '/tutorials/first-presentation' },
      { text: 'GitHub', link: 'https://github.com/jbirky/parallax-presentations' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [
            { text: 'Introduction', link: '/guide/getting-started' },
            { text: 'Installation', link: '/guide/installation' },
            { text: 'Keyboard Shortcuts', link: '/guide/keyboard-shortcuts' },
            { text: 'Plans & Billing', link: '/guide/billing' }
          ]
        }
      ],
      '/features/': [
        {
          text: 'Features',
          items: [
            { text: 'Overview', link: '/features/overview' },
            { text: 'Text & Formatting', link: '/features/text-formatting' },
            { text: 'Shapes & Elements', link: '/features/shapes' },
            { text: 'LaTeX & Math', link: '/features/latex' },
            { text: 'Export & Sharing', link: '/features/export' }
          ]
        }
      ],
      '/tutorials/': [
        {
          text: 'Getting Started',
          items: [
            { text: 'Your First Presentation', link: '/tutorials/first-presentation' },
            { text: 'Outlining a Talk', link: '/tutorials/outline' },
            { text: 'Academic Slides', link: '/tutorials/academic-slides' },
            { text: 'Slides from LaTeX Beamer', link: '/tutorials/beamer-import' },
          ]
        },
        {
          text: 'Tools',
          items: [
            { text: 'Text & Typography', link: '/tutorials/text-typography' },
            { text: 'Images', link: '/tutorials/images' },
            { text: 'Shapes & Drawing', link: '/tutorials/shapes-drawing' },
            { text: 'Code, LaTeX & Markdown', link: '/tutorials/code-math' },
            { text: 'Tables', link: '/tutorials/tables' },
            { text: 'Live Datasets', link: '/tutorials/live-datasets' },
            { text: 'Graphs', link: '/tutorials/graphs' },
            { text: 'HTML Embeds & p5.js', link: '/tutorials/html-embeds' },
            { text: 'Kinetic Text', link: '/tutorials/kinetic-text' },
            { text: 'Video & Audio', link: '/tutorials/media' },
            { text: 'Citations & Bibliography', link: '/tutorials/citations' },
            { text: 'Diagram Editor', link: '/tutorials/diagrams' },
            { text: 'Equation Palette', link: '/tutorials/equation-palette' },
            { text: 'Interactive Equations', link: '/tutorials/interactive-equations' },
            { text: 'Feynman Diagrams', link: '/tutorials/feynman-diagrams' },
            { text: 'Circuit Diagrams', link: '/tutorials/circuit-diagrams' },
            { text: 'Logic Diagrams', link: '/tutorials/logic-diagrams' },
            { text: 'Free-Body Diagrams', link: '/tutorials/free-body-diagrams' },
            { text: 'Venn Diagrams', link: '/tutorials/venn-diagrams' },
            { text: 'Timing Diagrams', link: '/tutorials/timing-diagrams' },
            { text: 'Geometry Constructions', link: '/tutorials/geometry-constructions' },
            { text: 'Molecules', link: '/tutorials/molecules' },
            { text: 'Periodic Table', link: '/tutorials/periodic-table' },
            { text: 'Spherical Harmonics', link: '/tutorials/spherical-harmonics' },
          ]
        },
        {
          text: 'Plugins',
          items: [
            { text: 'Plugins', link: '/tutorials/plugins' },
            { text: 'Writing Plugins', link: '/tutorials/writing-plugins' },
          ]
        },
        {
          text: 'Presentation',
          items: [
            { text: 'Animations & Fragments', link: '/tutorials/animations' },
            { text: 'Transitions', link: '/tutorials/transitions' },
            { text: 'Presenting & Export', link: '/tutorials/presenting' },
            { text: 'Drawing on Slides', link: '/tutorials/drawing-on-slides' },
            { text: 'Scrolling Slides', link: '/tutorials/scrolling-slides' },
            { text: 'Links, Click & Hover Actions', link: '/tutorials/interactive-slides' },
            { text: 'Editing with Others', link: '/tutorials/editing-with-others' },
            { text: 'AI Collaborators', link: '/tutorials/ai-collaborators' },
            { text: 'AI Access', link: '/tutorials/ai-access' },
            { text: 'AI Agents: Claude & MCP', link: '/tutorials/ai-agents' },
            { text: 'Using LaTeX & Math', link: '/tutorials/using-latex' },
          ]
        }
      ]
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/jbirky/parallax-presentations' }
    ],

    footer: {
      message: 'Released under the AGPL-3.0 License. Support: <a href="mailto:support@parallax-presentations.com">support@parallax-presentations.com</a>',
      copyright: 'Copyright © 2024-present Jess Birky'
    },

    search: {
      provider: 'local'
    }
  }
})
