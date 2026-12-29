import { PrismaClient } from "@prisma/client";
import fs from "fs";

const prisma = new PrismaClient();

function esc(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "number") return String(v);
  if (v instanceof Date) return `'${v.toISOString()}'`;
  return `'${String(v).replace(/'/g, "''")}'`;
}

async function main() {
  const lines: string[] = [];
  const sets: Array<[string, Record<string, unknown>[]]> = [
    ["Collection", await prisma.collection.findMany()],
    ["Product", await prisma.product.findMany()],
    ["ProductVariant", await prisma.productVariant.findMany()],
    ["Review", await prisma.review.findMany()],
    ["Coupon", await prisma.coupon.findMany()],
    ["Order", await prisma.order.findMany()],
    ["OrderItem", await prisma.orderItem.findMany()],
    ["Shipment", await prisma.shipment.findMany()],
    ["ShipmentEvent", await prisma.shipmentEvent.findMany()],
  ];

  for (const [table, rows] of sets) {
    for (const r of rows) {
      const cols = Object.keys(r)
        .map((k) => `"${k}"`)
        .join(", ");
      const vals = Object.values(r).map(esc).join(", ");
      lines.push(`INSERT OR IGNORE INTO "${table}" (${cols}) VALUES (${vals});`);
    }
  }

  fs.writeFileSync("prisma/d1-seed.sql", lines.join("\n"), "utf8");
  console.log(`Exported ${lines.length} rows to prisma/d1-seed.sql`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
