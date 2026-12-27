interface EmptyStateProps {
  image?: string
  title?: string
  description: string
}

export default function EmptyState({ image, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800">
      {image && (
        <img src={image} alt="" className="w-40 mb-4 opacity-85" />
      )}
      {title && (
        <h2 className="text-base font-bold uppercase tracking-wider text-zinc-900 dark:text-white mb-1">{title}</h2>
      )}
      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md">{description}</p>
    </div>
  )
}
