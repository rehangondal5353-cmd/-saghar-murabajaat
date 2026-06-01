export default function ProductLoading() {
  return (
    <div className="bg-white">
      <div className="container-px mx-auto max-w-7xl py-8">
        <div className="skeleton h-4 w-64 rounded" />
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="skeleton aspect-square w-full rounded-2xl" />
            <div className="mt-4 grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton aspect-square rounded-xl" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="skeleton h-6 w-24 rounded-full" />
            <div className="skeleton h-9 w-3/4 rounded" />
            <div className="skeleton h-5 w-40 rounded" />
            <div className="skeleton h-8 w-32 rounded" />
            <div className="skeleton h-px w-full" />
            <div className="skeleton h-11 w-full rounded-xl" />
            <div className="skeleton h-11 w-full rounded-xl" />
            <div className="skeleton h-13 w-full rounded-xl" />
            <div className="mt-2 grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-12 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
