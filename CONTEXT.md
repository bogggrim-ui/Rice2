# Domain Context: Rice ERP

## Core Concepts

- **Order**: The central record of a customer's intent to purchase rice. Goes through states: `PENDING_PAYMENT`, `PAID`, `SHIPPING`, `COMPLETED`, `CANCELLED`, `REFUNDED`.
- **Batch**: A specific lot of rice in a warehouse. Tracked by `expiryDate` (FEFO) and `status` (`AVAILABLE`, `RESERVED`, `SOLD`, `DAMAGED`).
- **Warehouse**: A physical location holding inventory. Has GPS coordinates (`latitude`, `longitude`) for Smart Routing.
- **Inventory Reservation**: A temporary hold on a specific amount of rice from a **Batch** for an **Order**. Prevents over-selling.
- **Commission**: Financial reward for **Partners** (CTV) based on sales from their downline. Uses a Gap Commission model.
- **Ledger**: The source of truth for all financial movements. Every balance change must have a corresponding Ledger Entry.
- **Credit Limit**: The maximum debt an **Agency** is allowed to carry for stock imports.
- **Smart Routing**: The process of selecting the nearest qualified **Warehouse** to fulfill an **Order**.
- **Allocation Plan**: A pre-calculated strategy mapping specific **Order Items** to available **Batches** in designated **Warehouses**.

## Business Rules

- **FEFO (First Expired, First Out)**: Rice with the earliest expiry date must be reserved/sold first.
- **FIFO (First In, First Out)**: In the absence of critical expiry data, items added to the inventory earliest are sold first.
- **Fulfillment Locality**: Orders should be fulfilled by the warehouse closest to the recipient to minimize cost.
- **Financial Integrity**: All commission and credit updates must be atomic and recorded in the audit log.
- **Hold Expiration**: Reservations expire after 15 minutes if payment is not received.
