export default function BlockedPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="os-card p-6 text-center sm:p-10">
        <h1 className="mb-4 text-2xl font-bold tracking-tight">
          我已禁止你的访问权限
        </h1>
        <span className="text-sm">
          如果你认为你不应该被禁，请联系我的邮箱{' '}
          <a
            href="mailto:hi@5km.studio"
            className="font-medium text-[var(--link)] underline"
          >
            hi@5km.studio
          </a>
        </span>
      </div>
    </main>
  )
}

export const revalidate = 3600 // 1 hour
