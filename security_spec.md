# Security Specification: Zara Collections e-Commerce Catalog

## 1. Data Invariants
1. **Public Catalog Access**: E-commerce products that are published (`isPublished == true`) must be visible to everyone, including unauthenticated guest visitors.
2. **Admin-Only Modification**: Creating, updating, or deleting products must require a valid signed-in administrator session.
3. **Draft Separation**: Products that are not published (`isPublished == false`) must only be readable by authenticated administrators, protecting upcoming releases.
4. **Data Integrity & Type Safety**: Any product document must conform strictly to the product schema (correct types, limits, and values).

---

## 2. The "Dirty Dozen" Threat Payloads
Here are 12 specific payloads or operations designed to breach identity, integrity, and authorization rules, which must return `PERMISSION_DENIED`.

### Payload 1: Unauthenticated Create Attempt
* **Goal**: An anonymous user attempts to inject a malicious or spam product.
* **Payload**:
  ```json
  {
    "name": "Spam Product",
    "description": "Spam",
    "mrp": 100,
    "sellingPrice": 50,
    "category": "Women",
    "subCategory": "Kurti",
    "stock": 10,
    "isPublished": true
  }
  ```
* **Expected Result**: `PERMISSION_DENIED`

### Payload 2: Massive Product Name (Denial of Wallet)
* **Goal**: An attacker attempts to inject a huge string into the name field to consume storage quota.
* **Payload**:
  ```json
  {
    "name": "A".repeat(10000),
    "description": "Spam description",
    "mrp": 100,
    "sellingPrice": 50,
    "category": "Women",
    "subCategory": "Kurti",
    "stock": 10,
    "isPublished": true
  }
  ```
* **Expected Result**: `PERMISSION_DENIED`

### Payload 3: Invalid Category Value (Type Poisoning)
* **Goal**: Inject an unsupported category to break frontend filtering and layout.
* **Payload**:
  ```json
  {
    "name": "Invalid Category Product",
    "description": "Elegant clothing",
    "mrp": 100,
    "sellingPrice": 50,
    "category": "InvalidCategoryName",
    "subCategory": "Kurti",
    "stock": 10,
    "isPublished": true
  }
  ```
* **Expected Result**: `PERMISSION_DENIED`

### Payload 4: Invalid Field Type (Boolean as String)
* **Goal**: Bypass type validation by sending `"true"` as a string instead of a boolean value.
* **Payload**:
  ```json
  {
    "name": "Type Poison Product",
    "description": "description",
    "mrp": 100,
    "sellingPrice": 50,
    "category": "Women",
    "subCategory": "Kurti",
    "stock": 10,
    "isPublished": "true"
  }
  ```
* **Expected Result**: `PERMISSION_DENIED`

### Payload 5: Negative Pricing (Economic Sabotage)
* **Goal**: Create a product with negative pricing or MRP to break checkout calculations.
* **Payload**:
  ```json
  {
    "name": "Free Product",
    "description": "description",
    "mrp": -100,
    "sellingPrice": -50,
    "category": "Women",
    "subCategory": "Kurti",
    "stock": 10,
    "isPublished": true
  }
  ```
* **Expected Result**: `PERMISSION_DENIED` (handled by validating positive values if requested, or basic type validation)

### Payload 6: Unauthenticated Delete Attempt
* **Goal**: Anonymous attacker attempts to wipe out a popular product catalog item.
* **Operation**: `DELETE /products/some_valid_product_id` (No auth)
* **Expected Result**: `PERMISSION_DENIED`

### Payload 7: Draft Catalog Data Scrape (PII / Leak)
* **Goal**: Anonymous user queries draft (unpublished) items.
* **Operation**: `GET /products/draft_item` where `isPublished` is false.
* **Expected Result**: `PERMISSION_DENIED`

### Payload 8: Immutable Field Tampering (createdAt Modification)
* **Goal**: Modify the `createdAt` timestamp of an existing product to manipulate sorting.
* **Payload**: Attempt to update `createdAt` from `1625093742435` to `1825093742435`.
* **Expected Result**: `PERMISSION_DENIED`

### Payload 9: Invalid Product ID Injection (ID Poisoning)
* **Goal**: Attacker tries to inject a huge junk ID or path injection into the document path.
* **Operation**: `CREATE /products/some_massive_junk_id_here_that_is_extremely_long...`
* **Expected Result**: `PERMISSION_DENIED`

