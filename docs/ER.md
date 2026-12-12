# WARA Store - Entity Relationship Diagram

## Data Model Overview

WARA Store uses a hexagonal architecture with PostgreSQL as the persistence layer. All entities use UUID primary keys, optimistic locking via `@VersionColumn()`, and explicit TypeORM migrations (no `synchronize: true`).

---

## Entity Diagram (Mermaid)

```mermaid
erDiagram
    products ||--o{ transactions : "has"
    customers ||--o{ transactions : "places"
    customers ||--o{ deliveries : "receives"
    transactions ||--|| deliveries : "triggers"
    transactions ||--o{ api_idempotency : "idempotency key"
    products {
        uuid id PK
        string name
        string description
        string category
        string price "bigint string (cents)"
        string currency "default 'COP'"
        string imageUrl
        int stock
        int reservedStock
        int version
        datetime createdAt
        datetime updatedAt
        datetime deletedAt
    }
    transactions {
        uuid id PK
        string reference UK
        string amountInCents "bigint string"
        string currency "default 'COP'"
        string status "PENDING|APPROVED|DECLINED|FAILED|VOIDED"
        string productId FK
        string customerId FK (nullable)
        string wompiId (nullable)
        string acceptanceToken (nullable)
        int version
        datetime createdAt
        datetime updatedAt
    }
    customers {
        uuid id PK
        string email UK
        string name
        string phone (nullable)
        string address (nullable)
        string city (nullable)
        string departamento (nullable)
        int version
        datetime createdAt
        datetime updatedAt
    }
    deliveries {
        uuid id PK
        string transactionId UK FK
        string customerId FK
        string address
        string city
        string status "PENDING|SHIPPED|DELIVERED|FAILED"
        int version
        datetime createdAt
        datetime updatedAt
    }
    api_idempotency {
        uuid id PK
        string idempotencyKey UK
        string reference
        json result
        string status "PROCESSING|COMPLETED|FAILED"
        datetime createdAt
    }
```

---

## Table Specifications

### `products`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK, default `uuid_generate_v4()` | Product identifier |
| `name` | varchar | NOT NULL, unique index | Product display name |
| `description` | varchar | NOT NULL, default '' | Product description |
| `category` | varchar | NOT NULL, default '' | `ropa`, `accesorios`, `hogar`, `ofertas` |
| `price` | varchar | NOT NULL | Price in cents as string (bigint) |
| `currency` | varchar | NOT NULL, default `'COP'` | Currency code (COP) |
| `imageUrl` | varchar | NOT NULL, default '' | Product image URL |
| `stock` | int | NOT NULL, `CHK: >= 0` | Available inventory |
| `reservedStock` | int | NOT NULL, default `0`, `CHK: >= 0` | Reserved (pending) inventory |
| `version` | int | NOT NULL | Optimistic locking |
| `createdAt` | timestamp | NOT NULL, default `now()` | Creation timestamp |
| `updatedAt` | timestamp | NOT NULL, default `now()` | Last update timestamp |
| `deletedAt` | timestamp | nullable | Soft delete |

**Check constraints:** `"stock" >= 0`, `"reservedStock" >= 0`

### `transactions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK, default `uuid_generate_v4()` | Transaction identifier |
| `reference` | varchar | NOT NULL, unique | Human-readable order reference |
| `amountInCents` | bigint | NOT NULL, `CHK: > 0` | Amount in cents |
| `currency` | varchar | NOT NULL | Currency code (COP) |
| `status` | enum | NOT NULL, default `'PENDING'` | `PENDENT|APPROVED|DECLINED|FAILED|VOIDED` |
| `productId` | varchar | NOT NULL | References `products.id` |
| `customerId` | varchar | nullable | References `customers.id` |
| `wompiId` | varchar | nullable | Wompi gateway transaction ID |
| `acceptanceToken` | varchar | nullable | Wompi acceptance token |
| `version` | int | NOT NULL | Optimistic locking |
| `createdAt` | timestamp | NOT NULL, default `now()` | Creation timestamp |
| `updatedAt` | timestamp | NOT NULL, default `now()` | Last update timestamp |

**Check constraint:** `"amountInCents" > 0`

