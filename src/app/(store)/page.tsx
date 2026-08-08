import Link from "next/link";
import { PackageSearch } from "lucide-react";
import {
  getCatalogProducts,
  getCategories,
} from "@/features/catalog/queries";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type HomePageProps = {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
  }>;
};

const sortOptions = [
  { value: "newest", label: "最新上架" },
  { value: "price-asc", label: "价格从低到高" },
  { value: "price-desc", label: "价格从高到低" },
];

export default async function HomePage({ searchParams }: HomePageProps) {
  const { q, category, sort = "newest" } = await searchParams;
  const [products, categories] = await Promise.all([
    getCatalogProducts({ q, category, sort }),
    getCategories(),
  ]);

  const hasFilters = Boolean(q || category);
  const activeSort = sortOptions.some((option) => option.value === sort)
    ? sort
    : "newest";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <section className="mb-6 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {hasFilters ? "搜索结果" : "Mini Mall 精选好物"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {hasFilters
              ? `找到 ${products.length} 件商品`
              : "一站式浏览、加购、下单，体验完整电商流程。"}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Link href="/">
            <Button
              variant={!category ? "secondary" : "ghost"}
              size="sm"
              className="h-8"
            >
              全部
            </Button>
          </Link>
          {categories.map((item) => (
            <Link
              key={item.id}
              href={`/?category=${item.slug}`}
              aria-current={category === item.slug ? "page" : undefined}
            >
              <Button
                variant={category === item.slug ? "secondary" : "ghost"}
                size="sm"
                className="h-8"
              >
                {item.name}
              </Button>
            </Link>
          ))}
        </div>
      </section>

      <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
        <span>排序</span>
        <div className="flex rounded-lg border bg-card p-0.5">
          {sortOptions.map((option) => (
            <Link
              key={option.value}
              href={buildCatalogUrl({ q, category, sort: option.value })}
              className={cn(
                "rounded-md px-3 py-1.5 transition-colors",
                activeSort === option.value
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted",
              )}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
          <PackageSearch className="size-10 text-muted-foreground" />
          <p className="font-medium">没有找到匹配的商品</p>
          <p className="text-sm text-muted-foreground">
            试试调整关键词或分类筛选。
          </p>
          <Link href="/">
            <Button variant="secondary">查看全部商品</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function buildCatalogUrl({
  q,
  category,
  sort,
}: {
  q?: string;
  category?: string;
  sort: string;
}) {
  const params = new URLSearchParams();
  if (q) {
    params.set("q", q);
  }
  if (category) {
    params.set("category", category);
  }
  if (sort !== "newest") {
    params.set("sort", sort);
  }
  const query = params.toString();
  return query ? `/?${query}` : "/";
}
