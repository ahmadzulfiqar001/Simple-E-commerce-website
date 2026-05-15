export default function Skeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card overflow-hidden animate-pulse">
          <div className="bg-gray-200 dark:bg-gray-800 h-52 w-full" />
          <div className="p-4 space-y-3">
            <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
            <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
            <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-full mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}
