
import { NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma";

const prisma = new PrismaClient();

const allowedStages = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
  "ON_HOLD",
];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = Number(id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: true,
        history: {
          orderBy: { changedAt: "asc" },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Error fetching order:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch order" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = Number(id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const newStage = body.stage;

    if (
      typeof newStage !== "string" ||
      !allowedStages.includes(newStage)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order status" },
        { status: 400 }
      );
    }

    const changedBy =
      typeof body.changedBy === "string" && body.changedBy.trim()
        ? body.changedBy.trim()
        : "System";

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    if (existingOrder.stage === newStage) {
      return NextResponse.json(
        { success: false, message: "Order already has this status" },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: orderId },
        data: {
          stage: newStage,
          stageSince: new Date(),
          isOnHold: newStage === "ON_HOLD",
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId,
          oldStage: existingOrder.stage,
          newStage,
          action: "STATUS_UPDATED",
          changedBy,
        },
      });

      return tx.order.findUnique({
        where: { id: orderId },
        include: {
          customer: true,
          history: {
            orderBy: { changedAt: "asc" },
          },
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Error updating order:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update order status" },
      { status: 500 }
    );
  }
}


