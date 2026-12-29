# ProStockFund production launch checklist

- [ ] Set `SUPABASE_SERVICE_ROLE_KEY` in Vercel Production, Preview and Development environments as appropriate. Keep it server-only.
- [ ] Set the Supabase project URL and publishable key in Vercel.
- [ ] Attach the production domain and verify DNS/HTTPS.
- [ ] Set Supabase Auth site URL and redirect allow-list to the production domain before enabling customer authentication.
- [ ] Verify contact and partner submissions using controlled test records; remove test records afterwards.
- [ ] Configure spam/rate-limit protection at the edge or with a shared rate-limit store before public campaigns.
- [ ] Add an approved, licensed market-data provider and validate its redistribution rights, symbols, latency and exchange entitlements. Until then, the market UI must remain clearly labelled illustrative.
- [ ] Confirm all regulatory, product, partner and legal disclosures with qualified counsel/compliance personnel.
- [ ] Add privacy policy, terms of use, risk disclosure and grievance/contact information required for the actual operating model.
- [ ] Run CI build, lint, dependency audit, accessibility review and mobile/browser QA.
- [ ] Configure transactional email/CRM notifications for new enquiries; currently submissions are stored in Supabase only.
- [ ] Confirm backup/restore expectations and production monitoring.
