export default function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="skeleton aspect-square w-full" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-7 w-24 rounded-lg" />
        <div className="skeleton h-5 w-20 rounded" />
        <div className="skeleton h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}
