use("ecommerce");

// ============================================================
// PART A: BEFORE INDEX — Drop the index first to simulate no index
// ============================================================
print("========================================");
print("PART A: explain() WITHOUT index");
print("========================================");

// Drop the specific index if it exists
try {
  db.orders.dropIndex("idx_orders_status_createdAt");
  print("Dropped idx_orders_status_createdAt for demo\n");
} catch(e) {
  print("Index not found (already dropped or never created) — that's fine\n");
}

const beforePlan = db.orders.find(
  { status: "PAID", createdAt: { $gte: new Date("2026-04-19") } }
).sort({ createdAt: -1 }).explain("executionStats");

// Extract and print the key stats
const beforeStage     = beforePlan.queryPlanner.winningPlan.stage;
const beforeInputStage = beforePlan.queryPlanner.winningPlan.inputStage
                       ? beforePlan.queryPlanner.winningPlan.inputStage.stage
                       : "N/A";
const beforeDocsExam  = beforePlan.executionStats.totalDocsExamined;
const beforeKeysExam  = beforePlan.executionStats.totalKeysExamined;
const beforeTimeMs    = beforePlan.executionStats.executionTimeMillis;

print("--- Key Stats BEFORE index ---");
print("  Winning Plan Stage    :", beforeStage);
print("  Input Stage           :", beforeInputStage);
print("  totalDocsExamined     :", beforeDocsExam);
print("  totalKeysExamined     :", beforeKeysExam);
print("  executionTimeMillis   :", beforeTimeMs);
print("    COLLSCAN = full collection scan (slow in large datasets)");

// ============================================================
// PART B: CREATE THE INDEX
// ============================================================
print("\n========================================");
print("PART B: Creating index...");
print("========================================");

db.orders.createIndex(
  { status: 1, createdAt: -1 },
  { name: "idx_orders_status_createdAt" }
);
print(" Index created: { status: 1, createdAt: -1 }");

// ============================================================
// PART C: AFTER INDEX — Same query, now with index
// ============================================================
print("\n========================================");
print("PART C: explain() WITH index");
print("========================================");

const afterPlan = db.orders.find(
  { status: "PAID", createdAt: { $gte: new Date("2026-04-19") } }
).sort({ createdAt: -1 }).explain("executionStats");

// Extract key stats
const afterStage      = afterPlan.queryPlanner.winningPlan.stage;
const afterInputStage = afterPlan.queryPlanner.winningPlan.inputStage
                      ? afterPlan.queryPlanner.winningPlan.inputStage.stage
                      : "N/A";
const afterDocsExam   = afterPlan.executionStats.totalDocsExamined;
const afterKeysExam   = afterPlan.executionStats.totalKeysExamined;
const afterTimeMs     = afterPlan.executionStats.executionTimeMillis;

print("--- Key Stats AFTER index ---");
print("  Winning Plan Stage    :", afterStage);
print("  Input Stage           :", afterInputStage);
print("  totalDocsExamined     :", afterDocsExam);
print("  totalKeysExamined     :", afterKeysExam);
print("  executionTimeMillis   :", afterTimeMs);
print("   IXSCAN = index scan (efficient, scales well)");

// ============================================================
// PART D: Comparison Summary
// ============================================================
print("\n========================================");
print("COMPARISON SUMMARY");
print("========================================");
print("  Metric                BEFORE       AFTER");
print("  ─────────────────     ──────       ─────");
print("  Plan Stage           ", beforeInputStage, "     →", afterInputStage || afterStage);
print("  Docs Examined        ", beforeDocsExam, "           →", afterDocsExam);
print("  Keys Examined        ", beforeKeysExam, "           →", afterKeysExam);
print("  Execution Time (ms)  ", beforeTimeMs, "           →", afterTimeMs);
print("\n💡 With indexes, MongoDB uses IXSCAN instead of COLLSCAN,");
print("   examining only matching keys rather than every document.");

// ============================================================
// BONUS: Text Search query demo
// ============================================================
print("\n========================================");
print("BONUS: Text Search using idx_products_text");
print("========================================");

const searchResults = db.products.find(
  { $text: { $search: "wireless keyboard" } },
  { score: { $meta: "textScore" }, name: 1, price: 1, _id: 0 }
).sort({ score: { $meta: "textScore" } }).toArray();

print("Search results for 'wireless keyboard':");
searchResults.forEach(r => print(" ", JSON.stringify(r)));

print("\n explain() analysis complete!");
