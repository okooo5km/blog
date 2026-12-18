import { proxy } from 'valtio'

import { type GuestbookDto } from '~/db/dto/guestbook.dto'

export const guestbookState = proxy<{
  replyingTo: GuestbookDto | null
}>({
  replyingTo: null,
})

export function setReplyingTo(message: GuestbookDto | null) {
  guestbookState.replyingTo = message
}
