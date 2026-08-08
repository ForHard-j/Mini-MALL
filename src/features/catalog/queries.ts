import { db } from "@/lib/db";

export type CatalogQuery = {
  q?: string;
  category?: string;
  sort?: string;
};

export async function getCategories() {
  return db.category.findMany({
    orderBy: { name: "asc" },
  });
}

export async function getCatalogProducts(query: CatalogQuery) {
  const where = {
    published: true,
    ...(query.category ? { category: { slug: query.category } } : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q } },
            { description: { contains: query.q } },
          ],
        }
      : {}),
  };

  const orderBy =
    query.sort === "price-asc"
      ? { priceCents: "asc" as const }
      : query.sort === "price-desc"
        ? { priceCents: "desc" as const }
        : { createdAt: "desc" as const };

  return db.product.findMany({
    where,
    orderBy,
    include: { category: true },
  });
}

export async function getProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug, published: true },
    include: { category: true },
  });
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string,
  limit = 4,
) {
  return db.product.findMany({
    where: {
      published: true,
      categoryId,
      id: { not: productId },
    },
    include: { category: true },
    take: limit,
    orderBy: { createdAt: "desc" },
  });
}