### Payload 10: Oversized Image List (Denial of Wallet)
* **Goal**: Inject a list of 100 custom images to expand database storage size per record.
* **Payload**: `images` containing 100 image URLs.
* **Expected Result**: `PERMISSION_DENIED`

### Payload 11: Stock Modification by Guest User (Inventory Poisoning)
* **Goal**: Guest shopper directly updates the stock count of an item.
* **Operation**: `UPDATE /products/some_product` changing `stock` without admin auth.
* **Expected Result**: `PERMISSION_DENIED`

### Payload 12: Empty Product Fields Bypass
* **Goal**: Create a product with missing required fields like description or stock.
* **Payload**: Missing `description` or `stock`.
* **Expected Result**: `PERMISSION_DENIED`

---

## 3. Conceptual Security Test Runner
Below is a conceptual test file utilizing `@firebase/rules-unit-testing` validating these security rules.

```typescript
import * as testing from '@firebase/rules-unit-testing';
import * as fs from 'fs';

const PROJECT_ID = "weighty-sprite-gcf5x";
const DATABASE_ID = "ai-studio-d9a1be8e-6048-4ed5-8149-31a9c0fe4e15";

describe("Zara Collections Security Rules", () => {
  beforeAll(async () => {
    const rules = fs.readFileSync('firestore.rules', 'utf8');
    await testing.loadFirestoreRules({ projectId: PROJECT_ID, databaseId: DATABASE_ID, rules });
  });

  afterEach(async () => {
    await testing.clearFirestoreData({ projectId: PROJECT_ID, databaseId: DATABASE_ID });
  });

  test("Anonymous cannot write products", async () => {
    const db = testing.initializeTestApp({ projectId: PROJECT_ID, databaseId: DATABASE_ID, auth: null }).firestore();
    const docRef = db.collection('products').doc('test');
    await testing.assertFails(docRef.set({ name: "Spam" }));
  });

  test("Anonymous can read published products", async () => {
    const db = testing.initializeTestApp({ projectId: PROJECT_ID, databaseId: DATABASE_ID, auth: null }).firestore();
    const adminDb = testing.initializeAdminApp({ projectId: PROJECT_ID, databaseId: DATABASE_ID }).firestore();
    
    await adminDb.collection('products').doc('public_item').set({
      name: "Kurti",
      description: "Pretty Kurti",
      mrp: 1000,
      sellingPrice: 500,
      discount: 50,
      category: "Women",
      subCategory: "Kurti",
      images: [],
      stock: 5,
      isNewArrival: false,
      isFeatured: false,
      isPublished: true,
      createdAt: Date.now()
    });

    const docRef = db.collection('products').doc('public_item');
    await testing.assertSucceeds(docRef.get());
  });

  test("Anonymous cannot read draft products", async () => {
    const db = testing.initializeTestApp({ projectId: PROJECT_ID, databaseId: DATABASE_ID, auth: null }).firestore();
    const adminDb = testing.initializeAdminApp({ projectId: PROJECT_ID, databaseId: DATABASE_ID }).firestore();
    
    await adminDb.collection('products').doc('draft_item').set({
      name: "Kurti",
      description: "Upcoming Kurti",
      mrp: 1000,
      sellingPrice: 500,
      discount: 50,
      category: "Women",
      subCategory: "Kurti",
      images: [],
      stock: 5,
      isNewArrival: false,
      isFeatured: false,
      isPublished: false,
      createdAt: Date.now()
    });

    const docRef = db.collection('products').doc('draft_item');
    await testing.assertFails(docRef.get());
  });

  test("Admin can write valid product", async () => {
    const db = testing.initializeTestApp({ projectId: PROJECT_ID, databaseId: DATABASE_ID, auth: { uid: 'admin1' } }).firestore();
    const docRef = db.collection('products').doc('valid_item');
    await testing.assertSucceeds(docRef.set({
      name: "Banarasi Saree",
      description: "Exquisite Banarasi silk saree.",
      mrp: 5000,
      sellingPrice: 3500,
      discount: 30,
      category: "Women",
      subCategory: "Kurti",
      images: ["https://example.com/image.jpg"],
      stock: 10,
      isNewArrival: true,
      isFeatured: true,
      isPublished: true,
      createdAt: Date.now()
    }));
  });
});
```
