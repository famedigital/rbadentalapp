# Security — Hospital Management (TOP PRIORITY)

**Goal:** No PHI/PII leaked, cross-tenant scraped, or taken via common web attacks.

## Hard rules

1. RLS enabled + forced on every PHI table  
2. Never trust client-reported `role` — memberships in DB + RLS  
3. Never ship `service_role` / DB password to the browser  
4. Publishable key only in `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY`  
5. Private Storage buckets; signed short-TTL URLs for avatars/photos  
6. No PHI in URL query strings  
7. Auth required for `/app/*` and `/platform/*`  
8. Security headers: CSP, HSTS, X-Frame-Options, Referrer-Policy  
9. Validate all writes (Zod)  
10. Controlled-drug dispense online-authoritative + audited  
11. Scrub CID/names/clinical text from client error reporting  
12. Rotate any keys that appeared in chat notes before production  

## Threat mitigations

| Threat | Mitigation |
|--------|------------|
| Cross-org read | RLS + membership predicates + CI isolation tests |
| Privilege escalation | RLS + RPCs; no `user_metadata` for authZ |
| XSS / token theft | CSP; React escaping; no long-term PHI in localStorage |
| IDOR | RLS on UUID rows; org-scoped CID search |
| Storage scrape | Private buckets + Storage policies |
| SQL injection | Parameterized Supabase client / RPC only |

## Pen-test checklist (pre-prod)

- [ ] Org A user cannot SELECT Org B patients  
- [ ] Nurse cannot mutate doctor-only specialty fields without policy  
- [ ] Unauthenticated cannot list Storage  
- [ ] `service_role` absent from client bundle  
- [ ] XSS payload in note fields does not execute  
- [ ] Transfer accept requires membership at destination facility  
- [ ] Break-glass access writes `audit_events`  

## Conflict rule

If speed and security conflict, **security wins**.
