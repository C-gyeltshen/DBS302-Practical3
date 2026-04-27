use("ecommerce");

// ----------------------------
// QUERY 1: Daily Sales Totals
// Goal: Total revenue and order count per day for PAID orders
// ----------------------------
print("\n========================================");
print("QUERY 1: Daily Sales Totals");
print("========================================");

const dailySales = db.orders.aggregate([
  { $match: { status: "PAID" } },
  {
    $group: {
      _id: {
        year:  { $year:  "$createdAt" },
        month: { $month: "$createdAt" },
        day:   { $dayOfMonth: "$createdAt" }
      },
      totalRevenue: { $sum: "$grandTotal" },
      orderCount:   { $sum: 1 }
    }
  },
  {
    $project: {
      _id: 0,
      date: {
        $dateFromParts: {
          year:  "$_id.year",
          month: "$_id.month",
          day:   "$_id.day"
        }
      },
      totalRevenue: 1,
      orderCount:   1
    }
  },
  { $sort: { date: 1 } }
]).toArray();

dailySales.forEach(r => print(JSON.stringify(r)));

// ----------------------------
// QUERY 2: Top Products by Revenue
// Goal: Find top 5 products by total revenue across all orders
// ----------------------------
print("\n========================================");
print("QUERY 2: Top 5 Products by Revenue");
print("========================================");

const topProducts = db.orders.aggregate([
  { $match: { status: "PAID" } },
  { $unwind: "$items" },
  {
    $group: {
      _id:           "$items.productId",
      productName:   { $first: "$items.productName" },
      totalRevenue:  { $sum: "$items.lineTotal" },
      totalQuantity: { $sum: "$items.quantity" }
    }
  },
  { $sort: { totalRevenue: -1 } },
  { $limit: 5 }
]).toArray();

topProducts.forEach(r => print(JSON.stringify(r)));

// ----------------------------
// QUERY 3: Average Order Value per User
// Goal: Avg, min, max order value per customer (with $lookup join)
// ----------------------------
print("\n========================================");
print("QUERY 3: Order Stats per Customer");
print("========================================");

const customerStats = db.orders.aggregate([
  { $match: { status: "PAID" } },
  {
    $group: {
      _id:           "$userId",
      totalOrders:   { $sum: 1 },
      totalSpent:    { $sum: "$grandTotal" },
      minOrderValue: { $min: "$grandTotal" },
      maxOrderValue: { $max: "$grandTotal" },
      avgOrderValue: { $avg: "$grandTotal" }
    }
  },
  {
    $lookup: {
      from:         "users",
      localField:   "_id",
      foreignField: "_id",
      as:           "user"
    }
  },
  { $unwind: "$user" },
  {
    $project: {
      _id:           0,
      userName:      "$user.name",
      totalOrders:   1,
      totalSpent:    1,
      minOrderValue: 1,
      maxOrderValue: 1,
      avgOrderValue: 1
    }
  },
  { $sort: { totalSpent: -1 } }
]).toArray();

customerStats.forEach(r => print(JSON.stringify(r)));

// ----------------------------
// QUERY 4: Product Catalog with Category Name
// Goal: List products joined with their category name
// ----------------------------
print("\n========================================");
print("QUERY 4: Products with Category Name");
print("========================================");

const catalog = db.products.aggregate([
  {
    $lookup: {
      from:         "categories",
      localField:   "categoryId",
      foreignField: "_id",
      as:           "category"
    }
  },
  { $unwind: "$category" },
  {
    $project: {
      _id:                  0,
      name:                 1,
      price:                1,
      "attributes.brand":   1,
      "attributes.color":   1,
      categoryName:         "$category.name"
    }
  },
  { $sort: { categoryName: 1, name: 1 } }
]).toArray();

catalog.forEach(r => print(JSON.stringify(r)));

print("\n🎉 All aggregation queries completed!");
