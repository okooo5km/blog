const { fontFamily } = require('tailwindcss/defaultTheme')

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.tsx',
    './components/**/*.tsx',
    './node_modules/@tremor/**/*.{js,ts,jsx,tsx}', // Tremor module
  ],
  theme: {
    transparent: 'transparent',
    current: 'currentColor',
    fontSize: {
      xs: ['0.8125rem', { lineHeight: '1.5rem' }],
      sm: ['0.875rem', { lineHeight: '1.5rem' }],
      base: ['1rem', { lineHeight: '1.75rem' }],
      lg: ['1.125rem', { lineHeight: '1.75rem' }],
      xl: ['1.25rem', { lineHeight: '2rem' }],
      '2xl': ['1.5rem', { lineHeight: '2rem' }],
      '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      '4xl': ['2rem', { lineHeight: '2.5rem' }],
      '5xl': ['3rem', { lineHeight: '3.5rem' }],
      '6xl': ['3.75rem', { lineHeight: '1' }],
      '7xl': ['4.5rem', { lineHeight: '1' }],
      '8xl': ['6rem', { lineHeight: '1' }],
      '9xl': ['8rem', { lineHeight: '1' }],
    },
    typography: (theme) => ({
      invert: {
        css: {
          '--tw-prose-body': 'var(--tw-prose-invert-body)',
          '--tw-prose-headings': 'var(--tw-prose-invert-headings)',
          '--tw-prose-links': 'var(--tw-prose-invert-links)',
          '--tw-prose-links-hover': 'var(--tw-prose-invert-links-hover)',
          '--tw-prose-underline': 'var(--tw-prose-invert-underline)',
          '--tw-prose-underline-hover':
            'var(--tw-prose-invert-underline-hover)',
          '--tw-prose-bold': 'var(--tw-prose-invert-bold)',
          '--tw-prose-counters': 'var(--tw-prose-invert-counters)',
          '--tw-prose-bullets': 'var(--tw-prose-invert-bullets)',
          '--tw-prose-hr': 'var(--tw-prose-invert-hr)',
          '--tw-prose-quote-borders': 'var(--tw-prose-invert-quote-borders)',
          '--tw-prose-captions': 'var(--tw-prose-invert-captions)',
          '--tw-prose-code': 'var(--tw-prose-invert-code)',
          '--tw-prose-code-bg': 'var(--tw-prose-invert-code-bg)',
          '--tw-prose-pre-code': 'var(--tw-prose-invert-pre-code)',
          '--tw-prose-pre-bg': 'var(--tw-prose-invert-pre-bg)',
          '--tw-prose-pre-border': 'var(--tw-prose-invert-pre-border)',
          '--tw-prose-th-borders': 'var(--tw-prose-invert-th-borders)',
          '--tw-prose-td-borders': 'var(--tw-prose-invert-td-borders)',
        },
      },
      DEFAULT: {
        css: {
          '--tw-prose-body': 'var(--heading)',
          '--tw-prose-headings': 'var(--ink)',
          '--tw-prose-links': 'var(--link)',
          '--tw-prose-links-hover': 'var(--link)',
          '--tw-prose-underline': theme('colors.cobalt.500 / 0.2'),
          '--tw-prose-underline-hover': 'var(--accent)',
          '--tw-prose-bold': 'var(--ink)',
          '--tw-prose-counters': 'var(--muted)',
          '--tw-prose-bullets': 'var(--accent)',
          '--tw-prose-hr': 'var(--line)',
          '--tw-prose-quote-borders': 'var(--accent)',
          '--tw-prose-captions': 'var(--muted)',
          '--tw-prose-code': 'var(--ink)',
          '--tw-prose-code-bg': 'var(--console)',
          '--tw-prose-pre-code': theme('colors.zinc.100'),
          '--tw-prose-pre-bg': theme('colors.zinc.900'),
          '--tw-prose-pre-border': theme('colors.zinc.200'),
          '--tw-prose-th-borders': 'var(--rim)',
          '--tw-prose-td-borders': 'var(--line)',

          '--tw-prose-invert-body': 'var(--heading)',
          '--tw-prose-invert-headings': 'var(--ink)',
          '--tw-prose-invert-links': 'var(--link)',
          '--tw-prose-invert-links-hover': 'var(--link)',
          '--tw-prose-invert-underline': theme('colors.cobalt.400 / 0.3'),
          '--tw-prose-invert-underline-hover': 'var(--accent)',
          '--tw-prose-invert-bold': 'var(--ink)',
          '--tw-prose-invert-counters': 'var(--muted)',
          '--tw-prose-invert-bullets': 'var(--accent)',
          '--tw-prose-invert-hr': 'var(--line)',
          '--tw-prose-invert-quote-borders': 'var(--accent)',
          '--tw-prose-invert-captions': 'var(--muted)',
          '--tw-prose-invert-code': 'var(--ink)',
          '--tw-prose-invert-code-bg': 'var(--console)',
          '--tw-prose-invert-pre-code': theme('colors.zinc.100'),
          '--tw-prose-invert-pre-bg': 'rgb(0 0 0 / 0.4)',
          '--tw-prose-invert-pre-border': theme('colors.zinc.200 / 0.1'),
          '--tw-prose-invert-th-borders': 'var(--rim)',
          '--tw-prose-invert-td-borders': 'var(--line)',

          // Base
          color: 'var(--tw-prose-body)',
          lineHeight: theme('lineHeight.7'),
          '> *': {
            marginTop: theme('spacing.8'),
            marginBottom: theme('spacing.8'),
          },
          p: {
            marginTop: theme('spacing.5'),
            marginBottom: theme('spacing.5'),
          },

          // Headings
          'h2, h3, h4': {
            color: 'var(--tw-prose-headings)',
            fontWeight: theme('fontWeight.semibold'),
          },
          h2: {
            fontSize: 'clamp(1.25rem, 1rem + 0.5vw, 1.375rem)',
            lineHeight: theme('lineHeight.8'),
            marginTop: 'clamp(2.5rem, 6vw, 3.5rem)',
            marginBottom: theme('spacing.4'),
          },
          h3: {
            fontSize: theme('fontSize.lg')[0],
            lineHeight: theme('lineHeight.7'),
            marginTop: theme('spacing.9'),
            marginBottom: theme('spacing.3'),
          },
          h4: {
            fontSize: theme('fontSize.base')[0],
            lineHeight: theme('lineHeight.7'),
            marginTop: theme('spacing.7'),
            marginBottom: theme('spacing.2'),
          },

          // Inline elements
          a: {
            color: 'var(--tw-prose-links)',
            fontWeight: theme('fontWeight.semibold'),
            textDecoration: 'underline',
            textDecorationColor: 'var(--tw-prose-underline)',
            transitionProperty: 'color, text-decoration-color',
            transitionDuration: theme('transitionDuration.150'),
            transitionTimingFunction: theme('transitionTimingFunction.in-out'),
          },
          'a:hover': {
            color: 'var(--tw-prose-links-hover)',
            textDecorationColor: 'var(--tw-prose-underline-hover)',
          },
          strong: {
            color: 'var(--tw-prose-bold)',
            fontWeight: theme('fontWeight.semibold'),
          },
          code: {
            display: 'inline',
            overflowWrap: 'anywhere',
            boxDecorationBreak: 'clone',
            color: 'var(--tw-prose-code)',
            fontSize: theme('fontSize.sm')[0],
            fontWeight: theme('fontWeight.semibold'),
            backgroundColor: 'var(--tw-prose-code-bg)',
            borderRadius: theme('borderRadius.md'),
            paddingBlock: theme('spacing[0.5]'),
            paddingLeft: theme('spacing.1'),
            paddingRight: theme('spacing.1'),
          },
          'a code': {
            color: 'inherit',
          },
          ':is(h2, h3, h4) code': {
            fontWeight: theme('fontWeight.bold'),
          },

          // Quotes
          blockquote: {
            marginBlock: theme('spacing.6'),
            lineHeight: theme('lineHeight.7'),
            paddingLeft: theme('spacing.6'),
            borderLeftWidth: theme('borderWidth.2'),
            borderLeftColor: 'var(--tw-prose-quote-borders)',
            fontStyle: 'italic',
          },

          // Figures
          figcaption: {
            color: 'var(--tw-prose-captions)',
            fontSize: theme('fontSize.sm')[0],
            lineHeight: theme('lineHeight.6'),
            marginTop: theme('spacing.3'),
          },
          'figcaption > p': {
            margin: 0,
          },

          // Separate groups from the surrounding prose, then space only siblings.
          'ul, ol': {
            marginBlock: theme('spacing.5'),
            lineHeight: theme('lineHeight.7'),
          },
          ul: {
            listStyleType: 'disc',
            paddingLeft: theme('spacing.5'),
          },
          ol: {
            listStyleType: 'decimal',
            paddingLeft: theme('spacing.6'),
          },
          li: {
            paddingLeft: theme('spacing.1'),
          },
          'li + li': {
            marginTop: theme('spacing.2'),
          },
          'li::marker': {
            fontSize: theme('fontSize.sm')[0],
            fontWeight: theme('fontWeight.semibold'),
          },
          'ol > li::marker': {
            color: 'var(--tw-prose-counters)',
            fontVariantNumeric: 'tabular-nums',
          },
          'ul > li::marker': {
            color: 'var(--tw-prose-bullets)',
          },
          'li > ul': {
            listStyleType: 'circle',
          },
          'li > ol': {
            listStyleType: 'lower-alpha',
          },
          'li :is(ol, ul)': {
            marginTop: theme('spacing.2'),
            marginBottom: 0,
          },
          'li li + li': {
            marginTop: theme('spacing.1'),
          },
          'li > p': {
            marginBlock: 0,
          },
          'li > p + p': {
            marginTop: theme('spacing.2'),
          },
          'p:has(+ :is(ol, ul))': {
            marginBottom: theme('spacing.3'),
          },
          'p + :is(ol, ul)': {
            marginTop: theme('spacing.3'),
          },
          ':is(h2, h3, h4) + *': {
            marginTop: 0,
          },

          // Code blocks
          pre: {
            color: 'var(--tw-prose-pre-code)',
            fontSize: theme('fontSize.sm')[0],
            fontWeight: theme('fontWeight.medium'),
            backgroundColor: 'var(--tw-prose-pre-bg)',
            borderRadius: '9px',
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
            padding: 'clamp(1rem, 3vw, 1.5rem)',
            overflowX: 'auto',
          },
          'pre code': {
            display: 'inline',
            color: 'inherit',
            fontSize: 'inherit',
            fontWeight: 'inherit',
            backgroundColor: 'transparent',
            borderRadius: 0,
            overflowWrap: 'normal',
            padding: 0,
          },

          // Horizontal rules
          hr: {
            marginTop: theme('spacing.10'),
            marginBottom: theme('spacing.10'),
            borderTopWidth: '1px',
            borderColor: 'var(--tw-prose-hr)',
          },

          // Tables
          table: {
            width: '100%',
            tableLayout: 'auto',
            textAlign: 'left',
            fontSize: theme('fontSize.sm')[0],
          },
          thead: {
            borderBottomWidth: '1px',
            borderBottomColor: 'var(--tw-prose-th-borders)',
          },
          'thead th': {
            color: 'var(--tw-prose-headings)',
            fontWeight: theme('fontWeight.semibold'),
            verticalAlign: 'bottom',
            paddingBottom: theme('spacing.2'),
          },
          'thead th:not(:first-child)': {
            paddingLeft: theme('spacing.2'),
          },
          'thead th:not(:last-child)': {
            paddingRight: theme('spacing.2'),
          },
          'tbody tr': {
            borderBottomWidth: '1px',
            borderBottomColor: 'var(--tw-prose-td-borders)',
          },
          'tbody tr:last-child': {
            borderBottomWidth: 0,
          },
          'tbody td': {
            verticalAlign: 'baseline',
          },
          tfoot: {
            borderTopWidth: '1px',
            borderTopColor: 'var(--tw-prose-th-borders)',
          },
          'tfoot td': {
            verticalAlign: 'top',
          },
          ':is(tbody, tfoot) td': {
            paddingTop: theme('spacing.2'),
            paddingBottom: theme('spacing.2'),
          },
          ':is(tbody, tfoot) td:not(:first-child)': {
            paddingLeft: theme('spacing.2'),
          },
          ':is(tbody, tfoot) td:not(:last-child)': {
            paddingRight: theme('spacing.2'),
          },
        },
      },
    }),
    extend: {
      colors: {
        cobalt: {
          50: '#f3f6ff',
          100: '#e7edfd',
          200: '#c4d6ff',
          300: '#96b5ff',
          400: '#6a96ff',
          500: '#5c89f2',
          600: '#4a77e5',
          700: '#355fc4',
          800: '#304b89',
          900: '#263452',
          950: '#19243e',
        },
        zinc: {
          50: '#f9f9f8',
          100: '#eeefed',
          200: '#dfe1e5',
          300: '#c4c8cf',
          400: '#a1a7b2',
          500: '#71716e',
          600: '#555555',
          700: '#41434a',
          800: '#32353d',
          900: '#24262c',
          950: '#181a1e',
        },
        primary: {
          900: '#1a1b1e',
        },
        // light mode
        tremor: {
          brand: {
            faint: '#eff6ff', // blue-50
            muted: '#bfdbfe', // blue-200
            subtle: '#60a5fa', // blue-400
            DEFAULT: '#3b82f6', // blue-500
            emphasis: '#1d4ed8', // blue-700
            inverted: '#ffffff', // white
          },
          background: {
            muted: '#f9fafb', // gray-50
            subtle: '#f3f4f6', // gray-100
            DEFAULT: '#ffffff', // white
            emphasis: '#374151', // gray-700
          },
          border: {
            DEFAULT: '#e5e7eb', // gray-200
          },
          ring: {
            DEFAULT: '#e5e7eb', // gray-200
          },
          content: {
            subtle: '#9ca3af', // gray-400
            DEFAULT: '#6b7280', // gray-500
            emphasis: '#374151', // gray-700
            strong: '#111827', // gray-900
            inverted: '#ffffff', // white
          },
        },
        // dark mode
        'dark-tremor': {
          brand: {
            faint: '#0B1229', // custom
            muted: '#172554', // blue-950
            subtle: '#1e40af', // blue-800
            DEFAULT: '#3b82f6', // blue-500
            emphasis: '#60a5fa', // blue-400
            inverted: '#030712', // gray-950
          },
          background: {
            muted: '#131A2B', // custom
            subtle: '#1f2937', // gray-800
            DEFAULT: '#111827', // gray-900
            emphasis: '#d1d5db', // gray-300
          },
          border: {
            DEFAULT: '#1f2937', // gray-800
          },
          ring: {
            DEFAULT: '#1f2937', // gray-800
          },
          content: {
            subtle: '#4b5563', // gray-600
            DEFAULT: '#6b7280', // gray-600
            emphasis: '#e5e7eb', // gray-200
            strong: '#f9fafb', // gray-50
            inverted: '#000000', // black
          },
        },
      },

      fontFamily: {
        sans: ['var(--font-sans)', ...fontFamily.sans],
      },

      animation: {
        typing: 'typing-pulse 1.35s steps(1, end) infinite',
      },

      boxShadow: {
        // light
        'tremor-input': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'tremor-card':
          '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'tremor-dropdown':
          '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        // dark
        'dark-tremor-input': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'dark-tremor-card':
          '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'dark-tremor-dropdown':
          '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      },

      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '10px',
        lg: 'var(--radius-control)',
        xl: '16px',
        '2xl': 'var(--radius-card)',
        'tremor-small': '0.375rem',
        'tremor-default': '0.5rem',
        'tremor-full': '9999px',
      },

      fontSize: {
        'tremor-label': ['0.75rem'],
        'tremor-default': ['0.875rem', { lineHeight: '1.25rem' }],
        'tremor-title': ['1.125rem', { lineHeight: '1.75rem' }],
        'tremor-metric': ['1.875rem', { lineHeight: '2.25rem' }],
      },
    },
  },
  safelist: [
    {
      pattern:
        /^(bg-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950))$/,
      variants: ['hover', 'ui-selected'],
    },
    {
      pattern:
        /^(text-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950))$/,
      variants: ['hover', 'ui-selected'],
    },
    {
      pattern:
        /^(border-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950))$/,
      variants: ['hover', 'ui-selected'],
    },
    {
      pattern:
        /^(ring-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950))$/,
    },
    {
      pattern:
        /^(stroke-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950))$/,
    },
    {
      pattern:
        /^(fill-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950))$/,
    },
  ],
  plugins: [
    require('@tailwindcss/typography'),
    require('@headlessui/tailwindcss'),
  ],
}
