export default function CardSkeleton() {
  return (
    <div className="animate-pulse bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800">
      <div className="aspect-3/4 bg-zinc-200 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800" />
      <div className="p-2.5 space-y-2">
        <div className="h-3 bg-zinc-200 dark:bg-zinc-800 w-full" />
        <div className="h-2.5 bg-zinc-200 dark:bg-zinc-800 w-2/3" />
      </div>
    </div>
  )
}
