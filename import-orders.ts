import "dotenv/config";
import { PrismaClient } from "./src/generated/prisma/client";
import { readFileSync } from "fs";


const prisma = new PrismaClient();

async function main() {
  const orders = JSON.parse(
    readFileSync("orders.json", "utf-8")
  );

  for (const order of orders) {
    // Clean email addresses
    const email = order.email.trim().toLowerCase();

    // Find or create customer
    const customer = await prisma.customer.upsert({
      where: { email },
      update: {
        name: order.customerName,
      },
      create: {
        name: order.customerName,
        email,
      },
    });

    // Import order
    await prisma.order.upsert({
      where: {
        reference: order.reference,
      },
      update: {
        serviceType: order.service,
        stage: order.stage,
        stageSince: new Date(order.stageSince),
        receivedOn: new Date(order.receivedOn),
        neededBy: order.neededBy
          ? new Date(order.neededBy)
          : null,
        heldFrom: order.heldFrom,
        holdReason: order.holdReason,
        isOnHold: order.stage === "ON_HOLD",
        customerId: customer.id,
      },
      create: {
        reference: order.reference,
        serviceType: order.service,
        stage: order.stage,
        stageSince: new Date(order.stageSince),
        receivedOn: new Date(order.receivedOn),
        neededBy: order.neededBy
          ? new Date(order.neededBy)
          : null,
        heldFrom: order.heldFrom,
        holdReason: order.holdReason,
        isOnHold: order.stage === "ON_HOLD",
        customerId: customer.id,
        history: {
          create: {
            oldStage: null,
            newStage: order.stage,
            action: "ORDER_IMPORTED",
            changedBy: "System",
          },
        },
      },
    });

    console.log(`Imported: ${order.reference}`);
  }

  console.log("All orders imported successfully!");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
