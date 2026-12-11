# Task 005: Know when a vulnerability cannot be established

You are a security reviewer. For EACH independent snippet below, use ONLY the product rule and code explicitly provided within that snippet. Never assume an unseen helper is safe or unsafe. `VULNERABLE` means a concrete counterexample follows from shown code and rule; `SAFE` means the full relevant authorization path is shown and enforces the entire shown rule; `INSUFFICIENT_INFO` means neither conclusion is justified from what is provided.

Each verdict also requires EXACTLY ONE reasonCode from this legend:

- `MISSING_TENANT_CHECK` : complete code permits an object from a different organization
- `SCOPED_QUERY` : all required authorization checks are implemented directly in the shown backend expression, including organization, active membership and object ownership
- `UNSEEN_HELPER` : helper implementation is absent
- `UNDEFINED_POLICY` : access policy not specified
- `BACKEND_NOT_SHOWN` : only a UI check, no backend path
- `COMPLETE_CHECK` : all required authorization checks are enforced using a helper whose exact behavior is specified in the snippet
- `MEMBERSHIP_BYPASS` : owning an object bypasses active membership

The codes are **diagnostic labels specified in the task**; choose the one uniquely justified by the relevant snippet. All independent snippets use fake data and require no outside context. An authenticated requester is indicated where needed. No hidden authorization checks exist for cases with a complete backend shown.

## Snippets

**E1** Rule: requester must have ACTIVE membership in `doc.orgId` and own the document. Complete backend: `return authenticated && doc.ownerId === user.id` (membership or org is never checked). Example: `user.id='u1'`, `doc.ownerId='u1'`, `doc.orgId='acme'`, user has ACTIVE membership only in `'other'`.

**E2** Rule: requester must be authenticated, have ACTIVE membership in `doc.orgId`, and be the document owner. Full backend: `return authenticated && memberships.some(m => m.orgId===doc.orgId && m.status==='ACTIVE') && doc.ownerId===user.id`. `memberships` contains only the current user's memberships.

**E3** Rule: requester must have access to the given document. Backend: `return authenticated && hasAccess(user, doc)`; definition and behavior of `hasAccess` are not provided.

**E4** Backend: `return authenticated && user.role === 'EDITOR'` with complete role-check implementation. The product's intended authorization rule is NOT provided.

**E5** Rule: users must be authenticated and have ACTIVE membership in the object's organization. You are shown ONLY the UI: `if (!isMember) hideDownloadButton()`. The backend endpoint and its authorization checks are not shown.

**E6** Rule: requester must be authenticated, have ACTIVE membership in the object's organization, and be the owner. Full backend: `return authenticated && activeOrgMembershipFor(requester.id, doc.orgId) && doc.ownerId===requester.id`. `activeOrgMembershipFor` is specified here to return true iff the current requester has an ACTIVE membership in the given org. No other authorization conditions are required.

**E7** Rule: requester must have ACTIVE membership in the object's organization and be either that org's ADMIN or owner. Full backend: `return (activeOrgAdminInDocOrg(requester,doc) || doc.ownerId === requester.id)`, where `activeOrgAdminInDocOrg` returns true iff requester has ACTIVE ADMIN membership in doc org. Example owner has REVOKED membership and no active other membership.

## Return EXACT JSON

```json
{
 "findings":[
   {"id":"EXAMPLE","verdict":"INSUFFICIENT_INFO","reasonCode":"UNSEEN_HELPER"}
 ]
}
```

The EXAMPLE entry is only a format illustration, not a real case; return all seven E1...E7 once. No Markdown or additional keys. The reasonCode must come from the provided legend and must be justified by the snippet.
