
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Customer {
  id: number;
  name: string;
  email: string;
}

interface History {
  id: number;
  oldStage: string | null;
  newStage: string;
  action: string;
  changedBy: string;
  changedAt: string;
}

interface Order {
  id: number;
  reference: string;
  serviceType: string;
  stage: string;
  stageSince: string;
  receivedOn: string;
  neededBy: string | null;
  heldFrom: string | null;
  holdReason: string | null;
  isOnHold: boolean;
  createdAt: string;
  customer: Customer;
  history: History[];
}

const stages = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
  "ON_HOLD",
];

function OrderContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStage, setSelectedStage] = useState("");
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  async function fetchOrder() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/orders/${id}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to fetch order");
      }

      setOrder(data.order);
      setSelectedStage(data.order.stage);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) fetchOrder();
  }, [id]);

  async function handleStatusUpdate() {
    if (!order || selectedStage === order.stage) {
      setMessage("Please select a different status.");
      setMessageType("error");
      return;
    }

    try {
      setUpdating(true);
      setMessage("");

      const response = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stage: selectedStage,
          changedBy: "Admin",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update status");
      }

      setOrder(data.order);
      setSelectedStage(data.order.stage);
      setMessage("Order status updated successfully!");
      setMessageType("success");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Something went wrong"
      );
      setMessageType("error");
    } finally {
      setUpdating(false);
    }
  }

  const formatDate = (date: string | null) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return <main style={{ padding: "40px" }}>Loading order details...</main>;
  }

  if (error || !order) {
    return (
      <main style={{ padding: "40px" }}>
        <p style={{ color: "red" }}>{error || "Order not found"}</p>
        <button onClick={() => router.push("/")} style={buttonStyle}>
          Back to Dashboard
        </button>
      </main>
    );
  }

  const timeline = [...(order.history || [])].sort(
    (a, b) =>
      new Date(a.changedAt).getTime() -
      new Date(b.changedAt).getTime()
  );

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f5f7fb",
      padding: "40px",
      color: "#1e293b"
    }}>
      <div style={{ maxWidth: "1100px", margin: "auto" }}>

        <button onClick={() => router.push("/")} style={buttonStyle}>
          ← Back to Dashboard
        </button>

        <header style={{ marginBottom: "30px" }}>
          <p style={{ color: "#64748b" }}>Orders / Order Details</p>
          <h1 style={{ fontSize: "30px", fontWeight: "700" }}>
            {order.reference}
          </h1>
          <p style={{ color: "#64748b" }}>
            Detailed information about this order.
          </p>
        </header>

        {/* UPDATE ORDER STATUS */}
        <section style={cardStyle}>
          <h2 style={headingStyle}>Update Order Status</h2>

          <p style={{ marginBottom: "12px", color: "#64748b" }}>
            Current Status: <strong>{order.stage.replaceAll("_", " ")}</strong>
          </p>

          <div style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            alignItems: "center"
          }}>
            <select
              value={selectedStage}
              onChange={(e) => {
                setSelectedStage(e.target.value);
                setMessage("");
              }}
              style={selectStyle}
              disabled={updating}
            >
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <button
              onClick={handleStatusUpdate}
              disabled={updating || selectedStage === order.stage}
              style={{
                ...buttonStyle,
                marginBottom: 0,
                opacity:
                  updating || selectedStage === order.stage ? 0.5 : 1,
                cursor:
                  updating || selectedStage === order.stage
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              {updating ? "Updating..." : "Update Status"}
            </button>
          </div>

          {message && (
            <p style={{
              marginTop: "15px",
              fontWeight: "600",
              color: messageType === "success" ? "#15803d" : "#dc2626"
            }}>
              {message}
            </p>
          )}
        </section>

        {/* ORDER OVERVIEW */}
        <section style={cardStyle}>
          <h2 style={headingStyle}>Order Overview</h2>
          <div style={gridStyle}>
            <Info label="Order Reference" value={order.reference} />
            <Info
              label="Service Type"
              value={order.serviceType.replaceAll("_", " ")}
            />
            <Info
              label="Current Stage"
              value={order.stage.replaceAll("_", " ")}
            />
            <Info
              label="Order Status"
              value={order.isOnHold ? "On Hold" : "Active"}
            />
          </div>
        </section>

        {/* CUSTOMER DETAILS */}
        <section style={cardStyle}>
          <h2 style={headingStyle}>Customer Details</h2>
          <div style={gridStyle}>
            <Info label="Customer Name" value={order.customer.name} />
            <Info label="Email Address" value={order.customer.email} />
            <Info label="Customer ID" value={String(order.customer.id)} />
          </div>
        </section>

        {/* IMPORTANT DATES */}
        <section style={cardStyle}>
          <h2 style={headingStyle}>Important Dates</h2>
          <div style={gridStyle}>
            <Info label="Received On" value={formatDate(order.receivedOn)} />
            <Info label="Needed By" value={formatDate(order.neededBy)} />
            <Info
              label="Current Stage Since"
              value={formatDate(order.stageSince)}
            />
            <Info label="Created On" value={formatDate(order.createdAt)} />
          </div>

          {order.isOnHold && (
            <div style={{ marginTop: "20px" }}>
              <Info
                label="Hold Reason"
                value={order.holdReason || "Not specified"}
              />
              <Info label="Held From" value={order.heldFrom || "Not specified"} />
            </div>
          )}
        </section>

        {/* PROCESSING TIMELINE */}
        <section style={cardStyle}>
          <h2 style={headingStyle}>Processing Timeline</h2>

          {timeline.length === 0 ? (
            <p>No processing history available.</p>
          ) : (
            timeline.map((item, index) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  gap: "16px",
                  paddingBottom: "25px",
                  borderLeft:
                    index === timeline.length - 1
                      ? "none"
                      : "2px solid #cbd5e1",
                  marginLeft: "8px",
                  paddingLeft: "22px",
                  position: "relative"
                }}
              >
                <div style={{
                  position: "absolute",
                  left: "-8px",
                  top: "0",
                  width: "14px",
                  height: "14px",
                  borderRadius: "50%",
                  background: "#2563eb"
                }} />

                <div>
                  <h3 style={{ fontWeight: "700" }}>
                    {item.newStage.replaceAll("_", " ")}
                  </h3>

                  {item.oldStage && (
                    <p style={{ color: "#64748b", fontSize: "14px" }}>
                      Previous stage: {item.oldStage.replaceAll("_", " ")}
                    </p>
                  )}

                  <p style={{ color: "#64748b", fontSize: "14px" }}>
                    Action: {item.action.replaceAll("_", " ")}
                  </p>

                  <p style={{ color: "#64748b", fontSize: "14px" }}>
                    Updated by: {item.changedBy}
                  </p>

                  <small style={{ color: "#94a3b8" }}>
                    {formatDate(item.changedAt)}
                  </small>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense fallback={<main style={{ padding: "40px" }}>Loading order page...</main>}>
      <OrderContent />
    </Suspense>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p style={{ color: "#64748b", fontSize: "13px", marginBottom: "6px" }}>
        {label}
      </p>
      <strong>{value}</strong>
    </div>
  );
}

const cardStyle = {
  background: "white",
  padding: "24px",
  borderRadius: "12px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  marginBottom: "24px"
};

const headingStyle = {
  fontSize: "20px",
  fontWeight: "700" as const,
  marginBottom: "18px"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "24px"
};

const buttonStyle = {
  border: "none",
  background: "#2563eb",
  color: "white",
  padding: "11px 18px",
  borderRadius: "8px",
  cursor: "pointer",
  marginBottom: "25px"
};

const selectStyle = {
  padding: "11px 14px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  background: "white",
  minWidth: "220px",
  fontSize: "14px"
};


