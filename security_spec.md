# StudyMate AI Security Specification

## 1. Data Invariants
1. User profiles (`/users/{userId}`) contain PII (`email`) and learning metrics; only the verified owner (`request.auth.uid == userId` with `email_verified == true`) may read or mutate them.
2. Every subcollection document (`sessions`, `messages`, `notes`, `quizzes`, `flashcards`, `studyPlans`, `documents`, `goals`) must belong to an existing parent user document and carry `ownerId == request.auth.uid`.
3. Every `create` operation enforces strict `keys().hasAll(...)` and `keys().hasOnly(...)` allowlists plus `createdAt == request.time`.
4. Every `update` operation begins with `isValid[Entity](incoming())`, locks immutable fields (`id`, `ownerId`, `createdAt`), requires `updatedAt == request.time`, and restricts modified keys via `affectedKeys().hasOnly(...)`.
5. Quiz records are created in terminal `'completed'` state and cannot be modified afterward.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Cross-user profile read (`get /users/victimUid` as `attackerUid`) -> DENIED
2. Unverified email write (`create /users/uid` with `email_verified: false`) -> DENIED
3. Shadow field injection (`create /users/uid/notes/n1` with extra `isAdmin: true`) -> DENIED
4. Owner spoofing (`create /users/uid/sessions/s1` with `ownerId: "other"`) -> DENIED
5. Oversized ID poisoning (`create /users/uid/notes/<1500-char-id>`) -> DENIED
6. Unbounded content payload (`create /users/uid/notes/n1` with 60,000-char content) -> DENIED
7. Timestamp spoofing (`create` with client-forged past `createdAt`) -> DENIED
8. Immutable ownerId mutation (`update` changing `ownerId`) -> DENIED
9. Completed quiz score tampering (`update /users/uid/quizzes/q1` changing `score`) -> DENIED
10. Orphaned message creation (`create /users/uid/sessions/missing/messages/m1`) -> DENIED
11. Blanket list scraping (`list /users` or `list /users/victimUid/notes` as `attackerUid`) -> DENIED
12. Type poisoning on update (`update /users/uid/goals/g1` with `completed: "yes"`) -> DENIED
