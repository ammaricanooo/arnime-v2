interface PageHeaderProps {
  title: string
  description?: string
  action?: React.ReactNode
}

export default function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-7 border-b border-zinc-300 dark:border-zinc-800">
      <div>
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
