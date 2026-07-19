import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import collectionsData from "./collections.seed.json";
import productsData from "./products.seed.json";
import galleryData from "./gallery.seed.json";

const prisma = new PrismaClient();

const CATEGORY_ENUM: Record<string, string> = {
  Batik: "Batik",
  "Songket and Tenun": "SongketTenun",
  Kebaya: "Kebaya",
  "Accessories and Jewelry": "AccessoriesJewelry",
  Bag: "Bag",
  Jewelry: "Jewelry",
  Plate: "Plate",
  "Other Accessories": "OtherAccessories",
};

function toCategoryEnum(category: string) {
  return CATEGORY_ENUM[category] ?? category;
}

async function main() {
  console.log("Seeding collections...");
  const slugToId: Record<string, string> = {};

  for (const c of collectionsData as any[]) {
    const created = await prisma.collection.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        tagline: c.tagline,
        description: c.description,
        image: c.image,
      },
      create: {
        slug: c.slug,
        name: c.name,
        tagline: c.tagline,
        description: c.description,
        image: c.image,
      },
    });
    slugToId[c.slug] = created.id;
  }

  console.log("Seeding products...");
  for (const p of productsData as any[]) {
    const collectionId = slugToId[p.collection];
    if (!collectionId) {
      console.warn(`Skipping product ${p.slug}: unknown collection ${p.collection}`);
      continue;
    }

    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        code: p.code,
        name: p.name,
        price: p.price,
        shortDescription: p.shortDescription,
        description: p.description,
        category: toCategoryEnum(p.category) as any,
        featured: !!p.featured,
        collectionId,
      },
      create: {
        code: p.code,
        slug: p.slug,
        name: p.name,
        price: p.price,
        shortDescription: p.shortDescription,
        description: p.description,
        category: toCategoryEnum(p.category) as any,
        featured: !!p.featured,
        collectionId,
      },
    });

    // reset images & specs so re-seeding is idempotent
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.specification.deleteMany({ where: { productId: product.id } });

    if (Array.isArray(p.images)) {
      await prisma.productImage.createMany({
        data: p.images.map((url: string, idx: number) => ({
          url,
          order: idx,
          productId: product.id,
        })),
      });
    }

    if (Array.isArray(p.specifications)) {
      await prisma.specification.createMany({
        data: p.specifications.map((s: { label: string; value: string }, idx: number) => ({
          label: s.label,
          value: s.value,
          order: idx,
          productId: product.id,
        })),
      });
    }
  }

  console.log("Seeding gallery items...");
  for (const g of galleryData as any[]) {
    await prisma.galleryItem.upsert({
      where: { slug: g.slug },
      update: {
        title: g.title,
        description: g.description,
        date: g.date,
        image: g.image,
        tag: g.tag,
      },
      create: {
        slug: g.slug,
        title: g.title,
        description: g.description,
        date: g.date,
        image: g.image,
        tag: g.tag,
      },
    });
  }

  console.log("Seeding demo admin user...");
  const passwordHash = await bcrypt.hash("Admin123!", 10);
  await prisma.user.upsert({
    where: { email: "admin@rizalheritage.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@rizalheritage.com",
      password: passwordHash,
      role: "ADMIN",
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
