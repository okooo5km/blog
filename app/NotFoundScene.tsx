'use client'

import Spline from '@splinetool/react-spline'

import { url } from '~/lib'

export default function NotFoundScene() {
  return <Spline scene={url('macbook.splinecode').href} />
}
