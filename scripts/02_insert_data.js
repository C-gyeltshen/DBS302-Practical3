use("ecommerce");

// ----------------------------
// 2.1 Insert Users
// ----------------------------
db.users.deleteMany({}); // clear before re-inserting

db.users.insertMany([
  {
    name: "Tashi Dorji",
    email: "tashi@example.com",
    phone: "+975-17-123-456",
    address: {
      line1: "Building 12",
      city: "Thimphu",
      country: "Bhutan",
      postalCode: "11001"
    },
    createdAt: new Date("2026-04-18T08:00:00Z")
  },
  {
    name: "Sonam Choden",
    email: "sonam@example.com",
    phone: "+975-17-654-321",
    address: {
      line1: "Flat 3B",
      city: "Phuntsholing",
      country: "Bhutan",
      postalCode: "21001"
    },
    createdAt: new Date("2026-04-19T10:30:00Z")
  }
]);
print("✅ Users inserted:", db.users.countDocuments());

// ----------------------------
// 2.2 Insert Categories
// ----------------------------
db.categories.deleteMany({});

const electronicsId = new ObjectId();
const accessoriesId = new ObjectId();

db.categories.insertMany([
  { _id: electronicsId, name: "Electronics",  slug: "electronics",  parentCategoryId: null },
  { _id: accessoriesId, name: "Accessories",  slug: "accessories",  parentCategoryId: electronicsId }
]);
print("✅ Categories inserted:", db.categories.countDocuments());

// ----------------------------
// 2.3 Insert Products
// ----------------------------
db.products.deleteMany({});

const headphonesId = new ObjectId();
const cableId      = new ObjectId();
const keyboardId   = new ObjectId();

db.products.insertMany([
  {
    _id: headphonesId,
    name: "Wireless Bluetooth Headphones",
    slug: "wireless-bluetooth-headphones",
    categoryId: electronicsId,
    price: 129.99,
    currency: "USD",
    stock: 200,
    attributes: { brand: "Acme Audio", color: "black", wireless: true, batteryLifeHours: 24 },
    tags: ["audio", "wireless", "headphones"],
    createdAt: new Date("2026-04-18T10:00:00Z")
  },
  {
    _id: cableId,
    name: "USB-C Cable 1m",
    slug: "usb-c-cable-1m",
    categoryId: accessoriesId,
    price: 9.99,
    currency: "USD",
    stock: 500,
    attributes: { brand: "Acme Tech", lengthMeters: 1, color: "white" },
    tags: ["cable", "usb-c"],
    createdAt: new Date("2026-04-18T11:00:00Z")
  },
  {
    _id: keyboardId,
    name: "Mechanical Keyboard",
    slug: "mechanical-keyboard",
    categoryId: electronicsId,
    price: 79.99,
    currency: "USD",
    stock: 150,
    attributes: { brand: "Acme Input", layout: "US", switchType: "blue", backlight: true },
    tags: ["keyboard", "mechanical", "backlit"],
    createdAt: new Date("2026-04-19T09:00:00Z")
  }
]);
print("✅ Products inserted:", db.products.countDocuments());

// ----------------------------
// 2.4 Insert Orders
// ----------------------------
db.orders.deleteMany({});

const tashi = db.users.findOne({ email: "tashi@example.com" });
const sonam = db.users.findOne({ email: "sonam@example.com" });

db.orders.insertMany([
  {
    userId: tashi._id,
    status: "PAID",
    items: [
      {
        productId: headphonesId,
        productName: "Wireless Bluetooth Headphones",
        unitPrice: 129.99,
        quantity: 2,
        lineTotal: 259.98
      },
      {
        productId: cableId,
        productName: "USB-C Cable 1m",
        unitPrice: 9.99,
        quantity: 1,
        lineTotal: 9.99
      }
    ],
    grandTotal: 269.97,
    currency: "USD",
    createdAt: new Date("2026-04-19T15:30:00Z"),
    paymentMethod: "CARD"
  },
  {
    userId: sonam._id,
    status: "PAID",
    items: [
      {
        productId: keyboardId,
        productName: "Mechanical Keyboard",
        unitPrice: 79.99,
        quantity: 1,
        lineTotal: 79.99
      }
    ],
    grandTotal: 79.99,
    currency: "USD",
    createdAt: new Date("2026-04-20T09:15:00Z"),
    paymentMethod: "COD"
  }
]);
print("✅ Orders inserted:", db.orders.countDocuments());
print("\n🎉 All sample data inserted successfully!");
