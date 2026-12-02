# Security Specification — ፍሬዘውድ ጤና (Firestore)

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`bloodSugarReadings`, `insulinSchedules`, `insulinLogs`, `mealCompletions`) belongs strictly to the verified authenticated user whose `request.auth.uid == userId`.
2. Every subcollection document requires the parent `/users/{userId}` document to exist on create/update (Master Gate) and enforces `ownerId == request.auth.uid`.
3. `uid`, `ownerId`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. All strings enforce explicit `.size()` bounds; all IDs match `^[a-zA-Z0-9_\-]+$` and `<= 128` chars.
5. `valueMgDl` is constrained to `25..650`, `doseUnits` to `1..200`, and enum fields (`fastingSeasonKey`, `timing`, `timingKey`, `status`) must match allowlisted regex patterns.
6. No PII (`email`, `phone`, `address`) is stored in `/users/{userId}` or any subcollection.
7. Default-deny catch-all rule (`match /{document=**} { allow read, write: if false; }`) rejects any unlisted collection, including `/test/connection`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read/write**: Any read or write to `/users/u1/bloodSugarReadings/r1` with `request.auth == null`.
2. **Unverified email write**: Authenticated user with `email_verified: false` creating `/users/u1`.
3. **Cross-user read/list**: Verified user `u2` attempting `get` or `list` on `/users/u1/bloodSugarReadings`.
4. **OwnerId spoofing**: Verified user `u1` creating `/users/u1/bloodSugarReadings/r1` with `ownerId: "u2"`.
5. **Shadow / ghost field injection**: User `u1` creating `/users/u1` with extra unexpected key `isAdmin: true` or `role: "admin"`.
6. **Client-forged timestamp**: User `u1` creating `/users/u1/bloodSugarReadings/r1` with a past client timestamp instead of `request.time`.
7. **Out-of-range glucose value**: User `u1` creating a `BloodSugarReading` with `valueMgDl: 9999` or `valueMgDl: -5`.
8. **Invalid enum value**: User `u1` creating a `BloodSugarReading` with `timing: "invalid_timing"` or `InsulinSchedule` with `time24: "25:99"`.
9. **String resource exhaustion**: User `u1` creating a `BloodSugarReading` with a 500-character `note` (exceeding `maxLength: 140`).
10. **Document ID poisoning**: User `u1` writing `/users/u1/bloodSugarReadings/bad$id!@#` violating `^[a-zA-Z0-9_\-]+$`.
11. **Update immutability bypass**: User `u1` updating `/users/u1/insulinSchedules/s1` and attempting to mutate `ownerId` or `createdAt`.
12. **Orphaned subcollection write**: User `u1` creating `/users/u1/bloodSugarReadings/r1` when parent `/users/u1` does not exist.
