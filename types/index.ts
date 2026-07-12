export type Collection = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
};

export type Category = "Furniture" | "Decoration" | "Wood Craft" | "Textile";

export type Product = {
  id: string;
  code: string; // catalog code, e.g. RH-014
  slug: string;
  name: string;
  price: number;
  shortDescription: string;
  description: string;
  collection: string; // Collection slug
  category: Category;
  images: string[];
  specifications: { label: string; value: string }[];
  featured?: boolean;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "CUSTOMER" | "ADMIN";
};

export type GalleryItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  image: string;
  tag: "Exhibition" | "Visit" | "Event" | "Workshop" | "Showcase";
};
