"use server";

import { db } from "@/lib/db/client";
import { orders, orderItems, deliveryTracking } from "./schema";
import { products } from "@/lib/products/schema";
import { eq, desc, and, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type OrderWithItems = {
  id: number;
  status: string;
  totalAmount: string;
  deliveryAddress: string;
  deliveryNotes: string | null;
  createdAt: Date;
  items: {
    name: string;
    quantity: number;
    unitPrice: string;
  }[];
  customerName?: string;
  customerPhone?: string;
};

// Customer: Create new order
export async function createOrder(data: {
  customerId: number;
  deliveryAddress: string;
  deliveryNotes?: string;
  items: { productId: number; quantity: number }[];
}) {
  // Calculate total and get product info
  const productIds = data.items.map((i) => i.productId);
  const productList = await db
    .select()
    .from(products)
    .where(inArray(products.id, productIds));

  const productMap = new Map(productList.map((p) => [p.id, p]));

  let total = 0;
  const itemsWithPrice = data.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) throw new Error(`Product ${item.productId} not found`);
    const unitPrice = parseFloat(product.price);
    total += unitPrice * item.quantity;
    return { ...item, unitPrice: product.price, productName: product.name };
  });

  // Create order
  const [order] = await db
    .insert(orders)
    .values({
      customerId: data.customerId,
      deliveryAddress: data.deliveryAddress,
      deliveryNotes: data.deliveryNotes ?? null,
      totalAmount: total.toFixed(2),
      status: "PENDING",
    })
    .returning();

  // Create order items
  await db.insert(orderItems).values(
    itemsWithPrice.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    }))
  );

  // Add initial tracking
  await db.insert(deliveryTracking).values({
    orderId: order.id,
    status: "Pedido recibido",
  });

  revalidatePath("/customer");
  revalidatePath("/kitchen");

  return order;
}

// Kitchen: Get pending and in-progress orders
export async function getKitchenOrders(): Promise<OrderWithItems[]> {
  const kitchenStatuses = ["PENDING", "CONFIRMED", "PREPARING", "READY"] as const;

  const orderList = await db
    .select()
    .from(orders)
    .where(inArray(orders.status, kitchenStatuses))
    .orderBy(desc(orders.createdAt));

  const ordersWithItems: OrderWithItems[] = [];

  for (const order of orderList) {
    const items = await db
      .select({
        name: products.name,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id));

    ordersWithItems.push({
      id: order.id,
      status: order.status,
      totalAmount: order.totalAmount,
      deliveryAddress: order.deliveryAddress,
      deliveryNotes: order.deliveryNotes,
      createdAt: order.createdAt,
      items,
    });
  }

  return ordersWithItems;
}

// Kitchen: Update order status
export async function updateOrderStatus(
  orderId: number,
  newStatus: "CONFIRMED" | "PREPARING" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED"
) {
  await db
    .update(orders)
    .set({ status: newStatus, updatedAt: new Date() })
    .where(eq(orders.id, orderId));

  // Add tracking entry
  const statusMessages: Record<string, string> = {
    CONFIRMED: "Pedido confirmado por cocina",
    PREPARING: "Preparando tu arepa",
    READY: "¡Listo para entrega!",
    OUT_FOR_DELIVERY: "En camino a tu dirección",
    DELIVERED: "Entregado",
    CANCELLED: "Pedido cancelado",
  };

  await db.insert(deliveryTracking).values({
    orderId,
    status: statusMessages[newStatus] || newStatus,
  });

  revalidatePath("/kitchen");
  revalidatePath("/delivery");
  revalidatePath("/customer");
}

// Delivery: Get orders ready for pickup and in transit
export async function getDeliveryOrders(): Promise<OrderWithItems[]> {
  const deliveryStatuses = ["READY", "OUT_FOR_DELIVERY"] as const;

  const orderList = await db
    .select({
      id: orders.id,
      status: orders.status,
      totalAmount: orders.totalAmount,
      deliveryAddress: orders.deliveryAddress,
      deliveryNotes: orders.deliveryNotes,
      createdAt: orders.createdAt,
      customerId: orders.customerId,
    })
    .from(orders)
    .where(inArray(orders.status, deliveryStatuses))
    .orderBy(desc(orders.createdAt));

  const ordersWithItems: OrderWithItems[] = [];

  for (const order of orderList) {
    const items = await db
      .select({
        name: products.name,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id));

    ordersWithItems.push({
      id: order.id,
      status: order.status,
      totalAmount: order.totalAmount,
      deliveryAddress: order.deliveryAddress,
      deliveryNotes: order.deliveryNotes,
      createdAt: order.createdAt,
      items,
    });
  }

  return ordersWithItems;
}

// Delivery: Mark as picked up
export async function pickupOrder(orderId: number, deliveryPersonId: number) {
  await db
    .update(orders)
    .set({
      status: "OUT_FOR_DELIVERY",
      deliveryPersonId,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId));

  await db.insert(deliveryTracking).values({
    orderId,
    status: "Repartidor en camino",
  });

  revalidatePath("/delivery");
  revalidatePath("/customer");
}

// Delivery: Mark as delivered
export async function deliverOrder(orderId: number) {
  await db
    .update(orders)
    .set({
      status: "DELIVERED",
      actualDeliveryTime: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId));

  await db.insert(deliveryTracking).values({
    orderId,
    status: "¡Entregado! Buen provecho 🫓",
  });

  revalidatePath("/delivery");
  revalidatePath("/customer");
}

// Customer: Get my orders
export async function getCustomerOrders(customerId: number) {
  const orderList = await db
    .select()
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt));

  const ordersWithItems: OrderWithItems[] = [];

  for (const order of orderList) {
    const items = await db
      .select({
        name: products.name,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id));

    ordersWithItems.push({
      id: order.id,
      status: order.status,
      totalAmount: order.totalAmount,
      deliveryAddress: order.deliveryAddress,
      deliveryNotes: order.deliveryNotes,
      createdAt: order.createdAt,
      items,
    });
  }

  return ordersWithItems;
}

// Get order tracking history
export async function getOrderTracking(orderId: number) {
  return await db
    .select()
    .from(deliveryTracking)
    .where(eq(deliveryTracking.orderId, orderId))
    .orderBy(desc(deliveryTracking.createdAt));
}
