'use client'

import Image from 'next/image'

import { BatonPrice } from '~/app/(main)/BatonPrice'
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
                loading={index < 4 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                sizes="(min-width: 1024px) 240px, (min-width: 768px) 160px, 46vw"
                alt=""
                className="object-cover object-top"
              />
              {_key === 'baton' && <BatonPrice highlight />}
              {(title || description) && (
                <span className={styles.label}>
                  {title && <strong className="truncate">{title}</strong>}
                  {description && (
                    <span className="truncate">{description}</span>
                  )}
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
