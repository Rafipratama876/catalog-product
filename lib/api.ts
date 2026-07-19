import { Product, Collection, GalleryItem, Category, AuthUser, Cart } from "@/types";

// Used by Server Components (products, collections, gallery) — these run
// inside the Docker container, so this must resolve on Docker's internal
// network (e.g. http://backend:4000), never "localhost".
const API_URL = process.env.API_URL || "http://localhost:4000";

// Used by client-side auth calls in AuthProvider.tsx — these run in the
// user's browser, so this must be a URL the browser can actually reach:
// http://localhost:4000 works for local docker-compose testing (the port
// is published to the host), but must be the public API URL/reverse-proxy
// path (e.g. https://yourdomain.com/api) once deployed. Baked in at build
// time, so changing it requires a rebuild — see docker-compose.yml.
const BROWSER_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// The backend stores category as a Prisma enum identifier (no spaces);
// this maps it back to the display string used throughout the frontend.
const CATEGORY_DISPLAY: Record<string, Category> = {
  Batik: "Batik",
  SongketTenun: "Songket and Tenun",
  Kebaya: "Kebaya",
  AccessoriesJewelry: "Accessories and Jewelry",
  Bag: "Bag",
  Jewelry: "Jewelry",
  Plate: "Plate",
  OtherAccessories: "Other Accessories",
};

function fromApiCategory(category: string): Category {
  return CATEGORY_DISPLAY[category] ?? (category as Category);
}

type ApiImage = { url: string; order: number };
type ApiSpec = { label: string; value: string; order: number };
type ApiCollection = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
};
type ApiProduct = {
  id: string;
  code: string;
  slug: string;
  name: string;
  price: number;
  shortDescription: string;
  description: string;
  category: string;
  featured: boolean;
  images: ApiImage[];
  specifications: ApiSpec[];
  collection: ApiCollection | { slug: string };
};
type ApiGalleryItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  image: string;
  tag: GalleryItem["tag"];
};

function mapProduct(p: ApiProduct): Product {
  return {
    id: p.id,
    code: p.code,
    slug: p.slug,
    name: p.name,
    price: p.price,
    shortDescription: p.shortDescription,
    description: p.description,
    collection: p.collection.slug,
    category: fromApiCategory(p.category),
    images: (p.images ?? []).map((img) => img.url),
    specifications: (p.specifications ?? []).map((s) => ({ label: s.label, value: s.value })),
    featured: p.featured,
  };
}

function mapCollection(c: ApiCollection): Collection {
  return {
    slug: c.slug,
    name: c.name,
    tagline: c.tagline,
    description: c.description,
    image: c.image,
  };
}

function mapGalleryItem(g: ApiGalleryItem): GalleryItem {
  return {
    id: g.id,
    slug: g.slug,
    title: g.title,
    description: g.description,
    date: g.date,
    image: g.image,
    tag: g.tag,
  };
}

async function apiFetch<T>(path: string, revalidateSeconds?: number): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    // Always fetch fresh data by default so edits made directly in the
    // database (or later, an admin panel) show up immediately. Pass a
    // revalidateSeconds value to opt a specific call into ISR-style
    // caching once you need the performance and staleness is acceptable.
    ...(revalidateSeconds !== undefined
      ? { next: { revalidate: revalidateSeconds } }
      : { cache: "no-store" as const }),
  });
  if (!res.ok) {
    throw new Error(`API request failed: ${path} (${res.status})`);
  }
  return res.json();
}

// ---- Products ----

export async function getProducts(params?: {
  search?: string;
  category?: string;
  collection?: string;
  featured?: boolean;
}): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.category && params.category !== "all") query.set("category", params.category);
  if (params?.collection && params.collection !== "all") query.set("collection", params.collection);
  if (params?.featured) query.set("featured", "true");
  query.set("pageSize", "100"); // catalog is small enough to fetch in one page

  const data = await apiFetch<{ items: ApiProduct[] }>(`/api/products?${query.toString()}`);
  return data.items.map(mapProduct);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return getProducts({ featured: true });
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  try {
    const data = await apiFetch<ApiProduct>(`/api/products/${slug}`);
    return mapProduct(data);
  } catch {
    return undefined;
  }
}

export async function getRelatedProducts(slug: string): Promise<Product[]> {
  const data = await apiFetch<ApiProduct[]>(`/api/products/${slug}/related`);
  return data.map(mapProduct);
}

// ---- Collections ----

export async function getCollections(): Promise<Collection[]> {
  const data = await apiFetch<ApiCollection[]>("/api/collections");
  return data.map(mapCollection);
}

