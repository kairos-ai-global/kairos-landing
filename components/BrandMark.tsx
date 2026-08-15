export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" role="img" aria-label="Kairos" fill="none">
      <path d="M4 3 L14 16 L4 29 L10.5 29 L20.5 16 L10.5 3 Z" fill="currentColor" />
      <path d="M18.5 16 L28 3 L21.5 3 L15.5 11.2 Z" fill="currentColor" opacity=".55" />
      <path d="M15.5 20.8 L21.5 29 L28 29 L18.5 16 Z" fill="currentColor" opacity=".55" />
    </svg>
  )
}
