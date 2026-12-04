'use client'

import { SignIn, SignUp } from '@clerk/nextjs'

import { ClerkIsland } from './ClerkIsland'

export function SignInIsland() {
  return (
    <ClerkIsland>
      <SignIn />
    </ClerkIsland>
  )
}

export function SignUpIsland() {
  return (
    <ClerkIsland>
      <SignUp />
    </ClerkIsland>
  )
}