export async function getCollection(
  slug: string
): Promise<(Collection & { products: Product[] }) | undefined> {
  try {
    const data = await apiFetch<ApiCollection & { products: ApiProduct[] }>(`/api/collections/${slug}`);
    return { ...mapCollection(data), products: data.products.map(mapProduct) };
  } catch {
    return undefined;
  }
}

// ---- Gallery ----

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const data = await apiFetch<ApiGalleryItem[]>("/api/gallery");
  return data.map(mapGalleryItem);
}

// ---- Auth ----

type AuthResponse = { token: string; user: AuthUser };

async function authFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BROWSER_API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return authFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function register(data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<AuthResponse> {
  return authFetch<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getMe(token: string): Promise<AuthUser> {
  return authFetch<AuthUser>("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

// ---- Search (browser-side, for the navbar search overlay) ----

export async function searchProducts(query: string, limit = 6): Promise<Product[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const params = new URLSearchParams({ search: trimmed, pageSize: String(limit) });
  const data = await authFetch<{ items: ApiProduct[] }>(`/api/products?${params.toString()}`);
  return data.items.map(mapProduct);
}

// ---- Cart ----
// All cart calls run in the browser (triggered by "Add to cart" clicks,
// the cart drawer, etc.), so — like auth — they use BROWSER_API_URL and
// require the caller to pass a bearer token explicitly.

type ApiCartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    slug: string;
    code: string;
    name: string;
    price: number;
    image: string | null;
  };
};
type ApiCart = { id: string; items: ApiCartItem[]; totalItems: number; totalPrice: number };

function mapCart(c: ApiCart): Cart {
  return {
    items: c.items.map((item) => ({
      id: item.id,
      productId: item.product.id,
      slug: item.product.slug,
      name: item.product.name,
      price: item.product.price,
      image: item.product.image,
      quantity: item.quantity,
    })),
    totalItems: c.totalItems,
    totalPrice: c.totalPrice,
  };
}

function withAuth(token: string): RequestInit {
  return { headers: { Authorization: `Bearer ${token}` } };
}

export async function getCart(token: string): Promise<Cart> {
  const data = await authFetch<ApiCart>("/api/cart", withAuth(token));
  return mapCart(data);
}

export async function addCartItem(
  token: string,
  productId: string,
  quantity = 1
): Promise<Cart> {
  const data = await authFetch<ApiCart>("/api/cart/items", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
    ...withAuth(token),
  });
  return mapCart(data);
}

export async function updateCartItemQuantity(
  token: string,
  itemId: string,
  quantity: number
): Promise<Cart> {
  const data = await authFetch<ApiCart>(`/api/cart/items/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
    ...withAuth(token),
  });
  return mapCart(data);
}

export async function removeCartItem(token: string, itemId: string): Promise<Cart> {
  const data = await authFetch<ApiCart>(`/api/cart/items/${itemId}`, {
    method: "DELETE",
    ...withAuth(token),
  });
  return mapCart(data);
}

export async function clearCart(token: string): Promise<Cart> {
  const data = await authFetch<ApiCart>("/api/cart", {
    method: "DELETE",
    ...withAuth(token),
  });
  return mapCart(data);
}

// ---- Wishlist ----
// Same shape/approach as cart: browser-side calls with an explicit token.

export type ServerWishlistItem = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
};

type ApiWishlistItem = {
  id: string;
  product: { id: string; slug: string; code: string; name: string; price: number; image: string | null };
};

function mapWishlistItem(w: ApiWishlistItem): ServerWishlistItem {
  return {
    id: w.id,
    productId: w.product.id,
    slug: w.product.slug,
    name: w.product.name,
    price: w.product.price,
    image: w.product.image,
  };
}

export async function getWishlist(token: string): Promise<ServerWishlistItem[]> {
  const data = await authFetch<{ items: ApiWishlistItem[] }>("/api/wishlist", withAuth(token));
  return data.items.map(mapWishlistItem);
}

export async function addWishlistItem(
  token: string,
  productId: string
): Promise<ServerWishlistItem[]> {
  const data = await authFetch<{ items: ApiWishlistItem[] }>("/api/wishlist/items", {
    method: "POST",
    body: JSON.stringify({ productId }),
    ...withAuth(token),
  });
  return data.items.map(mapWishlistItem);
}

export async function removeWishlistItem(
  token: string,
  productId: string
): Promise<ServerWishlistItem[]> {
  const data = await authFetch<{ items: ApiWishlistItem[] }>(`/api/wishlist/items/${productId}`, {
    method: "DELETE",
    ...withAuth(token),
  });
  return data.items.map(mapWishlistItem);
}