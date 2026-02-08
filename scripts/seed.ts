import { db } from "../src/lib/db/client";
import { products } from "../src/lib/products/schema";
import { users } from "../src/lib/users/schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // Create test users for each role
  const testUsers = [
    {
      email: "cliente@arepaflow.com",
      name: "María García",
      role: "CUSTOMER" as const,
      phone: "+34 612 345 678",
    },
    {
      email: "cocina@arepaflow.com",
      name: "Chef Carlos",
      role: "KITCHEN" as const,
      phone: "+34 623 456 789",
    },
    {
      email: "delivery@arepaflow.com",
      name: "Pedro Rodríguez",
      role: "DELIVERY" as const,
      phone: "+34 634 567 890",
    },
    {
      email: "admin@arepaflow.com",
      name: "Ana Martínez",
      role: "ADMIN" as const,
      phone: "+34 645 678 901",
    },
  ];

  console.log("👤 Creating test users...");
  for (const user of testUsers) {
    await db
      .insert(users)
      .values(user)
      .onConflictDoNothing({ target: users.email });
  }

  // Create products (arepas)
  const arepas = [
    {
      name: "Reina Pepiada",
      description:
        "Pollo desmenuzado con aguacate y mayonesa. La favorita de Venezuela.",
      price: "6.50",
      imageUrl: "/arepas/reina-pepiada.jpg",
      category: "clasica",
      isAvailable: true,
      preparationTime: 12,
    },
    {
      name: "Pabellón",
      description:
        "Carne mechada, caraotas negras, plátano maduro y queso blanco.",
      price: "7.50",
      imageUrl: "/arepas/pabellon.jpg",
      category: "especial",
      isAvailable: true,
      preparationTime: 15,
    },
    {
      name: "Domino",
      description: "Caraotas negras con queso blanco rallado. Simple y deliciosa.",
      price: "5.00",
      imageUrl: "/arepas/domino.jpg",
      category: "clasica",
      isAvailable: true,
      preparationTime: 8,
    },
    {
      name: "Pelúa",
      description: "Carne mechada con queso amarillo derretido.",
      price: "6.00",
      imageUrl: "/arepas/pelua.jpg",
      category: "clasica",
      isAvailable: true,
      preparationTime: 10,
    },
    {
      name: "Catira",
      description: "Pollo con queso amarillo. Cremosa y satisfactoria.",
      price: "6.00",
      imageUrl: "/arepas/catira.jpg",
      category: "clasica",
      isAvailable: true,
      preparationTime: 10,
    },
    {
      name: "La Llanera",
      description:
        "Carne de res, aguacate, tomate y queso. Como en los llanos.",
      price: "8.00",
      imageUrl: "/arepas/llanera.jpg",
      category: "especial",
      isAvailable: true,
      preparationTime: 15,
    },
    {
      name: "Pernil",
      description: "Pernil de cerdo horneado con cebolla encurtida.",
      price: "6.50",
      imageUrl: "/arepas/pernil.jpg",
      category: "clasica",
      isAvailable: true,
      preparationTime: 10,
    },
    {
      name: "Mixta Especial",
      description:
        "Pollo, carne mechada, jamón, queso y aguacate. Para los hambrientos.",
      price: "9.50",
      imageUrl: "/arepas/mixta.jpg",
      category: "especial",
      isAvailable: true,
      preparationTime: 18,
    },
  ];

  console.log("🫓 Creating products...");
  for (const arepa of arepas) {
    await db
      .insert(products)
      .values(arepa)
      .onConflictDoNothing({ target: products.name });
  }

  console.log("✅ Seeding complete!");
  process.exit(0);
}

seed().catch((e) => {
  console.error("❌ Seeding failed:", e);
  process.exit(1);
});
