# DBS302 – Practical 3: E-Commerce Platform with MongoDB

> **Course:** DBS302 – NoSQL Database Management  
> **Topic:** Design and Implement an E-Commerce Platform Schema in MongoDB, Use Aggregation Framework, and Optimize Query Performance

---

## What This Practical Is About

In this practical, I designed and built a simple e-commerce database using MongoDB. The goal was to:

- Create a proper database schema for an online store (users, products, orders, categories)
- Write complex queries using MongoDB's **Aggregation Framework** to get useful analytics
- Speed up queries using **Indexes**
- Measure the performance difference before and after adding indexes using **`explain()`**

Everything was done using the **MongoDB Shell (`mongosh`)** connected to **MongoDB Atlas**.

---

## Folder Structure

```
practical-3/
├── images/               ← Screenshots of every step
│   ├── 1.png – 25.png
└── scripts/              ← All MongoDB JS scripts
    ├── 01_setup.js
    ├── 02_insert_data.js
    ├── 03_aggregations.js
    ├── 04_indexes.js
    └── 05_explain.js
```

---

## Tools & Setup

- **MongoDB Atlas** – Cloud-hosted MongoDB cluster
- **mongosh** – MongoDB Shell to run commands
- **VS Code** – To write the scripts
- **`.env` file** – To store the Atlas connection string securely
- **`.gitignore`** – To make sure the `.env` file is never pushed to GitHub

---

## Part 1 – Setting Up the Environment

### Step 1: Log in to MongoDB Atlas and Connect

