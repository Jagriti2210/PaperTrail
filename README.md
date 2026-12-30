# PaperTrail – Order Management & Tracking System

**PaperTrail** is a centralized order management and tracking application developed as part of the Globeia Engineering Internship Take-Home Assignment.


---

## 1. Problem Statement

Managing multiple customer orders manually can lead to:

- Difficulty tracking the current status of orders.
- Missed deadlines and delayed processing.
- Lack of visibility into pending and urgent orders.
- Difficulty identifying orders that require immediate attention.
- No centralized record of changes made to an order.

PaperTrail addresses these challenges through a centralized system that automates order tracking, deadline monitoring, prioritization, and activity logging.

## 2. Key Features

### Operations Dashboard
- Displays all orders in a centralized dashboard.
- Provides an overview of order statuses.
- Supports filtering and searching orders.
- Highlights delayed and at-risk orders.
- Displays the top 10 orders requiring attention.

### Order Lifecycle Management

Each order moves through five predefined stages:

1. Received
2. Documents Checked
3. Submitted
4. Issued
5. Delivered

Operations users can update an order's stage as processing progresses.

### Deadline & Risk Monitoring

PaperTrail automatically calculates expected completion deadlines based on service type.

| Service Type | Target Processing Time |
|---|---:|
| Police Certificate | 10 working days |
| Apostille | 7 working days |
| Fingerprinting | 3 working days |

The system evaluates order progress against its deadline and identifies:

- **On Track:** Order is progressing within its expected timeline.
- **At Risk:** Order requires attention because of its deadline or processing status.
- **Late:** Order has exceeded its expected deadline.

Working days are used for deadline calculations.

### Hold & Resume Functionality
- Orders can be placed on hold when processing cannot continue.
- The system records when an order is placed on hold.
- Processing can be resumed later.
- Hold information is maintained to support accurate deadline tracking.

### Order History & Audit Trail

Every important order modification is recorded, including:
- Previous and updated processing stages.
- Action performed.
- User responsible for the change.
- Date and time of the modification.

This provides transparency and traceability throughout the order lifecycle.

### Customer Order Tracking
Customers can check their order status using their order reference and registered email address.

The customer-facing tracking interface provides visibility into the current processing stage and order progress.

---

## 3. Complete Application Workflow

The overall PaperTrail workflow is:

1. **Order Import:** Initial order records are loaded from `orders.json` using the import script.
2. **Database Storage:** Customer and order information is stored in the SQLite database through Prisma ORM.
3. **Dashboard Display:** The operations dashboard retrieves and displays the available orders.
4. **Order Monitoring:** The system evaluates processing stages, deadlines, and order risks.
5. **Order Prioritization:** Orders requiring attention are identified and prioritized.
6. **Stage Management:** Operations users can move orders through the five processing stages.
7. **Hold/Resume:** Orders can be paused and resumed when necessary.
8. **History Tracking:** Every relevant modification is recorded in the order history.
9. **Customer Tracking:** Customers can verify their order status using their reference number and registered email.

### Workflow Diagram

```mermaid
flowchart TD
    A[Import orders.json] --> B[Validate Order Data]
    B --> C[Store Customers and Orders in SQLite]
    C --> D[Operations Dashboard]
    D --> E[Fetch and Display Orders]
    E --> F[Calculate Deadlines and Risk]
    F --> G[Prioritize Top 10 Orders]
    G --> H{Operations Action}
    H --> I[Update Order Stage]
    H --> J[Put Order on Hold]
    J --> K[Resume Order]
    I --> L[Record Order History]
    K --> L
    L --> M[Refresh Dashboard]
    M --> D
    C --> N[Customer Tracking]
    N --> O[Verify Reference and Email]
    O --> P[Display Order Status]
```

---

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| React.js | User interface development |
| TypeScript | Type safety and maintainable code |
| Prisma ORM | Database access and management |
| SQLite | Relational database |
| Tailwind CSS | Responsive UI styling |
| Vitest | Testing |

---

## 5. Database Architecture

PaperTrail uses a relational database with three primary models.

### Customer
Stores customer information.

- `id`
- `name`
- `email`
- `createdAt`
- `updatedAt`

### Order
Stores order-related information.

- `id`
- `reference`
- `serviceType`
- `stage`
- `stageSince`
- `receivedOn`
- `neededBy`
- `isOnHold`
- `heldFrom`
- `customerId`
- `createdAt`
- `updatedAt`

### OrderHistory
Maintains an audit trail of order modifications.

- `id`
- `orderId`
- `oldStage`
- `newStage`
- `action`
- `changedBy`
- `changedAt`

### Relationships

- One customer can have multiple orders.
- Each order belongs to one customer.
- Each order can have multiple history records.
- Order history is maintained through a relational association with the order.

---

## 6. API Functionality

The application provides API endpoints for order management and customer tracking.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/orders` | Retrieve all orders |
| GET | `/api/orders/:id` | Retrieve order details |
| PATCH | `/api/orders/:id/stage` | Update order stage |
| PATCH | `/api/orders/:id/hold` | Place an order on hold |
| PATCH | `/api/orders/:id/resume` | Resume a held order |
| GET | `/api/orders/:id/history` | Retrieve order history |
| POST | `/api/customer/status` | Verify customer details and retrieve order status |

Server-side validation is used to ensure that order modifications follow the application's business rules.

---

## 7. Project Structure

```text
PaperTrail/
│
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── dev.db
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── orders/
│   │   │   └── customer/
│   │   ├── page.tsx
│   │   └── ...
│   │
│   └── generated/
│       └── prisma/
│
├── orders.json
├── import-orders.ts
├── prisma.config.ts
├── package.json
├── tsconfig.json
├── .env
└── README.md
```

---


---

## 9. Sample Data Import

The project includes an `orders.json` file containing sample order records.

The `import-orders.ts` script is responsible for importing order data into the database.

The import process is designed to:
- Read the supplied JSON data.
- Process customer and order information.
- Create or update records in the database.
- Avoid duplicate records through unique identifiers.

---

## 10. Business Logic & Validation

PaperTrail implements business rules to maintain consistency across order operations.

- Orders follow the predefined five-stage lifecycle.
- Stage updates are validated on the server.
- Deadline calculations consider working days.
- Held orders are tracked separately from active processing.
- Order modifications generate history records.
- Customer tracking requires valid reference and email details.
- Order prioritization considers processing deadlines and risk.

---

## 11. Future Enhancements

Potential improvements include:

- Role-based authentication for operations users.
- Email and SMS notifications for status updates.
- Advanced analytics and reporting.
- Exporting order reports in CSV/PDF format.
- Real-time dashboard updates.
- Integration with external document verification services.

---


---
