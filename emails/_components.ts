export { Body } from '@react-email/body'
export { Button } from '@react-email/button'
export { Container } from '@react-email/container'
export { Head } from '@react-email/head'
export { Heading } from '@react-email/heading'
export { Hr } from '@react-email/hr'
export { Html } from '@react-email/html'
export { Img } from '@react-email/img'
export { Link } from '@react-email/link'
export { Preview } from '@react-email/preview'
export { Row } from '@react-email/row'
export { Section } from '@react-email/section'
export { Tailwind } from '@react-email/tailwind'
export { Text } from '@react-email/text'

// Email clients need inline styles and solid fallbacks for gradients and shadows.
export const emailStyles = {
  canvas: {
    backgroundColor: '#f5f5f3',
    backgroundImage:
      'repeating-linear-gradient(90deg,#f5f5f3 0px,#f5f5f3 2px,#f7f7f6 2px,#f7f7f6 4px)',
    color: '#333333',
    fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
    margin: 0,
    padding: '32px 12px',
  },
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e4e4e1',
    borderRadius: '20px',
    cornerShape: 'superellipse(1.55)',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    maxWidth: '465px',
    padding: '24px',
    tableLayout: 'fixed',
    overflowWrap: 'anywhere',
  },
  heading: {
    fontSize: '21px',
    lineHeight: '30px',
    fontWeight: 600,
    margin: '0 0 20px',
    paddingBottom: '16px',
    borderBottom: '1px solid #ecece9',
  },
  panel: {
    backgroundColor: '#f4f4f2',
    border: '1px solid #dfdfdc',
    borderRadius: '13px',
    cornerShape: 'superellipse(1.55)',
    padding: '0 14px',
    fontSize: '14px',
    lineHeight: '24px',
  },
  primary: {
    backgroundColor: '#4a77e5',
    backgroundImage: 'linear-gradient(#5c89f2, #4a77e5)',
    border: '1px solid #4a77e5',
    borderRadius: '13px',
    cornerShape: 'superellipse(1.55)',
    boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 600,
  },
  link: { color: '#4a77e5', wordBreak: 'break-all' },
  divider: { borderColor: '#ecece9', margin: '24px 0' },
} as const