I logged into [MongoDB Atlas](https://cloud.mongodb.com), created a project, and copied the connection string.

![Logging into Atlas and setting up the project](images/1.png)

### Step 2: Create a Working Directory

I created a new folder on my laptop for this practical and opened it in VS Code.

![Creating the working directory](images/2.png)

### Step 3: Store the Connection String Safely

I created a `.env` file to store my Atlas connection string, and a `.gitignore` file so it never gets accidentally pushed to GitHub.

![.env and .gitignore setup](images/3.png)

### Step 4: Connect to Atlas via mongosh

I connected my local working directory to the Atlas cluster using the `mongosh` shell.

![Connecting to Atlas via mongosh](images/4.png)

### Step 5: Add IP Address to Atlas Allowlist

I added my current IP address in Atlas so that the connection was allowed.

![Adding IP address to Atlas](images/5.png)

---

## Part 2 – Creating the Database and Collections

I created a database called **`ecommerce`** and set up four collections inside it:

| Collection    | Purpose                                      |
|---------------|----------------------------------------------|
| `users`       | Stores customer information                  |
| `categories`  | Stores product categories                    |
| `products`    | Stores the product catalog                   |
| `orders`      | Stores customer orders with embedded items   |

### Script: `01_setup.js`

```javascript
use ecommerce;

db.createCollection("users");
db.createCollection("categories");
db.createCollection("products");
db.createCollection("orders");
```

![Creating collections using 01_setup.js](images/6.png)

> **Why four collections?**  
> In a real e-commerce system, these four entities have different access patterns. Orders embed their items directly (so we don't need a separate `order_items` table like in SQL), but we keep products and users separate because they're referenced from many orders.

---

## Part 3 – Inserting Sample Data

### Script: `02_insert_data.js`

#### 3.1 – Inserting Users

I used `insertMany()` to insert multiple users at once.

![Inserting users](images/7.png)

Each user document has a name, email, phone, and a nested address object:

```json
{
  "name": "Tashi Dorji",
  "email": "tashi@example.com",
  "address": {
    "city": "Thimphu",
    "country": "Bhutan"
  },
  "createdAt": ISODate("2026-04-18T08:00:00Z")
}
```

#### 3.2 – Inserting Categories

![Inserting categories](images/8.png)

#### 3.3 – Inserting Products

Products use the **Attribute Pattern** — instead of having fixed columns for every possible product spec, I stored variable attributes in a flexible `attributes` object. This is one of MongoDB's biggest advantages over relational databases.

![Inserting products](images/9.png)

```json
{
  "name": "Wireless Bluetooth Headphones",
  "price": 129.99,
  "attributes": {
    "brand": "Acme Audio",
    "color": "black",
    "wireless": true,
    "batteryLifeHours": 24
  },
  "tags": ["audio", "wireless", "headphones"]
}
```

#### 3.4 – Inserting Orders

Orders embed their items directly inside the order document. This means one read operation fetches the full order — no joins needed.

![Inserting orders](images/10.png)

```json
{
  "userId": ObjectId("..."),
  "status": "PAID",
  "items": [
    { "productName": "Wireless Bluetooth Headphones", "quantity": 2, "lineTotal": 259.98 }
  ],
  "grandTotal": 269.97
}
```

---

## Part 4 – Aggregation Framework

Aggregation pipelines let you process documents through a series of stages — filtering, grouping, sorting, joining — all in one query. I wrote 4 aggregation queries in `03_aggregations.js`.

### Query 1: Daily Sales Totals

**Goal:** Find total revenue and number of orders for each day.

This uses `$match` → `$group` → `$project` → `$sort`.

![Daily sales aggregation](images/11.png)

![Daily sales result](images/12.png)

**Sample output:**
```json
{ "date": "2026-04-19", "totalRevenue": 269.97, "orderCount": 1 }
{ "date": "2026-04-20", "totalRevenue": 79.99,  "orderCount": 1 }
```

---

### Query 2: Top 5 Products by Revenue

**Goal:** Find which products made the most money.

This uses `$unwind` to break open the `items` array, then groups by product.

![Top products aggregation](images/13.png)

![Top products result](images/14.png)

---

### Query 3: Order Stats Per Customer

**Goal:** Find each customer's total spent, average order value, and number of orders.

This uses `$lookup` to join the `users` collection — similar to a SQL JOIN.

![Customer order stats aggregation](images/15.png)

![Customer order stats result](images/16.png)

---

### Query 4: Products with Category Name

**Goal:** List products alongside their category name (not just the category ID).

This uses `$lookup` to join `products` with `categories`.

![Products with category names](images/17.png)

![Products with category names result](images/18.png)

---

## Part 5 – Creating Indexes

Without indexes, MongoDB scans every single document to find what you're looking for (**COLLSCAN**). Indexes make lookups much faster by only scanning relevant data (**IXSCAN**).

I created 4 indexes in `04_indexes.js`.

### Index 1: Orders by User + Date

```javascript
db.orders.createIndex(
  { userId: 1, createdAt: -1 },
  { name: "idx_orders_user_createdAt" }
);
```

**Use case:** "Show me all orders for this user, newest first."

![Creating index 1](images/19.png)

---

### Index 2: Orders by Status + Date + Total (ESR Rule)

```javascript
db.orders.createIndex(
  { status: 1, createdAt: -1, grandTotal: 1 },
  { name: "idx_orders_status_createdAt_grandTotal" }
);
```

> **ESR Rule** = Equality → Sort → Range. This is the recommended order for compound indexes in MongoDB.

![Creating index 2](images/20.png)

---

### Index 3: Products by Category + Price

```javascript
db.products.createIndex(
  { categoryId: 1, price: 1 },
  { name: "idx_products_category_price" }
);
```

**Use case:** "Show me all Electronics products sorted by price."

![Creating index 3](images/21.png)

---

### Index 4: Text Index for Product Search

```javascript
db.products.createIndex(
  { name: "text", tags: "text" },
  { name: "idx_products_text", weights: { name: 10, tags: 5 } }
);
```

This lets users search for products using natural language, e.g., `$text: { $search: "wireless keyboard" }`.

![Creating text index](images/22.png)

---

## Part 6 – Query Performance Analysis with `explain()`

`explain("executionStats")` shows you exactly how MongoDB runs a query — how many documents it looked at, whether it used an index, and how long it took. I used this in `05_explain.js` to compare performance before and after adding an index.

### Step 1: Run `explain()` Without an Index

```javascript
db.orders.find(
  { status: "PAID", createdAt: { $gte: new Date("2026-04-19") } }
).sort({ createdAt: -1 }).explain("executionStats");
```

**Result:** MongoDB used a **COLLSCAN** — it scanned every document in the collection.

![explain() without index — COLLSCAN](images/23.png)

---

### Step 2: Create the Index

```javascript
db.orders.createIndex({ status: 1, createdAt: -1 });
```

![Creating the index for explain comparison](images/24.png)

---

### Step 3: Run `explain()` Again — After Index

```javascript
db.orders.find(
  { status: "PAID", createdAt: { $gte: new Date("2026-04-19") } }
).sort({ createdAt: -1 }).explain("executionStats");
```

**Result:** MongoDB now used an **IXSCAN** — it went straight to the relevant documents using the index.

![explain() with index — IXSCAN](images/25.png)

### Before vs After Summary

| Metric                  | Without Index (COLLSCAN) | With Index (IXSCAN) |
|-------------------------|--------------------------|----------------------|
| Scan Type               | COLLSCAN                 | IXSCAN               |
| Documents Examined      | All documents            | Only matching ones   |
| Execution Time          | Slower                   | Faster               |
| Scales well?            | ❌ No                    | ✅ Yes               |

> **Key takeaway:** On a small dataset like this one, the difference is tiny. But on a collection with millions of orders, the index would make queries thousands of times faster.

---

## Key Concepts Learned

| Concept | What It Means |
|---|---|
| **Embedding** | Storing related data inside the same document (e.g., order items inside an order) |
| **Referencing** | Storing a reference (ID) to another document (e.g., `userId` in orders) |
| **Attribute Pattern** | Using a flexible object to store variable product specs instead of fixed fields |
| **Aggregation Pipeline** | A series of stages that transform documents — like a pipeline in Linux |
| **`$lookup`** | Joins two collections — similar to SQL JOIN |
| **`$unwind`** | Breaks an array into separate documents so you can group/sum across items |
| **COLLSCAN** | Full collection scan — slow, reads every document |
| **IXSCAN** | Index scan — fast, only reads relevant documents |
| **ESR Rule** | Best practice ordering for compound indexes: Equality → Sort → Range |
| **`explain()`** | Tool to inspect how MongoDB executes a query |

---

## Scripts Reference

| File | What It Does |
|---|---|
| `01_setup.js` | Creates the `ecommerce` database and 4 collections |
| `02_insert_data.js` | Inserts sample users, categories, products, and orders |
| `03_aggregations.js` | 4 aggregation queries (sales, top products, customer stats, product catalog) |
| `04_indexes.js` | Creates 4 indexes (by user+date, status+date, category+price, text search) |
| `05_explain.js` | Runs `explain()` before and after indexing to compare performance |
