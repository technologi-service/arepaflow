import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingBag, ChefHat, Bike, Shield } from "lucide-react";

const roles = [
  {
    title: "Cliente",
    description: "Explora el menú y realiza tu pedido de arepas",
    href: "/customer",
    icon: ShoppingBag,
    gradient: "from-amber-500 to-orange-500",
    bgGradient: "from-amber-500/10 to-orange-500/10",
  },
  {
    title: "Cocina",
    description: "Gestiona los pedidos y prepara las arepas",
    href: "/kitchen",
    icon: ChefHat,
    gradient: "from-orange-500 to-red-500",
    bgGradient: "from-orange-500/10 to-red-500/10",
  },
  {
    title: "Delivery",
    description: "Recoge y entrega pedidos a los clientes",
    href: "/delivery",
    icon: Bike,
    gradient: "from-blue-500 to-cyan-500",
    bgGradient: "from-blue-500/10 to-cyan-500/10",
  },
  {
    title: "Admin",
    description: "Panel de administración y estadísticas",
    href: "/admin",
    icon: Shield,
    gradient: "from-violet-500 to-purple-500",
    bgGradient: "from-violet-500/10 to-purple-500/10",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 flex flex-col items-center justify-center p-6">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="mb-6 inline-flex items-center justify-center">
          <span className="text-8xl animate-bounce">🫓</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
          ArepaFlow
        </h1>
        <p className="text-xl text-zinc-400 max-w-md mx-auto">
          Dark Kitchen - Sistema de pedidos y entregas de arepas venezolanas
        </p>
      </div>

      {/* Role Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl w-full">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <Link key={role.href} href={role.href}>
              <Card className={`group h-full cursor-pointer overflow-hidden border-zinc-800 bg-gradient-to-br ${role.bgGradient} hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-${role.gradient.split(" ")[0].replace("from-", "")}/20`}>
                <CardHeader className="pb-2">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${role.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-xl text-white">{role.title}</CardTitle>
                  <CardDescription className="text-zinc-400">
                    {role.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-center bg-gradient-to-r ${role.gradient} text-white hover:opacity-90`}
                  >
                    Acceder →
                  </Button>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Footer */}
      <footer className="mt-16 text-center text-zinc-600 text-sm">
        <p>© 2026 ArepaFlow - Dark Kitchen OS</p>
        <p className="mt-1">Hecho con ❤️ y mucha maíz</p>
      </footer>
    </div>
  );
}
