import { Router } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { z } from "zod";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const collections = await prisma.collection.findMany({
      orderBy: { createdAt: "asc" },
    });
    res.json(collections);
  })
);

router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const collection = await prisma.collection.findUnique({
      where: { slug: req.params.slug },
      include: {
        products: {
          include: { images: { orderBy: { order: "asc" } } },
        },
      },
    });
    if (!collection) throw new ApiError(404, "Collection not found");
    res.json(collection);
  })
);

const collectionSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  image: z.string().url(),
});

router.post(
  "/",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = collectionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, parsed.error.errors.map((e) => e.message).join(", "));
    }
    const created = await prisma.collection.create({ data: parsed.data });
    res.status(201).json(created);
  })
);

router.put(
  "/:slug",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = collectionSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, parsed.error.errors.map((e) => e.message).join(", "));
    }
    const updated = await prisma.collection.update({
      where: { slug: req.params.slug },
      data: parsed.data,
    });
    res.json(updated);
  })
);

router.delete(
  "/:slug",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.collection.delete({ where: { slug: req.params.slug } });
    res.status(204).send();
  })
);

export default router;
