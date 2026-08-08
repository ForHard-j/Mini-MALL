import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const products = [
  {
    slug: "wireless-noise-cancelling-headphones",
    name: "云感无线降噪耳机",
    description:
      "40 小时续航，自适应主动降噪，柔软耳罩适合长时间佩戴。支持多设备快速切换。",
    priceCents: 69900,
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&auto=format&fit=crop",
    category: "数码影音",
    stock: 42,
  },
  {
    slug: "retro-running-sneakers",
    name: "复古缓震跑步鞋",
    description:
      "轻量网面鞋身搭配缓震中底，城市通勤与日常慢跑都能轻松应对。",
    priceCents: 45900,
    imageUrl:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&auto=format&fit=crop",
    category: "运动户外",
    stock: 28,
  },
  {
    slug: "canvas-daypack",
    name: "城市帆布双肩包",
    description:
      "16 英寸电脑仓、防泼水帆布和可调节胸带，满足通勤与短途出行。",
    priceCents: 25900,
    imageUrl:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&auto=format&fit=crop",
    category: "箱包配件",
    stock: 55,
  },
  {
    slug: "smart-watch-sport",
    name: "运动智能手表",
    description:
      "全天心率与睡眠监测，50 米防水，7 天长续航，支持百余种运动模式。",
    priceCents: 129900,
    imageUrl:
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=900&auto=format&fit=crop",
    category: "数码影音",
    stock: 18,
  },
  {
    slug: "manual-coffee-maker",
    name: "手冲咖啡壶套装",
    description:
      "细口壶与分享壶组合，温润木质手柄，让居家手冲更有仪式感。",
    priceCents: 18900,
    imageUrl:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=900&auto=format&fit=crop",
    category: "家居生活",
    stock: 36,
  },
  {
    slug: "mechanical-keyboard-75",
    name: "75% 三模机械键盘",
    description:
      "Gasket 结构、热插拔轴体和三模连接，兼顾办公敲击与桌面颜值。",
    priceCents: 54900,
    imageUrl:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900&auto=format&fit=crop",
    category: "数码影音",
    stock: 24,
  },
  {
    slug: "instant-camera",
    name: "拍立得相机",
    description:
      "复古机身搭配自动曝光，一键记录聚会与旅行中的鲜活瞬间。",
    priceCents: 89900,
    imageUrl:
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=900&auto=format&fit=crop",
    category: "数码影音",
    stock: 12,
  },
  {
    slug: "classic-wrist-watch",
    name: "极简石英腕表",
    description:
      "36mm 精钢表壳搭配矿物玻璃镜面，简约盘面适合日常通勤。",
    priceCents: 35900,
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&auto=format&fit=crop",
    category: "箱包配件",
    stock: 31,
  },
];

async function main() {
  const adminPassword = await bcrypt.hash("admin123456", 10);
  const demoPassword = await bcrypt.hash("demo123456", 10);

  await prisma.user.upsert({
    where: { email: "admin@minimall.dev" },
    update: {},
    create: {
      email: "admin@minimall.dev",
      name: "管理员",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "demo@minimall.dev" },
    update: {},
    create: {
      email: "demo@minimall.dev",
      name: "演示用户",
      passwordHash: demoPassword,
      role: "USER",
    },
  });

  const categoryNames = [
    "数码影音",
    "运动户外",
    "家居生活",
    "箱包配件",
  ];

  for (const name of categoryNames) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: {
        name,
        slug: name
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^\p{L}\p{N}-]/gu, ""),
      },
    });
  }

  const categories = await prisma.category.findMany();
  const categoryBySlug = new Map(
    categories.map((category) => [category.name, category]),
  );

  for (const product of products) {
    const category = categoryBySlug.get(product.category);
    if (!category) {
      throw new Error(`Missing category: ${product.category}`);
    }
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
        stock: product.stock,
        published: true,
        categoryId: category.id,
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
        stock: product.stock,
        published: true,
        categoryId: category.id,
      },
    });
  }

  console.log("Seed completed: 2 users, 4 categories, 8 products.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
