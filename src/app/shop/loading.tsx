import ProductCardSkeleton from "@/components/shop/ProductCardSkeleton";

export default function ShopLoading() {
  return (
    <div className="bg-white">
      <div className="container-px mx-auto max-w-7xl py-10">
        <div className="skeleton h-9 w-48 rounded-lg" />
        <div className="mt-6 flex flex-col gap-8 lg:flex-row">
          <div className="hidden w-60 shrink-0 lg:block">
            <div className="skeleton h-[420px] w-full rounded-2xl" />
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
