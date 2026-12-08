# Foto Pantanal — RF01–RF05

## Public cart and customer registration
- [ ] Make cart and customer registration visible on desktop/mobile while preserving storefront assets and products.
- [ ] Persist cart across reloads; validate and reuse safely persisted customer registration in transactional checkout.
- [ ] Test integration, real desktop/mobile flows, validation and privacy without changing final product values.
- [ ] Publish only after passing tests and security checks; report actual deployment status.

- [x] Repair schema grants, migrations and profile signup trigger; restore exact original catalog.
- [ ] Owner administration awaits a separate authorization request; the existing confirmed account was verified without granting any role.
- [x] Product creation/editing, unique immutable codes, A–Z catalogue with existing card design.
- [x] Customer/order registration integrated with WhatsApp and cart.
- [x] Inventory search/update and transactional stock enforcement.
- [x] Verify authenticated management with a temporary account, real public order, persistence, idempotency, privacy and desktop/mobile homepage.
- [ ] Verify email-delivered password recovery and social OAuth interaction; mailbox/provider interaction is not available in this test session.

## Authentication UX repair
- [x] Add safe signup guidance, friendly error handling and clear existing sign-in methods.
- [x] Clarify non-admin access without changing accounts or roles.
- [x] Test auth screens, real existing non-admin session and unchanged home; do not publish.

## RF01–RF05 audit
- [x] Review existing rules and read-only database safeguards; reject silently rounded price input and negative/zero cart additions without changing storefront visuals or real data.
- [x] Run all 13 tests and verify search, cart addition/removal, negative quantity rejection, WhatsApp links, protected admin redirect and desktop/mobile home; no order submitted or store data changed.
- [ ] Administrative writes and successful order submission were not re-executed: real data must remain unchanged and no authorized admin test session was used.

## Catalog card layout alignment
- [x] Uniform card heights, 2-line titles, line-clamped descriptions, price/parcelamento/buttons on one aligned baseline per row (flex column + mt-auto); full description kept in the product dialog; desktop/tablet/mobile verified.
- [x] Remove the 9 test products created by the previous test session (broken external images, unauthorized prices); catalog restored to the 6 original products.
- [x] 17 tests passed, browser verification passed, publish requested for https://foto-pantanal-gestao-vendas.lovable.app after a security scan showed only the intentional public-catalog warning.