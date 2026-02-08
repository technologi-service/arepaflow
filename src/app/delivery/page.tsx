"use client";

import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  MapPin,
  Navigation,
  Package,
  CheckCircle,
  Bike,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import type { OrderWithItems } from "@/lib/orders/actions";

export default function DeliveryPage() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders?view=delivery");
      const data = await res.json();
      setOrders(data);
    } catch {
      toast.error("Error cargando pedidos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const handlePickup = (orderId: number) => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/orders", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, action: "pickup" }),
        });
        if (!res.ok) throw new Error();
        
        toast.success("¡Pedido recogido! En camino...");
        fetchOrders();
      } catch {
        toast.error("Error actualizando pedido");
      }
    });
  };

  const handleDeliver = (orderId: number) => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/orders", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, action: "deliver" }),
        });
        if (!res.ok) throw new Error();
        
        toast.success("¡Entregado con éxito! 🎉");
        fetchOrders();
      } catch {
        toast.error("Error actualizando pedido");
      }
    });
  };

  const openMaps = (address: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    window.open(url, "_blank");
  };

  const readyOrders = orders.filter((o) => o.status === "READY");
  const inTransitOrders = orders.filter((o) => o.status === "OUT_FOR_DELIVERY");

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-950 to-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <Bike className="w-12 h-12 mx-auto text-blue-500 animate-bounce" />
          <p className="mt-4 text-zinc-400">Cargando entregas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-950 to-zinc-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-blue-950/95 backdrop-blur border-b border-blue-900/50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Bike className="w-6 h-6 text-blue-400" />
                Delivery
              </h1>
              <p className="text-xs text-zinc-400">Panel de entregas</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => fetchOrders()} 
              disabled={isPending}
            >
              <RefreshCw className={`w-4 h-4 ${isPending ? "animate-spin" : ""}`} />
            </Button>
            <div className="flex gap-2">
              <Badge variant="secondary" className="bg-green-500/20 text-green-400">
                {readyOrders.length} Para recoger
              </Badge>
              <Badge variant="secondary" className="bg-blue-500/20 text-blue-400">
                {inTransitOrders.length} En camino
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {orders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 mx-auto text-zinc-700 mb-4" />
            <h2 className="text-xl font-semibold text-zinc-400">No hay entregas</h2>
            <p className="text-zinc-500 mt-2">
              Los pedidos listos aparecerán aquí
            </p>
          </div>
        ) : (
          <Tabs defaultValue="ready" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-blue-950">
              <TabsTrigger value="ready" className="data-[state=active]:bg-green-500/20">
                Para Recoger ({readyOrders.length})
              </TabsTrigger>
              <TabsTrigger value="transit" className="data-[state=active]:bg-blue-500/20">
                En Camino ({inTransitOrders.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ready" className="mt-4">
              <div className="space-y-4">
                {readyOrders.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500">
                    No hay pedidos para recoger
                  </div>
                ) : (
                  readyOrders.map((order) => (
                    <DeliveryCard
                      key={order.id}
                      order={order}
                      type="pickup"
                      onAction={() => handlePickup(order.id)}
                      onNavigate={() => openMaps(order.deliveryAddress)}
                      isPending={isPending}
                    />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="transit" className="mt-4">
              <div className="space-y-4">
                {inTransitOrders.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500">
                    No hay pedidos en camino
                  </div>
                ) : (
                  inTransitOrders.map((order) => (
                    <DeliveryCard
                      key={order.id}
                      order={order}
                      type="deliver"
                      onAction={() => handleDeliver(order.id)}
                      onNavigate={() => openMaps(order.deliveryAddress)}
                      isPending={isPending}
                    />
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}

function DeliveryCard({
  order,
  type,
  onAction,
  onNavigate,
  isPending,
}: {
  order: OrderWithItems;
  type: "pickup" | "deliver";
  onAction: () => void;
  onNavigate: () => void;
  isPending: boolean;
}) {
  return (
    <Card className="bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-400" />
              Pedido #{order.id}
            </CardTitle>
            <p className="text-lg font-bold text-green-400 mt-1">
              €{order.totalAmount}
            </p>
          </div>
          <Badge
            className={
              type === "pickup"
                ? "bg-green-500/20 text-green-400 border-green-500/30"
                : "bg-blue-500/20 text-blue-400 border-blue-500/30"
            }
          >
            {type === "pickup" ? "Listo" : "En camino"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Items summary */}
        <div className="space-y-1 text-sm text-zinc-400">
          {order.items.map((item, idx) => (
            <span key={idx}>
              {item.quantity}x {item.name}
              {idx < order.items.length - 1 && ", "}
            </span>
          ))}
        </div>

        {/* Address */}
        <div className="p-3 bg-zinc-800 rounded-lg">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 mt-0.5 text-blue-400 shrink-0" />
            <div>
              <p className="text-sm text-white">{order.deliveryAddress}</p>
              {order.deliveryNotes && (
                <p className="text-xs text-zinc-400 mt-1">
                  📝 {order.deliveryNotes}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 border-zinc-700 hover:bg-zinc-800"
            onClick={onNavigate}
          >
            <Navigation className="w-4 h-4 mr-2" />
            Navegar
          </Button>
          <Button
            className={`flex-1 ${
              type === "pickup"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
            onClick={onAction}
            disabled={isPending}
          >
            {type === "pickup" ? (
              <>
                <Package className="w-4 h-4 mr-2" />
                Recoger
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Entregar
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
