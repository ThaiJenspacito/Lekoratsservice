# Security Specification — Author Dashboard Firestore Rules

## 1. Data Invariants
1. **Default Deny**: Any path not explicitly matched (`/users/{userId}`, `/users/{userId}/manuscripts/{manuscriptId}`, `/users/{userId}/orders/{orderId}`) is strictly denied for all reads and writes.
2. **Verified Identity Only**: Every authenticated read/write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **PII Isolation**: `/users/{userId}` stores email PII; `get` is strictly restricted to `userId == request.auth.uid`, and `list` is explicitly forbidden (`allow list: if false`).
4. **Master Gate Relational Sync**: Manuscripts and orders live in user-scoped subcollections and require `exists(/databases/$(database)/documents/users/$(userId))` on writes and strict `userId == request.auth.uid && resource.data.ownerId == request.auth.uid` on reads/lists.
5. **Relational Integrity for Orders**: Creating a `ServiceOrder` requires `exists(/databases/$(database)/documents/users/$(userId)/manuscripts/$(incoming().manuscriptId))` so orphaned orders cannot be written.
6. **Immutability & Temporal Integrity**: `ownerId`, `uid`, `orderNumber`, `manuscriptId`, and `createdAt` cannot be modified after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
7. **Terminal State Locking**: A manuscript with `status == 'completed'` and an order with `status in ['delivered', 'cancelled']` cannot be mutated further.
8. **Action-Based Updates & Strict Keys**: Every create enforces `keys().hasAll(...) && keys().hasOnly(...)`; every update enforces `isValid[Entity](incoming())` plus action-scoped `incoming().diff(existing()).affectedKeys().hasOnly(...)`. On orders, `paymentChannel` is restricted to `['direct_invoice', 'fiverr', 'stripe']`, and transitioning `pending -> in_progress` requires `incoming().paymentChannel == 'stripe'` with only `['status', 'paymentChannel', 'updatedAt']` modified.

## 2. The "Dirty Dozen" Attack Payloads (All MUST fail with PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `/users/uidA/manuscripts/ms1` with `request.auth == null`.
2. **Unverified Email Write**: Creating a profile with `request.auth.token.email_verified == false`.
3. **Cross-User PII Read**: User B calling `get` on `/users/uidA`.
4. **Users Collection Enumeration**: Any user calling `list` on `/users`.
5. **Identity Spoofing on Create**: User A creating `/users/uidA/manuscripts/ms1` with `ownerId: "uidB"`.
6. **Shadow / Ghost Field Injection**: Creating a manuscript with an extra field `{ isAdmin: true }` or `{ role: "admin" }`.
7. **ID Poisoning**: Creating `/users/uidA/manuscripts/invalid id with spaces and $$$` or >128 chars.
8. **Orphaned Service Order**: Creating an order with `manuscriptId: "nonexistent-ms"` that does not exist under `/users/uidA/manuscripts/`.
9. **Client Timestamp Forgery**: Creating a manuscript with a backdated `createdAt` instead of `request.time`.
10. **Immutable Field Tampering**: Updating `ownerId`, `orderNumber`, or `createdAt` on an existing order.
11. **Terminal State Bypass**: Updating a manuscript whose existing `status == 'completed'`, or an order whose existing `status == 'delivered'`.
12. **Value Poisoning on Allowed Key**: Updating `notes` on a manuscript with a 5,000-character string (>1500 maxLength) or `wordCount: 9999999` (>300000).
