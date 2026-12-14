# Pilot readiness checklist

A pilot is not authorised by code alone. This checklist separates what is built from what must be true before residents use it.

## Product

- [x] Report with photo/voice/text and OTP
- [x] One person, one support
- [x] 50-support townhall threshold
- [x] Townhall RSVP and async views
- [x] Verified office response
- [x] Agreed solution
- [x] Resident updates inbox
- [x] Office notification outbox
- [x] Flagging and moderation
- [x] Right of reply
- [x] Appeal path
- [x] Election-period freeze
- [x] Comment-level moderation and comment flagging
- [x] Adoption application and steward review
- [ ] Offline draft/retry on poor networks
- [ ] WhatsApp intake bot

## Access and security

- [x] Tenant-scoped data model
- [x] Resident OTP sessions
- [x] Office roles: ADMIN, MODERATOR, RESPONDER
- [x] Server-side role checks in office actions
- [x] Steward review outside the adopting office
- [x] Audit log for key actions
- [ ] Production SMS/WhatsApp OTP provider
- [ ] Production rate limiting on OTP and flags
- [ ] Independent security review
- [ ] Incident response and on-call owner

## Data and privacy

- [ ] PDPA review and published privacy notice
- [ ] Data retention period approved
- [ ] Export/deletion request process tested
- [ ] Backup and restore tested
- [ ] Photo/voice storage and EXIF stripping
- [ ] No real resident data in the showcase database
- [ ] Cross-tenant isolation test documented

## Delivery and operations

- [ ] WhatsApp Business account and templates approved
- [ ] SMS fallback number and sender ID
- [ ] Notification worker/cron and retry policy
- [ ] Office staff rota for the response SLA
- [ ] Townhall venue bookings and accessibility
- [ ] Community champion training
- [x] Assisted submission from the service centre
- [x] Kiosk mode at the service centre
- [ ] Printed QR pack in BM/中文/English

## Governance

- [ ] Steward entity or named independent steward appointed
- [ ] Appeals and moderation policy published
- [ ] Adoption terms and funding disclosure published
- [ ] Election-period freeze policy accepted by the office
- [ ] No party branding or campaign use
- [ ] Right of reply process exercised
- [ ] Service standards and response deadline published

## Research and content

- [ ] Native BM review completed
- [ ] Native Chinese review completed
- [ ] Copy review kit returned and locked
- [ ] 12-resident usability test completed
- [ ] Critical issues fixed and re-tested
- [ ] Accessibility audit with screen reader and 200% text
- [ ] Office staff usability test completed

## Pilot decision

Pilot only if:

- no critical accessibility or security defect is open;
- the office can meet the response deadline;
- the steward/appeals route is real, not a placeholder;
- residents can use the three core tasks without help;
- the demo data has been removed or clearly separated;
- the pilot scope, dates, support number, and stop conditions are published.

## Stop conditions

Pause the pilot if:

- hidden issues are being used to suppress criticism;
- office staff can act without an audit trail;
- OTP or support integrity is compromised;
- residents cannot reach a human;
- the election-period rule is violated;
- the response SLA is missed repeatedly without disclosure.
