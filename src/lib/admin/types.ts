export type ProductStatus = "active" | "hidden";

export type Product = {
  id: string;
  name: string;
  /** shown on the shop as "with peppermint, camphor and borneol" */
  notes: string;
  description: string;
  price: number;
  stock: number;
  status: ProductStatus;
  /** jar colours used by the 3D jar on the shop page */
  cap: string;
  body: string;
  swatch: string;
  /** owner-uploaded photos, cover first, served from /media/products/<file> */
  images?: string[];
  createdAt: string;
  updatedAt: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  notes: string;
  /** delivery address from the latest website order */
  address?: string;
  sample?: boolean;
  createdAt: string;
};

export const paymentMethods = ["UPI", "Card", "Net banking", "Cash on delivery"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const paymentStatuses = ["paid", "pending", "failed", "refunded"] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export type Payment = {
  id: string;
  customerId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  items: string;
  reference: string;
  /** set on website orders */
  source?: "website" | "admin";
  address?: string;
  note?: string;
  date: string;
  sample?: boolean;
  createdAt: string;
};

export type Store = {
  products: Product[];
  customers: Customer[];
  payments: Payment[];
};

/** what the shop page needs about a product, nothing more */
export type ShopProduct = Pick<Product, "id" | "name" | "notes" | "description" | "price" | "stock" | "cap" | "body" | "swatch"> & { images: string[] };

export type FormState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> } | undefined;
