"use client";

import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Clock, ChefHat, CheckCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import type { OrderWithItems } from "@/lib/orders/actions";

const statusConfig = {
  PENDING: { label: "Pendiente", color: "bg-yellow-500", nextAction: "Comenzar", nextStatus: "PREPARING" },
  CONFIRMED: { label: "Confirmado", color: "bg-blue-500", nextAction: "Preparar", nextStatus: "PREPARING" },
  PREPARING: { label: "Preparando", color: "bg-orange-500", nextAction: "Listo", nextStatus: "READY" },
  READY: { label: "Listo", color: "bg-green-500", nextAction: null, nextStatus: null },
} as const;

export default function KitchenPage() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders?view=kitchen");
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
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusUpdate = (orderId: number, newStatus: string) => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/orders", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, status: newStatus }),
        });
        if (!res.ok) throw new Error();
        
        toast.success("Estado actualizado");
        fetchOrders();
      } catch {
        toast.error("Error actualizando pedido");
      }
    });
  };

  const pendingOrders = orders.filter((o) => o.status === "PENDING" || o.status === "CONFIRMED");
  const preparingOrders = orders.filter((o) => o.status === "PREPARING");
  const readyOrders = orders.filter((o) => o.status === "READY");

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <ChefHat className="w-12 h-12 mx-auto text-orange-500 animate-bounce" />
          <p className="mt-4 text-zinc-400">Cargando cocina...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-zinc-900/95 backdrop-blur border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <ChefHat className="w-6 h-6 text-orange-500" />
                Cocina
              </h1>
              <p className="text-xs text-zinc-400">Panel de preparación</p>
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
              <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400">
                {pendingOrders.length} Pendientes
              </Badge>
              <Badge variant="secondary" className="bg-orange-500/20 text-orange-400">
                {preparingOrders.length} En cocina
              </Badge>
              <Badge variant="secondary" className="bg-green-500/20 text-green-400">
                {readyOrders.length} Listos
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {orders.length === 0 ? (
          <div className="text-center py-16">
            <ChefHat className="w-16 h-16 mx-auto text-zinc-700 mb-4" />
            <h2 className="text-xl font-semibold text-zinc-400">No hay pedidos</h2>
            <p className="text-zinc-500 mt-2">Los pedidos aparecerán aquí cuando lleguen</p>
          </div>
        ) : (
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-zinc-900">
              <TabsTrigger value="pending" className="data-[state=active]:bg-yellow-500/20">
                Pendientes ({pendingOrders.length})
              </TabsTrigger>
              <TabsTrigger value="preparing" className="data-[state=active]:bg-orange-500/20">
                Preparando ({preparingOrders.length})
              </TabsTrigger>
              <TabsTrigger value="ready" className="data-[state=active]:bg-green-500/20">
                Listos ({readyOrders.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="mt-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pendingOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    isPending={isPending}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="preparing" className="mt-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {preparingOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    isPending={isPending}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="ready" className="mt-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {readyOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    isPending={isPending}
                  />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}

function OrderCard({
  order,
  onStatusUpdate,
  isPending,
}: {
  order: OrderWithItems;
  onStatusUpdate: (orderId: number, status: string) => void;
  isPending: boolean;
}) {
  const config = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.PENDING;
  const timeAgo = getTimeAgo(new Date(order.createdAt));

  return (
    <Card className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg text-white">
              Pedido #{order.id}
            </CardTitle>
            <div className="flex items-center gap-1 text-xs text-zinc-500 mt-1">
              <Clock className="w-3 h-3" />
              {timeAgo}
            </div>
          </div>
          <Badge className={`${config.color} text-white`}>
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Items */}
        <div className="space-y-1.5">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span className="text-zinc-300">
                {item.quantity}x {item.name}
              </span>
            </div>
          ))}
        </div>

        {/* Notes */}
        {order.deliveryNotes && (
          <div className="p-2 bg-zinc-800 rounded text-xs text-zinc-400">
            📝 {order.deliveryNotes}
          </div>
        )}

        {/* Action */}
        {config.nextAction && config.nextStatus && (
          <Button
            className={`w-full ${
              config.nextStatus === "PREPARING"
                ? "bg-orange-600 hover:bg-orange-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
            onClick={() => onStatusUpdate(order.id, config.nextStatus!)}
            disabled={isPending}
          >
            {config.nextStatus === "READY" ? (
              <CheckCircle className="w-4 h-4 mr-2" />
            ) : (
              <ChefHat className="w-4 h-4 mr-2" />
            )}
            {config.nextAction}
          </Button>
        )}
        
        {order.status === "READY" && (
          <div className="text-center text-sm text-green-400 py-2">
            ✓ Esperando delivery
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diff < 60) return "Hace un momento";
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`;
  return `Hace ${Math.floor(diff / 86400)} d`;
}
