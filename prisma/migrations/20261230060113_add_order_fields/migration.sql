/*
  Warnings:

  - Added the required column `receivedOn` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Order" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reference" TEXT NOT NULL,
    "serviceType" TEXT NOT NULL,
    "stage" TEXT NOT NULL DEFAULT 'RECEIVED',
    "stageSince" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "receivedOn" DATETIME NOT NULL,
    "neededBy" DATETIME,
    "heldFrom" TEXT,
    "holdReason" TEXT,
    "isOnHold" BOOLEAN NOT NULL DEFAULT false,
    "customerId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Order" ("createdAt", "customerId", "heldFrom", "id", "isOnHold", "neededBy", "reference", "serviceType", "stage", "stageSince", "updatedAt") SELECT "createdAt", "customerId", "heldFrom", "id", "isOnHold", "neededBy", "reference", "serviceType", "stage", "stageSince", "updatedAt" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
CREATE UNIQUE INDEX "Order_reference_key" ON "Order"("reference");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
