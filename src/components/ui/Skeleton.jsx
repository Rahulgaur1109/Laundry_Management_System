const Skeleton = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-lg bg-slate-200/90 dark:bg-slate-700/60 ${className}`}
    aria-hidden="true"
  />
)

export const PageSkeleton = () => (
  <div className="space-y-4">
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <Skeleton className="h-72 xl:col-span-2" />
      <Skeleton className="h-72" />
    </div>
    <Skeleton className="h-64" />
  </div>
)

export default Skeleton
