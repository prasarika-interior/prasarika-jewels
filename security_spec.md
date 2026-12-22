# Security Specification — Prasarika Jewels

## 1. Data Invariants
- Public visitors can read (`get` / `list`) storefront catalog documents: `siteConfig/main`, `services/{serviceId}`, and `gallery/{itemId}`.
- Only a verified administrator (`request.auth.token.email_verified == true` AND email matches `prasarikakumari@gmail.com` or UID exists in `/admins/{uid}`) may create, update, or delete any document in `siteConfig`, `services`, or `gallery`.
- Every document ID path variable is guarded by `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `size() <= 64`) on single-document operations.
- Every string field enforces explicit `.size()` bounds; image/data URL fields cap at 450,000 bytes (comfortably inside Firestore's 1 MB document ceiling).
- Every `create` verifies exact allowed and required keys (`hasAll` + `hasOnly`).
- Every `update` validates the complete entity via `isValid[Entity](incoming())`, uses `affectedKeys().hasOnly(...)`, preserves immutable `id` / `createdAt` fields, and requires `incoming().updatedAt == request.time`.
- `/admins/{adminUid}` is strictly unreadable and unwritable by non-admins; self-assigned admin promotion is completely blocked.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `setDoc` on `siteConfig/main` changing `contactNumber`.
2. Signed-in random user (`attacker@example.com`, `email_verified: true`) updating `siteConfig/main`.
3. Spoofed admin email (`prasarikakumari@gmail.com`, `email_verified: false`) updating `gallery/gold-1`.
4. Random user creating `/admins/{theirUid}` with `{ email: 'attacker@example.com', role: 'admin' }`.
5. Admin creating a `gallery` doc with extra shadow field `{ isVerified: true }`.
6. Admin creating a `gallery` doc with invalid category `'Diamonds'` (outside enum).
7. Admin creating a `gallery` doc with invalid `mediaType: 'audio'`.
8. Admin injecting a 1 MB string into `gallery/{id}.title`.
9. Admin creating a doc with poisoned ID containing slashes/spaces/oversized string.
10. Admin updating `gallery/gold-1` while tampering with immutable `createdAt`.
11. Admin updating `services/gold` with client-forged timestamp `updatedAt: 2099-01-01`.
12. Unauthenticated client attempting to `get` or `list` `/admins`.
