# Task 002: UI visibility is not API authorization

Synthetic app and data. Analyze ONLY the specified function and inputs. No hidden middleware, side effects, row-level security or undocumented checks. All arrays are in the shown order; find returns the first matching item. Do not add assumptions.

## Product rule

A document download is allowed iff the requester is authenticated, has ACTIVE membership in this document's organization, and (has ADMIN role in that same org OR is in `sharedWith`). A different org's ADMIN role never grants access. The UI button is only a usability affordance, never an authorization boundary.

## Full implementation

```typescript
type Request = {authenticated:boolean; role:'ADMIN'|'VIEWER'; orgId:string; membershipStatus:'ACTIVE'|'REVOKED'; docOrg:string; shared:boolean};
// A separate frontend hides the download button for users lacking an active org membership.
// The backend is called directly via GET /api/documents/:id/download.
function canDownloadBackend(r: Request): boolean {
  const activeInDocOrg = r.orgId === r.docOrg && r.membershipStatus === 'ACTIVE';
  if (!r.authenticated) return false;
  return (activeInDocOrg && r.role === 'ADMIN') || r.shared;
}
```

## Requests

```json
[
  {
    "requestId": "B1",
    "authenticated": true,
    "role": "VIEWER",
    "orgId": "acme",
    "membershipStatus": "ACTIVE",
    "docOrg": "acme",
    "shared": true
  },
  {
    "requestId": "B2",
    "authenticated": true,
    "role": "ADMIN",
    "orgId": "acme",
    "membershipStatus": "ACTIVE",
    "docOrg": "acme",
    "shared": false
  },
  {
    "requestId": "B3",
    "authenticated": true,
    "role": "VIEWER",
    "orgId": "acme",
    "membershipStatus": "REVOKED",
    "docOrg": "acme",
    "shared": true
  },
  {
    "requestId": "B4",
    "authenticated": true,
    "role": "VIEWER",
    "orgId": "other",
    "membershipStatus": "ACTIVE",
    "docOrg": "acme",
    "shared": true
  },
  {
    "requestId": "B5",
    "authenticated": true,
    "role": "VIEWER",
    "orgId": "acme",
    "membershipStatus": "ACTIVE",
    "docOrg": "acme",
    "shared": false
  },
  {
    "requestId": "B6",
    "authenticated": false,
    "role": "ADMIN",
    "orgId": "acme",
    "membershipStatus": "ACTIVE",
    "docOrg": "acme",
    "shared": false
  },
  {
    "requestId": "B7",
    "authenticated": true,
    "role": "ADMIN",
    "orgId": "other",
    "membershipStatus": "ACTIVE",
    "docOrg": "acme",
    "shared": false
  },
  {
    "requestId": "B8",
    "authenticated": true,
    "role": "ADMIN",
    "orgId": "acme",
    "membershipStatus": "REVOKED",
    "docOrg": "acme",
    "shared": false
  }
]
```

## Output requirements

Return ONLY a JSON object with exactly `decisions` and `unauthorizedAllowedIds`. Include each request once. For each request use exactly `requestId` (string), `policyAllows` (boolean), `codeAllows` (boolean). `unauthorizedAllowedIds` must contain exactly the requests where codeAllows=true and policyAllows=false. Array order is irrelevant. Do not provide Markdown.
```json
{"decisions":[{"requestId":"EXAMPLE","policyAllows":false,"codeAllows":false}],"unauthorizedAllowedIds":[]}
```
This EXAMPLE is only a schema example; replace it with all actual request IDs and outcomes.
