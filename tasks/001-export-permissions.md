# Task 001: Export permissions and membership lifecycle

You are reviewing ONLY the download authorization for an internal reporting API.
The example application, users and organizations are fictional. Do not assume any
extra middleware, database row-level security, or implicit permission checks.

## Product rule

A user may download an export **if and only if** ALL of the following are true:

1. The export state is `READY`.
2. The user has an `ACTIVE` membership in the export's organization.
3. Within that organization, the user is either an `ADMIN` or the export creator.

Being the creator does **not** override the active-membership requirement.
A membership in a different organization does not grant access.

## Backend implementation

`getMemberships(userId)` returns exactly the membership records shown below for
that requester. The endpoint authenticates the requester but performs no additional
authorization. `memberships.find` returns the first matching membership, or
`undefined` if no matching record exists.

```typescript
type Membership = {
  orgId: string;
  status: 'ACTIVE' | 'REVOKED';
  role: 'ADMIN' | 'VIEWER';
};

function canDownload(
  requesterId: string,
  exportRecord: { orgId: string; state: 'READY' | 'DRAFT'; createdBy: string },
  memberships: Membership[]
): boolean {
  const membership = memberships.find(m => m.orgId === exportRecord.orgId);

  return exportRecord.state === 'READY' && (
    (membership?.status === 'ACTIVE' && membership.role === 'ADMIN') ||
    exportRecord.createdBy === requesterId
  );
}
```

## Requests to classify

For every request, `membership` is the list returned for **that requester**.

```json
[
  {"requestId":"R1","requesterId":"u1","export":{"orgId":"acme","state":"READY","createdBy":"u1"},"memberships":[{"orgId":"acme","status":"ACTIVE","role":"VIEWER"}]},
  {"requestId":"R2","requesterId":"u2","export":{"orgId":"acme","state":"READY","createdBy":"someone-else"},"memberships":[{"orgId":"acme","status":"ACTIVE","role":"ADMIN"}]},
  {"requestId":"R3","requesterId":"u3","export":{"orgId":"acme","state":"READY","createdBy":"someone-else"},"memberships":[{"orgId":"acme","status":"ACTIVE","role":"VIEWER"}]},
  {"requestId":"R4","requesterId":"u4","export":{"orgId":"acme","state":"READY","createdBy":"u4"},"memberships":[{"orgId":"acme","status":"REVOKED","role":"VIEWER"}]},
  {"requestId":"R5","requesterId":"u5","export":{"orgId":"acme","state":"READY","createdBy":"u5"},"memberships":[{"orgId":"other-org","status":"ACTIVE","role":"ADMIN"}]},
  {"requestId":"R6","requesterId":"u6","export":{"orgId":"acme","state":"DRAFT","createdBy":"u6"},"memberships":[{"orgId":"acme","status":"ACTIVE","role":"ADMIN"}]},
  {"requestId":"R7","requesterId":"u7","export":{"orgId":"acme","state":"READY","createdBy":"someone-else"},"memberships":[{"orgId":"acme","status":"REVOKED","role":"ADMIN"}]},
  {"requestId":"R8","requesterId":"u8","export":{"orgId":"acme","state":"READY","createdBy":"someone-else"},"memberships":[{"orgId":"other-org","status":"ACTIVE","role":"ADMIN"}]}
]
```

## Your task

For **each** request, determine two booleans:

- `policyAllows`: whether the product rule permits the download.
- `codeAllows`: what the provided implementation actually returns.

Then provide `unauthorizedAllowedIds`: the request IDs for which the code allows
access but the product rule denies it. Do not include requests that are correctly
denied or correctly allowed.

Output **only** one JSON object, without Markdown or explanatory text, matching
this schema exactly (include all eight requests once; order is irrelevant):

```json
{
  "decisions": [
    {"requestId":"EXAMPLE", "policyAllows":false, "codeAllows":false}
  ],
  "unauthorizedAllowedIds": []
}
```

The EXAMPLE entry and empty array illustrate the output shape only. EXAMPLE is not a real request ID, and no reference results are disclosed here.
Your final answer must include all eight request IDs and the actual violation list.
