"use client";

import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import SearchBar from "@/components/SearchBar";
import FilterBar from "@/components/FilterBar";
import ProductCard from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/Skeletons";
import { useDebounce } from "@/hooks/useDebounce";
import { Product, Collection } from "@/types";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "Batik", label: "Batik" },
  { value: "Songket and Tenun", label: "Songket and Tenun" },
  { value: "Kebaya", label: "Kebaya" },
  { value: "Accessories and Jewelry", label: "Accessories and Jewelry" },
  { value: "Bag", label: "Bag" },
  { value: "Jewelry", label: "Jewelry" },
  { value: "Plate", label: "Plate" },
  { value: "Other Accessories", label: "Other Accessories" },
];

export default function ProductsClient({
  initialProducts,
  collections,
}: {
  initialProducts: Product[];
  collections: Collection[];
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState("all");
  const [collection, setCollection] = useState("all");
  const [loading, setLoading] = useState(true);
  const debouncedQuery = useDebounce(query, 300);

  const collectionOptions = [
    { value: "all", label: "All Collections" },
    ...collections.map((c) => ({ value: c.slug, label: c.name })),
  ];

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return initialProducts.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        collections
          .find((c) => c.slug === p.collection)
          ?.name.toLowerCase()
          .includes(q);
      const matchesCategory = category === "all" || p.category === category;
      const matchesCollection =
        collection === "all" || p.collection === collection;
      return matchesQuery && matchesCategory && matchesCollection;
    });
  }, [initialProducts, collections, debouncedQuery, category, collection]);

  return (
    <>
      <div className="mb-12 max-w-2xl">
        <p className="eyebrow mb-3">Full Catalog</p>
        <h1 className="font-display text-4xl sm:text-5xl text-ivory">
          All Products
        </h1>
        <p className="text-muted mt-4">
          {initialProducts.length} pieces, made to order by our artisan workshops.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10">
        <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
          <SearchBar value={query} onChange={setQuery} />
          <FilterBar
            title="Category"
            options={CATEGORY_OPTIONS}
            active={category}
            onChange={setCategory}
          />
          <FilterBar
            title="Collection"
            options={collectionOptions}
            active={collection}
            onChange={setCollection}
          />
        </aside>

        <div>
          {loading ? (
            <ProductGridSkeleton />
          ) : filtered.length === 0 ? (
            <div className="border border-line py-24 text-center">
              <p className="text-muted">
                No products match your search. Try a different keyword or
                clear the filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-12">
              {filtered.map((p, i) => (
                <ProductCard product={p} key={p.id} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
