use("ecommerce");

// Drop existing indexes (except _id) before recreating
db.orders.dropIndexes();
db.products.dropIndexes();
print("Existing indexes dropped (except _id)\n");

// ----------------------------
// INDEX 1: Orders by User + Date
// Use case: Fetch recent orders for a specific user
// Pattern: Equality (userId) + Sort (createdAt)
// ----------------------------
db.orders.createIndex(
  { userId: 1, createdAt: -1 },
  { name: "idx_orders_user_createdAt" }
);
print("Index 1 created: idx_orders_user_createdAt");
print("   Supports: db.orders.find({ userId: <id> }).sort({ createdAt: -1 })\n");

// ----------------------------
// INDEX 2: Orders by Status + Date + Total (ESR Rule)
// Use case: Filter paid orders in a date range, sorted newest first
// Pattern: Equality (status) → Sort (createdAt) → Range (grandTotal)
// ----------------------------
db.orders.createIndex(
  { status: 1, createdAt: -1, grandTotal: 1 },
  { name: "idx_orders_status_createdAt_grandTotal" }
);
print("Index 2 created: idx_orders_status_createdAt_grandTotal");
print("   ESR Rule: Equality=status, Sort=createdAt, Range=grandTotal\n");

// ----------------------------
// INDEX 3: Products by Category + Price
// Use case: List products in a category sorted by price
// ----------------------------
db.products.createIndex(
  { categoryId: 1, price: 1 },
  { name: "idx_products_category_price" }
);
print("Index 3 created: idx_products_category_price");
print("   Supports: db.products.find({ categoryId: <id> }).sort({ price: 1 })\n");

// ----------------------------
// INDEX 4: Text Index for Product Search
// Use case: Full-text search across product names and tags
// Weights: name is more important (10) than tags (5)
// ----------------------------
db.products.createIndex(
  { name: "text", tags: "text" },
  {
    name: "idx_products_text",
    weights: { name: 10, tags: 5 }
  }
);
print("Index 4 created: idx_products_text");
print("   Supports: db.products.find({ $text: { $search: 'wireless' } })\n");

// ----------------------------
// List all indexes created
// ----------------------------
print("========================================");
print("All indexes on 'orders' collection:");
db.orders.getIndexes().forEach(idx => print(" -", idx.name));

print("\nAll indexes on 'products' collection:");
db.products.getIndexes().forEach(idx => print(" -", idx.name));

print("\n All indexes created successfully!");