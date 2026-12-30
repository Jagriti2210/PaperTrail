
"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";

type Order = {
  id: number;
  reference: string;
  serviceType: string;
  stage: string;
  receivedOn: string;
  neededBy: string | null;
  isOnHold: boolean;
  customer: {
    id: number;
    name: string;
    email: string;
  };
};

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch("/api/orders");

        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.message || "Unable to load orders");
        }

        setOrders(data.orders);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.reference.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.name.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.email.toLowerCase().includes(search.toLowerCase());

      return (
        matchesSearch &&
        (filter === "ALL" || order.stage === filter)
      );
    });
  }, [orders, search, filter]);

  const onHold = orders.filter((o) => o.isOnHold).length;
  const delivered = orders.filter((o) => o.stage === "DELIVERED").length;
  const active = orders.length - onHold - delivered;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });

  return (
    <main className={styles.dashboard}>
      <aside className={styles.sidebar}>
        <h2 className={styles.logo}>
          Papertrail<span>.</span>
        </h2>

        <p className={styles.menuLabel}>MENU</p>

        <nav>
          <a className={styles.activeLink} href="/">
            Dashboard
          </a>
          <a href="#orders">Orders</a>
        </nav>

        <div className={styles.sidebarBottom}>
          <p>Order Management System</p>
          <small>Papertrail v1.0</small>
        </div>
      </aside>

      <section className={styles.mainContent}>
        <header className={styles.header}>
          <div>
            <p className={styles.breadcrumb}>Workspace / Dashboard</p>
            <h1>Dashboard</h1>
            <p className={styles.subtitle}>
              Manage and track your customer orders.
            </p>
          </div>

          <div className={styles.admin}>
            <div className={styles.avatar}>A</div>
            <div>
              <strong>Administrator</strong>
              <small>Workspace Admin</small>
            </div>
          </div>
        </header>

        <section className={styles.stats}>
          {[
            ["Total Orders", orders.length, "All registered orders"],
            ["Active Orders", active, "Currently processing"],
            ["Delivered", delivered, "Successfully delivered"],
            ["On Hold", onHold, "Require attention"],
          ].map(([title, value, description]) => (
            <div className={styles.statCard} key={title}>
              <p>{title}</p>
              <h2>{loading ? "..." : value}</h2>
              <span>{description}</span>
            </div>
          ))}
        </section>

        <section className={styles.ordersSection} id="orders">
          <div className={styles.sectionHeader}>
            <div>
              <h2>Recent Orders</h2>
              <p>View and manage all customer orders.</p>
            </div>

            <span className={styles.orderCount}>
              {filteredOrders.length} Orders
            </span>
          </div>

          <div className={styles.toolbar}>
            <input
              className={styles.search}
              placeholder="Search reference or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className={styles.filter}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="ALL">All Stages</option>
              {[
                "RECEIVED",
                "DOCS_CHECKED",
                "SUBMITTED",
                "ISSUED",
                "DELIVERED",
                "ON_HOLD",
              ].map((stage) => (
                <option key={stage} value={stage}>
                  {stage.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p className={styles.message}>Loading orders...</p>
          ) : error ? (
            <p className={styles.error}>{error}</p>
          ) : filteredOrders.length === 0 ? (
            <p className={styles.message}>No orders found.</p>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Order Reference</th>
                    <th>Customer</th>
                    <th>Service Type</th>
                    <th>Received On</th>
                    <th>Needed By</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td className={styles.reference}>
                        <a
                          href={`/orders/${order.id}`}
                          style={{
                            color: "#2563eb",
                            fontWeight: "600",
                            textDecoration: "underline",
                            cursor: "pointer",
                          }}
                        >
                          {order.reference}
                        </a>
                      </td>

                      <td>
                        <strong>{order.customer.name}</strong>
                        <small className={styles.email}>
                          {order.customer.email}
                        </small>
                      </td>

                      <td>
                        {order.serviceType.replaceAll("_", " ")}
                      </td>

                      <td>{formatDate(order.receivedOn)}</td>

                      <td>
                        {order.neededBy
                          ? formatDate(order.neededBy)
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`${styles.badge} ${
                            order.isOnHold
                              ? styles.hold
                              : order.stage === "DELIVERED"
                              ? styles.delivered
                              : styles.processing
                          }`}
                        >
                          {order.stage.replaceAll("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

