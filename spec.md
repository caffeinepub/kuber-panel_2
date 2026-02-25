# Specification

## Summary
**Goal:** Add real-time fund activity and commission feeds, admin activation code generation, a contact administrator link on login, improved admin user management, and admin-configurable commission rates.

**Planned changes:**
- Upgrade Live Fund Activity screen to auto-poll every 3–5 seconds, showing animated transaction entries (fund type badge, color-coded amount, label, timestamp) with a pulsing "LIVE" indicator
- Upgrade My Commission screen to auto-poll every 3–5 seconds, calculating and displaying commission credits based on the user's active fund type rate (Gaming 15%, Stock 30%, Political 30%, Mixed 25%)
- Add a "Generate Activation Codes" section in Admin Dashboard where admin can generate unique codes, assign them to specific users, and view all codes with their used/unused status; backend validates codes on the Activation screen
- Add a "Contact Administrator" link on the Login page that opens https://t.me/kuberpanelgroup in a new tab, styled consistently with the existing theme
- Ensure Admin User Management displays all registered users in a scrollable/paginated list with email, registration date, activation status, and action buttons; updates without full page reload
- Add an "Update Commission Rates" section in Admin Dashboard to configure rates per fund type and change the active fund type per user; commission calculations use the updated rates

**User-visible outcome:** Users see live-updating transaction and commission feeds without manual refresh. Admins can generate and assign activation codes, view all users, and configure commission rates per fund type. New users can contact the administrator directly from the login screen.
