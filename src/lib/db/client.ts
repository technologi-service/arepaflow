import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { databaseConfig } from "./config";

// Import all schemas
import * as usersSchema from "@/lib/users/schema";
import * as productsSchema from "@/lib/products/schema";
import * as ordersSchema from "@/lib/orders/schema";

const schema = {
  ...usersSchema,
  ...productsSchema,
  ...ordersSchema,
};

const pool = new Pool({
  connectionString: databaseConfig.server.url,
});
attachDatabasePool(pool);

const db = drizzle({ client: pool, schema });

export { db };
