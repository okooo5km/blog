import { SignUpIsland } from '~/components/clerk/AuthIslands'
import { Container } from '~/components/ui/Container'

export default function Page() {
  return (
    <Container className="mt-24 flex items-center justify-center">
      <SignUpIsland />
    </Container>
  )
}
