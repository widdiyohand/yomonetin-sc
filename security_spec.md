# Security Specification — Yo Monetine Showcase

## 1. Collections & Data Invariants
- **`/admins/{uid}`**: Trusted RBAC table. Document ID must match `isValidId(uid)`. Readable only by the matching user (`request.auth.uid == uid`) or `isAdmin()`. Mutable only by `isAdmin()`. Bootstrapped owner email `widdiyohand91@gmail.com` requires `request.auth.token.email_verified == true`.
- **`/works/{workId}`**: Public showcase catalog. No buyer counts, ratings, or sales fields are permitted (`hasOnly` allowlist blocks shadow fields). Public `get`/`list` restricted to `resource.data.status == 'published'`. Drafts and all mutations (`create`/`update`/`delete`) require `isAdmin()`. `createdAt` is immutable and equals `request.time` on creation; `updatedAt` equals `request.time` on every write.
- **`/creators/{creatorId}`**: Public creator directory. Contact links are intentionally published business channels; non-published profiles and all mutations require `isAdmin()`.
- **`/submissions/{submissionId}`**: Contains member `submitterEmail` (PII) and curation status.
  - Creation requires verified Google Auth (`email_verified == true`).
  - `submitterUid` must equal `request.auth.uid` and `submitterEmail` must equal `request.auth.token.email`.
  - `status` on create MUST be `'pending'` and `adminNote` MUST be `''`.
  - `read` (`get` and `list`) strictly restricted to `resource.data.submitterUid == request.auth.uid` or `isAdmin()`.
  - `update` and `delete` strictly restricted to `isAdmin()`. Updates on submissions can only affect `['status', 'adminNote', 'updatedAt']`, locking `submitterUid`, `submitterEmail`, and `createdAt`.
  - Terminal state locking: once a submission is `'approved'` or `'rejected'`, non-admins cannot alter it (only `isAdmin()` override exists).
- **`/test/connection`**: Denied by global default-deny catch-all; startup connectivity check catches non-offline errors safely.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Admin Self-Grant** (`POST /admins/attackerUid` with `{ role: "admin" }`) -> DENIED (requires `isAdmin()`).
2. **Email Spoofing** (unverified token with `email: "widdiyohand91@gmail.com", email_verified: false`) -> DENIED (`email_verified == true` enforced).
3. **Ghost Shadow Field on Work** (`POST /works/new-work` including `salesCount: 999` or `rating: 5`) -> DENIED (`hasOnly` key allowlist).
4. **Submission Identity Spoofing** (`POST /submissions/sub1` with `submitterUid: "other-uid"`) -> DENIED (`submitterUid == request.auth.uid`).
5. **Submission Email Spoofing** (`POST /submissions/sub1` with `submitterEmail: "victim@example.com"`) -> DENIED (`submitterEmail == request.auth.token.email`).
6. **Submission State Shortcutting** (`POST /submissions/sub1` with `status: "approved"`) -> DENIED (`status == 'pending'` enforced on create).
7. **Submission Admin Note Injection** (`POST /submissions/sub1` with `adminNote: "Approved!"`) -> DENIED (`adminNote == ''` enforced on create).
8. **Cross-User PII Read** (`GET /submissions/otherUserSub` or unfiltered `LIST /submissions`) -> DENIED (`resource.data.submitterUid == request.auth.uid || isAdmin()`).
9. **ID Poisoning** (`POST /works/` with 200-char ID or invalid symbols like `foo$bar`) -> DENIED (`isValidId()` regex + max size 128).
10. **Dangerous URL Protocol** (`ctaUrl: "javascript:alert(1)"` on work or submission) -> DENIED (`matches('^https?://.+')`).
11. **Timestamp Forgery** (`createdAt: "2020-01-01"` client timestamp) -> DENIED (`createdAt == request.time`).
12. **Unbounded Array Poisoning** (`included` with 100 entries or non-string first element) -> DENIED (`size() >= 1 && size() <= 12 && data.included[0] is string`).

## 3. Red Team Audit Checklist
- Default-deny catch-all at top of `match /databases/{database}/documents`: YES.
- Zero `request.resource` / `incoming()` references in `read` or `delete` blocks: YES.
- Zero blanket `allow list: if isSignedIn()`: YES.
- Every `is string` has explicit `.size()` check: YES.
- Every `update` block begins with `isValid[Entity](incoming())`: YES.
- `isAdmin()` checks `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or verified owner email: YES.
