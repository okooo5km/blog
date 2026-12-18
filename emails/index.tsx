import { Button } from '@react-email/button'
import { Html } from '@react-email/html'
import * as React from 'react'

import { emailStyles } from './_components'

export default function Email() {
  return (
    <Html>
      <Button
        pX={20}
        pY={12}
        href="https://example.com"
        style={emailStyles.primary}
      >
        Click me
      </Button>
    </Html>
  )
}
