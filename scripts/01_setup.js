use("ecommerce");

db.createCollection("users");
db.createCollection("categories");
db.createCollection("products");
db.createCollection("orders");

print("Collections created: users, categories, products, orders");
print("Collections in ecommerce DB:");
db.getCollectionNames().forEach(c => print("  -", c));
