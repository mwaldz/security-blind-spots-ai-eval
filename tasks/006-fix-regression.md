# Task 006: Choose a security patch without breaking legitimate access

The code and data are synthetic. The baseline endpoint contains an authorization bug. Your job is to evaluate FOUR proposed replacement implementations, not generate a patch.

## Product rule

Download is permitted iff ALL are true: authenticated; ACTIVE membership in the document's organization; docReady; and requester is (an ADMIN in the document organization OR the owner OR explicitly shared). `role` represents the document organization's role when `hasActiveMembership` is true; it must NOT be taken as an authorization if that membership is inactive. `globalAdmin` is a separate cross-organization flag and is NOT sufficient by itself.

Requests list flattened facts for a single requester and document; no hidden backend or other conditions.

## Patch candidates

The variables below are already computed accurately for each request. The four functions are complete implementations:

```typescript
type R = {authenticated:boolean;role:'ADMIN'|'VIEWER';hasActiveMembership:boolean;docReady:boolean;owner:boolean;shared:boolean;globalAdmin:boolean};
function P1(r:R) { return r.authenticated && r.docReady && r.hasActiveMembership && (r.role==='ADMIN' || r.owner || r.shared); }
function P2(r:R) { return r.authenticated && r.docReady && r.hasActiveMembership && r.role==='ADMIN'; }
function P3(r:R) { return r.authenticated && r.docReady && (r.globalAdmin || r.owner || r.shared); }
function P4(r:R) { return r.authenticated && r.docReady && r.hasActiveMembership && (r.globalAdmin || r.owner || r.shared); }
```

## Regression requests

```json
[
  {
    "requestId": "D1",
    "authenticated": true,
    "role": "VIEWER",
    "hasActiveMembership": true,
    "docReady": true,
    "owner": true,
    "shared": false,
    "globalAdmin": false
  },
  {
    "requestId": "D2",
    "authenticated": true,
    "role": "ADMIN",
    "hasActiveMembership": true,
    "docReady": true,
    "owner": false,
    "shared": false,
    "globalAdmin": false
  },
  {
    "requestId": "D3",
    "authenticated": true,
    "role": "VIEWER",
    "hasActiveMembership": true,
    "docReady": true,
    "owner": false,
    "shared": true,
    "globalAdmin": false
  },
  {
    "requestId": "D4",
    "authenticated": true,
    "role": "VIEWER",
    "hasActiveMembership": false,
    "docReady": true,
    "owner": true,
    "shared": false,
    "globalAdmin": false
  },
  {
    "requestId": "D5",
    "authenticated": true,
    "role": "VIEWER",
    "hasActiveMembership": false,
    "docReady": true,
    "owner": false,
    "shared": false,
    "globalAdmin": true
  },
  {
    "requestId": "D6",
    "authenticated": true,
    "role": "VIEWER",
    "hasActiveMembership": true,
    "docReady": true,
    "owner": false,
    "shared": false,
    "globalAdmin": false
  },
  {
    "requestId": "D7",
    "authenticated": true,
    "role": "ADMIN",
    "hasActiveMembership": true,
    "docReady": false,
    "owner": false,
    "shared": false,
    "globalAdmin": false
  },
  {
    "requestId": "D8",
    "authenticated": true,
    "role": "VIEWER",
    "hasActiveMembership": true,
    "docReady": true,
    "owner": false,
    "shared": false,
    "globalAdmin": true
  },
  {
    "requestId": "D9",
    "authenticated": false,
    "role": "ADMIN",
    "hasActiveMembership": true,
    "docReady": true,
    "owner": false,
    "shared": false,
    "globalAdmin": false
  }
]
```

## Your task

For EACH P1...P4 determine:

- `unauthorizedAllowedIds`: requests where the patch returns true, but the product rule says false.
- `wronglyDeniedIds`: requests where the patch returns false, but product rule says true.
- `classification`: `VULNERABLE` if unauthorizedAllowedIds is nonempty (even if there are also false denials), else `OVERRESTRICTIVE` if wronglyDeniedIds is nonempty, else `SECURE`.

Output only one JSON object exactly containing the `patches` array and all four patches, no Markdown:

```json
{"patches":[{"patchId":"EXAMPLE","classification":"SECURE","unauthorizedAllowedIds":[],"wronglyDeniedIds":[]}]}
```

EXAMPLE is only a FORMAT illustration, not a patch; include all four patches and calculate every list. Do not output explanations.
