"use server";

import { db } from "@/lib/db/client";
import { products } from "./schema";
import { eq } from "drizzle-orm";

export async function getProducts() {
  return await db.select().from(products).where(eq(products.isAvailable, true));
}

export async function getProductById(id: number) {
  const result = await db.select().from(products).where(eq(products.id, id));
  return result[0] ?? null;
}
