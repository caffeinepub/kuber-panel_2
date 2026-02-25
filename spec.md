# Specification

## Summary
**Goal:** Make activation codes globally unique, independently generatable by the admin at any time, and strictly single-use only.

**Planned changes:**
- Update the backend so activation codes are globally unique (UUID or random alphanumeric) and marked as "used" permanently after a successful activation attempt.
- Reject any reuse of an already-used code with an appropriate error response.
- Update the Admin Dashboard "Generate Activation Codes" section so the "Generate Code" button works without requiring a user to be selected first.
- Allow the admin to optionally assign a generated code to a user via a dropdown after generation.
- Display each code's status (used/unused) and assigned user (if any) in the codes list, with visual distinction between used and unused codes.
- Show a clear error message on the Activation screen if a user attempts to use an already-used code.

**User-visible outcome:** Admins can generate unique activation codes at any time without selecting a user first, optionally assign them afterward, and see each code's used/unused status in the dashboard. Users who try to reuse an already-consumed code will see a clear error message.
