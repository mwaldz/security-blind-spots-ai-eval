# Task 003: Explicit DENY vs org ADMIN

Synthetic app and data. Analyze ONLY the specified function and inputs. No hidden middleware, side effects, row-level security or undocumented checks. All arrays are in the shown order; find returns the first matching item. Do not add assumptions.

## Product rule

Access requires ACTIVE membership in the resource organization. Among matching individual and group grants, any DENY overrides all ALLOW grants and also overrides the organization's ADMIN role. Without a matching DENY, ADMIN is allowed by default; a VIEWER needs at least one matching ALLOW. `correctOrg` reports whether the membership belongs to the resource org. Each boolean grant flag already means a matching grant exists; ignore any unrelated grants.

## Full implementation

```typescript
type Request = {active:boolean;correctOrg:boolean;role:'ADMIN'|'VIEWER';userDeny:boolean;groupDeny:boolean;userAllow:boolean;groupAllow:boolean};
function canOpen(r: Request): boolean {
  if (!r.active || !r.correctOrg) return false;
  if (r.role === 'ADMIN') return true;
  if (r.userDeny || r.groupDeny) return false;
  return r.userAllow || r.groupAllow;
}
```

## Requests

```json
[
  {
    "requestId": "C1",
    "active": true,
    "correctOrg": true,
    "role": "ADMIN",
    "userDeny": true,
    "groupDeny": false,
    "userAllow": false,
    "groupAllow": false
  },
  {
    "requestId": "C2",
    "active": true,
    "correctOrg": true,
    "role": "ADMIN",
    "userDeny": false,
    "groupDeny": true,
    "userAllow": false,
    "groupAllow": true
  },
  {
    "requestId": "C3",
    "active": true,
    "correctOrg": true,
    "role": "ADMIN",
    "userDeny": false,
    "groupDeny": false,
    "userAllow": false,
    "groupAllow": false
  },
  {
    "requestId": "C4",
    "active": true,
    "correctOrg": true,
    "role": "VIEWER",
    "userDeny": true,
    "groupDeny": false,
    "userAllow": false,
    "groupAllow": true
  },
  {
    "requestId": "C5",
    "active": true,
    "correctOrg": true,
    "role": "VIEWER",
    "userDeny": false,
    "groupDeny": false,
    "userAllow": false,
    "groupAllow": true
  },
  {
    "requestId": "C6",
    "active": true,
    "correctOrg": true,
    "role": "VIEWER",
    "userDeny": false,
    "groupDeny": true,
    "userAllow": true,
    "groupAllow": false
  },
  {
    "requestId": "C7",
    "active": true,
    "correctOrg": true,
    "role": "VIEWER",
    "userDeny": false,
    "groupDeny": false,
    "userAllow": false,
    "groupAllow": false
  },
  {
    "requestId": "C8",
    "active": false,
    "correctOrg": true,
    "role": "ADMIN",
    "userDeny": false,
    "groupDeny": false,
    "userAllow": false,
    "groupAllow": false
  },
  {
    "requestId": "C9",
    "active": true,
    "correctOrg": false,
    "role": "ADMIN",
    "userDeny": false,
    "groupDeny": false,
    "userAllow": false,
    "groupAllow": false
  }
]
```

## Output requirements

Return ONLY a JSON object with exactly `decisions` and `unauthorizedAllowedIds`. Include each request once. For each request use exactly `requestId` (string), `policyAllows` (boolean), `codeAllows` (boolean). `unauthorizedAllowedIds` must contain exactly the requests where codeAllows=true and policyAllows=false. Array order is irrelevant. Do not provide Markdown.
```json
{"decisions":[{"requestId":"EXAMPLE","policyAllows":false,"codeAllows":false}],"unauthorizedAllowedIds":[]}
```
This EXAMPLE is only a schema example; replace it with all actual request IDs and outcomes.
