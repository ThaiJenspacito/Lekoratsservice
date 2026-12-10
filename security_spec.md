# Security Specification — Author Dashboard Firestore Rules

## 1. Data Invariants
1. **Default Deny**: Any path not explicitly matched (`/users/{userId}`, `/users/{userId}/manuscripts/{manuscriptId}`, `/users/{userId}/orders/{orderId}`, `/users/{userId}/journalEntries/{entryId}`) is strictly denied for all reads and writes.
2. **Verified Identity Only**: Every authenticated read/write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **PII Isolation**: `/users/{userId}` stores email PII; `get` is strictly restricted to `userId == request.auth.uid`, and `list` is explicitly forbidden (`allow list: if false`).
4. **Master Gate Relational Sync**: Manuscripts, orders, and journal entries live in user-scoped subcollections and require `exists(/databases/$(database)/documents/users/$(userId))` (or `existsAfter` on create) on writes and strict `userId == request.auth.uid && resource.data.ownerId == request.auth.uid` on reads/lists.
5. **Relational Integrity for Orders**: Creating a `ServiceOrder` requires `exists(/databases/$(database)/documents/users/$(userId)/manuscripts/$(incoming().manuscriptId))` so orphaned orders cannot be written.
6. **Immutability & Temporal Integrity**: `ownerId`, `uid`, `orderNumber`, `orderCode`, `versionLabel`, `fileName`, `manuscriptId`, and `createdAt` cannot be modified after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
7. **Terminal State Locking**: A manuscript with `status == 'completed'`, an order with `status in ['delivered', 'cancelled']`, and a journal entry with `status == 'archived'` cannot be mutated further.
8. **Action-Based Updates, Bounded Arrays & Strict Keys**: Every create enforces `keys().hasAll(...) && keys().hasOnly(...)`; every update enforces `isValid[Entity](incoming())` plus action-scoped `incoming().diff(existing()).affectedKeys().hasOnly(...)`. `selectedSkillNumbers` on `JournalVersion` is strictly bounded (`size() >= 1 && size() <= 10`) with element type checking (`selectedSkillNumbers[0] is int`). On orders, `paymentChannel` is restricted to `['direct_invoice', 'fiverr', 'stripe']`, and transitioning `pending -> in_progress` requires `incoming().paymentChannel == 'stripe'` with only `['status', 'paymentChannel', 'updatedAt']` modified.

## 2. The "Dirty Dozen" Attack Payloads (All MUST fail with PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `/users/uidA/manuscripts/ms1` or `/users/uidA/journalEntries/j1` with `request.auth == null`.
2. **Unverified Email Write**: Creating a profile or journal entry with `request.auth.token.email_verified == false`.
3. **Cross-User PII & Journal Read**: User B calling `get` or `list` on `/users/uidA` or `/users/uidA/journalEntries`.
4. **Users Collection Enumeration**: Any user calling `list` on `/users`.
5. **Identity Spoofing on Create**: User A creating `/users/uidA/journalEntries/j1` with `ownerId: "uidB"`.
6. **Shadow / Ghost Field Injection**: Creating a manuscript or journal entry with an extra field `{ isAdmin: true }` or `{ role: "admin" }`.
7. **ID Poisoning**: Creating `/users/uidA/journalEntries/invalid id $$$` or >128 chars.
8. **Orphaned Service Order**: Creating an order with `manuscriptId: "nonexistent-ms"` that does not exist under `/users/uidA/manuscripts/`.
9. **Client Timestamp Forgery**: Creating a journal entry with a backdated `createdAt` instead of `request.time`.
10. **Immutable Field Tampering**: Updating `ownerId`, `orderCode`, `fileName`, `versionLabel`, or `createdAt` on an existing journal entry.
11. **Terminal State Bypass**: Updating a manuscript whose existing `status == 'completed'`, an order whose existing `status == 'delivered'`, or a journal entry whose existing `status == 'archived'`.
12. **Value & Array Poisoning on Allowed Keys**: Updating `authorNotes` with >1500 chars, uploading `editedContent` >65000 chars, or passing >10 entries in `selectedSkillNumbers`.