### `customers`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK, default `uuid_generate_v4()` | Customer identifier |
| `email` | varchar | NOT NULL, unique | Customer email (lowercase) |
| `name` | varchar | NOT NULL | Customer full name |
| `phone` | varchar | nullable | Colombian phone, 10 digits |
| `address` | varchar | nullable | Street address |
| `city` | varchar | nullable | City (e.g., Bogotá) |
| `departamento` | varchar | nullable | Department/state (e.g., Cundinamarca) |
| `version` | int | NOT NULL | Optimistic locking |
| `createdAt` | timestamp | NOT NULL, default `now()` | Creation timestamp |
| `updatedAt` | timestamp | NOT NULL, default `now()` | Last update timestamp |

**Check constraint:** `"email"` unique index

### `deliveries`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK, default `uuid_generate_v4()` | Delivery identifier |
| `transactionId` | varchar | NOT NULL, unique | References `transactions.id` |
| `customerId` | varchar | NOT NULL | References `customers.id` |
| `address` | varchar | NOT NULL | Delivery address |
| `city` | varchar | NOT NULL | Delivery city |
| `status` | enum | NOT NULL, default `'PENDING'` | `PENDING|SHIPPED|DELIVERED|FAILED` |
| `version` | int | NOT NULL | Optimistic locking |
| `createdAt` | timestamp | NOT NULL, default `now()` | Creation timestamp |
| `updatedAt` | timestamp | NOT NULL, default `now()` | Last update timestamp |

**Check constraint:** `"transactionId"` unique index

### `api_idempotency`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | uuid | PK, default `uuid_generate_v4()` | Idempotency record ID |
| `idempotencyKey` | varchar | NOT NULL, unique | Client-supplied idempotency key |
| `reference` | varchar | NOT NULL | Related transaction/reference |
| `result` | jsonb | NOT NULL | Stored response payload |
| `status` | varchar | NOT NULL | `PROCESSING|COMPLETED|FAILED` |
| `createdAt` | timestamp | NOT NULL, default `now()` | Creation timestamp |

**Check constraint:** `"idempotencyKey"` unique index

---

## Relationships

| Relationship | Cardinality | Description |
|--------------|-------------|-------------|
| products → transactions | 1:N | A product can appear in many transactions |
| customers → transactions | 1:N | A customer can place many transactions |
| transactions → deliveries | 1:1 | Each approved transaction creates one delivery |
| customers → deliveries | 1:N | A customer can have many deliveries |
| transactions → api_idempotency | 1:N | Idempotency keys keyed off transaction references |

---

## Migrations

| Migration | Description |
|-----------|-------------|
| `1700000000000-InitialSchema` | Creates all tables, enums, indexes, and constraints |
| `1700000000001-AddCityDepartamentoToCustomers` | Adds `city` and `departamento` columns to `customers` |

**Configuration:** `migrationsRun: true`, `synchronize: false` — schema changes are managed exclusively through migrations.

---

## Seed Data

On first startup, `SeedService` populates the `products` table with **32 WARA products**:

| Category | Count | Examples |
|----------|-------|----------|
| `ropa` | 12 | WARA Oversized Hoodie, WARA Cargo Pants, WARA Linen Shirt, WARA Wool Coat |
| `accesorios` | 8 | WARA W-Bag Mini, WARA W-Bag Large, WARA Cap, WARA Keychain W |
| `hogar` | 8 | WARA Ceramic Mug, WARA Throw Pillow, WARA Linen Blanket, WARA Desk Lamp |
| `ofertas` | 4 | WARA Hoodie Past Season -30%, WARA Tote Past -40%, WARA Mug Set -20%, WARA Cap Past -25% |

Prices range from **24.900 to 249.900 COP**, stock from **8 to 24 units**.

---

## Indexes

| Index | Table | Columns | Type |
|-------|-------|---------|------|
| `PK_products` | products | id | Primary key |
| `IDX_products_name_unique` | products | name | Unique |
| `PK_transactions` | transactions | id | Primary key |
| `UQ_transactions_reference` | transactions | reference | Unique |
| `PK_customers` | customers | id | Primary key |
| `IDX_customers_email_unique` | customers | email | Unique |
| `PK_deliveries` | deliveries | id | Primary key |
| `UQ_deliveries_transactionId` | deliveries | transactionId | Unique |
| `PK_api_idempotency` | api_idempotency | id | Primary key |
| `IDX_api_idempotency_idempotencyKey_unique` | api_idempotency | idempotencyKey | Unique |
