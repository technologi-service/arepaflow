import { NextRequest, NextResponse } from "next/server";
import { createOrder, getKitchenOrders, getDeliveryOrders, updateOrderStatus, pickupOrder, deliverOrder } from "@/lib/orders/actions";

// POST - Create new order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // TODO: Get real customer ID from auth session
    const customerId = 1; // Using test customer for now
    
    const order = await createOrder({
      customerId,
      deliveryAddress: body.deliveryAddress,
      deliveryNotes: body.deliveryNotes,
      items: body.items,
    });
    
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

// GET - Get orders (for kitchen or delivery views)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const view = searchParams.get("view");
    
    let orders;
    if (view === "kitchen") {
      orders = await getKitchenOrders();
    } else if (view === "delivery") {
      orders = await getDeliveryOrders();
    } else {
      orders = await getKitchenOrders(); // default to kitchen view
    }
    
    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

// PATCH - Update order status
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, action, deliveryPersonId } = body;
    
    if (action === "pickup") {
      await pickupOrder(orderId, deliveryPersonId || 3);
    } else if (action === "deliver") {
      await deliverOrder(orderId);
    } else if (body.status) {
      await updateOrderStatus(orderId, body.status);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating order:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
