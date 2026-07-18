import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { requireAuth, requireAdmin } from "../middleware/auth";

const router = Router();

const categoryMap: Record<string, string> = {
  Batik: "Batik",
  "Songket and Tenun": "SongketTenun",
  Kebaya: "Kebaya",
  "Accessories and Jewelry": "AccessoriesJewelry",
  Bag: "Bag",
  Jewelry: "Jewelry",
  Plate: "Plate",
  "Other Accessories": "OtherAccessories",
};

// GET /api/products?search=&category=&collection=&featured=&page=&pageSize=
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search, category, collection, featured, page = "1", pageSize = "12" } = req.query as Record<
      string,
      string
    >;

    const where: Prisma.ProductWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { shortDescription: { contains: search } },
        { code: { contains: search } },
      ];
    }
    if (category && categoryMap[category]) {
      where.category = categoryMap[category] as any;
    }
    if (collection) {
      where.collection = { slug: collection };
    }
    if (featured === "true") {
      where.featured = true;
    }

    const take = Math.min(parseInt(pageSize, 10) || 12, 100);
    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const skip = (currentPage - 1) * take;

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { order: "asc" } },
          collection: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      items,
      pagination: {
        page: currentPage,
        pageSize: take,
        total,
        totalPages: Math.ceil(total / take) || 1,
      },
    });
  })
);

router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        images: { orderBy: { order: "asc" } },
        specifications: { orderBy: { order: "asc" } },
        collection: true,
      },
    });
    if (!product) throw new ApiError(404, "Product not found");
    res.json(product);
  })
);

router.get(
  "/:slug/related",
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
    if (!product) throw new ApiError(404, "Product not found");

    const related = await prisma.product.findMany({
      where: {
        id: { not: product.id },
        OR: [{ collectionId: product.collectionId }, { category: product.category }],
      },
      include: { images: { orderBy: { order: "asc" } }, collection: true },
      take: 4,
    });
    res.json(related);
  })
);

const specSchema = z.object({ label: z.string().min(1), value: z.string().min(1) });

const productSchema = z.object({
  code: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  price: z.number().int().nonnegative(),
  shortDescription: z.string().min(1),
  description: z.string().min(1),
  collectionSlug: z.string().min(1),
  category: z.enum([
    "Batik",
    "Songket and Tenun",
    "Kebaya",
    "Accessories and Jewelry",
    "Bag",
    "Jewelry",
    "Plate",
    "Other Accessories",
  ]),
  images: z.array(z.string().url()).min(1),
  specifications: z.array(specSchema).default([]),
  featured: z.boolean().optional(),
});

router.post(
  "/",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, parsed.error.errors.map((e) => e.message).join(", "));
    }
    const data = parsed.data;

    const collection = await prisma.collection.findUnique({ where: { slug: data.collectionSlug } });
    if (!collection) throw new ApiError(400, `Unknown collection: ${data.collectionSlug}`);

    const product = await prisma.product.create({
      data: {
        code: data.code,
        slug: data.slug,
        name: data.name,
        price: data.price,
        shortDescription: data.shortDescription,
        description: data.description,
        category: categoryMap[data.category] as any,
        featured: data.featured ?? false,
        collectionId: collection.id,
        images: { create: data.images.map((url, idx) => ({ url, order: idx })) },
        specifications: {
          create: data.specifications.map((s, idx) => ({ label: s.label, value: s.value, order: idx })),
        },
      },
      include: { images: true, specifications: true },
    });

    res.status(201).json(product);
  })
);

router.put(
  "/:slug",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, parsed.error.errors.map((e) => e.message).join(", "));
    }
    const data = parsed.data;

    const existing = await prisma.product.findUnique({ where: { slug: req.params.slug } });
    if (!existing) throw new ApiError(404, "Product not found");

    let collectionId = existing.collectionId;
    if (data.collectionSlug) {
      const collection = await prisma.collection.findUnique({ where: { slug: data.collectionSlug } });
      if (!collection) throw new ApiError(400, `Unknown collection: ${data.collectionSlug}`);
      collectionId = collection.id;
    }

    if (data.images) {
      await prisma.productImage.deleteMany({ where: { productId: existing.id } });
    }
    if (data.specifications) {
      await prisma.specification.deleteMany({ where: { productId: existing.id } });
    }

    const updated = await prisma.product.update({
      where: { slug: req.params.slug },
      data: {
        ...(data.code && { code: data.code }),
        ...(data.slug && { slug: data.slug }),
        ...(data.name && { name: data.name }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.shortDescription && { shortDescription: data.shortDescription }),
        ...(data.description && { description: data.description }),
        ...(data.category && { category: categoryMap[data.category] as any }),
        ...(data.featured !== undefined && { featured: data.featured }),
        collectionId,
        ...(data.images && {
          images: { create: data.images.map((url, idx) => ({ url, order: idx })) },
        }),
        ...(data.specifications && {
          specifications: {
            create: data.specifications.map((s, idx) => ({ label: s.label, value: s.value, order: idx })),
          },
        }),
      },
      include: { images: true, specifications: true },
    });

    res.json(updated);
  })
);

router.delete(
  "/:slug",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.product.delete({ where: { slug: req.params.slug } });
    res.status(204).send();
  })
);

export default router;
