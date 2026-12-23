'use client'

import Image from 'next/image'

import { ProductPrice } from '~/app/(main)/ProductPrice'
import { useCopy } from '~/components/Language'
import { Container } from '~/components/ui/Container'
import type { HeroPhoto } from '~/sanity/queries'

import styles from './Photos.module.css'

export function Photos({ photos }: { photos: HeroPhoto[] }) {
  const t = useCopy()

  if (!photos.length) return null

  return (
    <Container className="mt-5 sm:mt-9">
      <ul className={styles.gallery} role="list" aria-label={t('高光')}>
        {photos.map(({ _key, image, title, description, url }, index) => {
          const href = title && url && /^https?:\/\//i.test(url) ? url : null
          const content = (
            <>
              <Image
                src={image}
                fill
                loading={index < 6 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                sizes="(min-width: 64rem) 158px, (min-width: 48rem) 214px, (min-width: 32rem) 30vw, 46vw"
                alt=""
                className="object-cover object-top"
              />
              <ProductPrice productId={`product-${_key}`} highlight />
              {(title || description) && (
                <span className={styles.label}>
                  {title && <strong>{title}</strong>}
                  {description && <span>{description}</span>}
                </span>
              )}
            </>
          )
          return (
            <li key={_key}>
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`os-card interactive-card ${styles.poster}`}
                >
                  {content}
                </a>
              ) : (
                <div className={`os-card ${styles.poster}`}>{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </Container>
  )
}
