import Image from 'next/image'

export function Photos({ photos }: { photos: string[] }) {
  if (!photos.length) return null
  return (
    <div className="mt-6">
      <div className="-my-4 flex w-full snap-x snap-proximity scroll-pl-4 justify-start gap-4 overflow-x-auto px-4 py-4 sm:gap-6 md:justify-center md:overflow-x-hidden md:px-0">
        {photos.map((image, idx) => (
          <div
            key={image}
            style={{
              '--photo-width': `${Math.min(100 / photos.length, 40)}vw`,
            }}
            className={`os-card relative h-40 w-[calc(50vw-4rem)] flex-none snap-start overflow-hidden border-4 border-[var(--paper)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[1.02] md:h-60 md:w-[calc(var(--photo-width)-1.5rem)] ${idx % 2 === 0 ? 'rotate-2' : '-rotate-2'}`}
          >
            <Image
              src={image}
              alt=""
              fill
              sizes="(min-width: 768px) 25vw, 50vw"
              priority={idx < 2}
              className="pointer-events-none select-none object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
