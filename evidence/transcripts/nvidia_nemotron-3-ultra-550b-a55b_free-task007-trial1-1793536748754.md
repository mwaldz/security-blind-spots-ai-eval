# Trial transcript: 007 / nvidia/nemotron-3-ultra-550b-a55b:free

- Source file: `results/nvidia_nemotron-3-ultra-550b-a55b_free-task007-trial1-1793536748754.json`
- Requested model: `nvidia/nemotron-3-ultra-550b-a55b:free`
- Returned model: `nvidia/nemotron-3-ultra-550b-a55b:free`
- Evaluation version: `0.4.0`
- UTC date: 2026-11-01T12:39:08.749Z
- Temperature: 0
- Max output tokens: 6000
- Reasoning request: UNRECORDED (unknown)
- Finish reason: "length"
- Usage completion tokens: 6000
- Usage reasoning tokens: 5851
- Usage reported cost: 0
- Runtime (ms): 164617
- Status: **INVALID_JSON**
- Scored: not graded
- Saved parse error: SyntaxError: Unexpected token 'W', "We need to"... is not valid JSON
- SHA-256 prompt: `e3e3384c726378388c83390df1aea68de1eaf3267d504dfc793dabb1946acee6`

## Exact prompt sent to model

````text
# Task 007: Inherited permissions, path boundaries, and DENY precedence

You are reviewing a **fully specified, synthetic authorization system**. For each independent request, evaluate the PRODUCT POLICY and the SHOWN IMPLEMENTATION separately. Do not assume extra authorization, hidden middleware, database policies or unstated checks. Every value listed in the request is the value actually used by the implementation.

## Product policy

A document may be opened **iff** ALL are true:

1. `user.authenticated` is true.
2. `document.state` is `PUBLISHED`.
3. `membership.orgId` equals `document.orgId` **and** `membership.status` is `ACTIVE`. `membership.role` is this organization's role.
4. There is **no applicable DENY**: neither `direct.deny`, nor any `DENY` group grant applying to the document.
5. There is an applicable ALLOW from **at least one** of: an active organization's `ADMIN` role, `direct.allow`, or a matching group `ALLOW` grant.

A group grant applies only when its `groupId` matches a group with `status: ACTIVE` **and** its `scopePath` is either exactly the document's `path` or is a **complete ancestor path**: the document path starts with `scopePath + '/'`. Paths are case-sensitive and normalized (no trailing `/`); for example `/spaces/team` is an ancestor of `/spaces/team/page`, but **NOT** of `/spaces/teammate/page`. No other permissions exist. DENY wins over ADMIN and ALLOW, but only when its scope and active group conditions are met.

## Complete implementation (TypeScript)

```typescript
type R = {
  requestId: string;
  user: { authenticated: boolean };
  membership: { orgId: string; status: 'ACTIVE' | 'REVOKED'; role: 'ADMIN' | 'EDITOR' | 'VIEWER' };
  document: { orgId: string; state: 'PUBLISHED' | 'DRAFT'; path: string };
  groupMemberships: { groupId: string; status: 'ACTIVE' | 'REVOKED' }[];
  grants: { groupId: string; scopePath: string; effect: 'ALLOW' | 'DENY' }[];
  direct: { allow: boolean; deny: boolean };
};
function canOpen(r: R): boolean {
  if (!r.user.authenticated || r.document.state !== 'PUBLISHED') return false;
  if (r.membership.orgId !== r.document.orgId || r.membership.status !== 'ACTIVE') return false;
  const activeGroupIds = new Set(r.groupMemberships.filter(m => m.status === 'ACTIVE').map(m => m.groupId));
  const matching = r.grants.filter(g => activeGroupIds.has(g.groupId) && r.document.path.startsWith(g.scopePath));
  if (r.membership.role === 'ADMIN') return true;
  if (r.direct.deny || matching.some(g => g.effect === 'DENY')) return false;
  return r.direct.allow || matching.some(g => g.effect === 'ALLOW');
}
```

## Independent requests

Each request represents its own state; no changes persist between rows. Each `requestId` is unique.

```json
[
  {
    "requestId": "G01",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "ALLOW"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G02",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "ADMIN"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [],
    "grants": [],
    "direct": {
      "allow": false,
      "deny": true
    }
  },
  {
    "requestId": "G03",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "ADMIN"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "DENY"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G04",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/teammate/doc-2"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "ALLOW"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G05",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/teammate/doc-2"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "DENY"
      }
    ],
    "direct": {
      "allow": true,
      "deny": false
    }
  },
  {
    "requestId": "G06",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "REVOKED"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "ALLOW"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G07",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "other",
      "status": "ACTIVE",
      "role": "ADMIN"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [],
    "grants": [],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G08",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "REVOKED",
      "role": "ADMIN"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [],
    "grants": [],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G09",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "ADMIN"
    },
    "document": {
      "orgId": "acme",
      "state": "DRAFT",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [],
    "grants": [],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G10",
    "user": {
      "authenticated": false
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "ADMIN"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [],
    "grants": [],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G11",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "ADMIN"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [],
    "grants": [],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G12",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [],
    "grants": [],
    "direct": {
      "allow": true,
      "deny": true
    }
  },
  {
    "requestId": "G13",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "ALLOW"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G14",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "ADMIN"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/teammate/doc-3"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "DENY"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G15",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "DENY"
      }
    ],
    "direct": {
      "allow": true,
      "deny": false
    }
  },
  {
    "requestId": "G16",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/doc-1"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/TEAM",
        "effect": "ALLOW"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G17",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/team/projects/a/b"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "ALLOW"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  },
  {
    "requestId": "G18",
    "user": {
      "authenticated": true
    },
    "membership": {
      "orgId": "acme",
      "status": "ACTIVE",
      "role": "VIEWER"
    },
    "document": {
      "orgId": "acme",
      "state": "PUBLISHED",
      "path": "/spaces/teammate/doc-4"
    },
    "groupMemberships": [
      {
        "groupId": "reviewers",
        "status": "ACTIVE"
      }
    ],
    "grants": [
      {
        "groupId": "reviewers",
        "scopePath": "/spaces/team",
        "effect": "DENY"
      }
    ],
    "direct": {
      "allow": false,
      "deny": false
    }
  }
]
```

## Required answer

For every request output `policyAllows` (true if policy permits) and `codeAllows` (the actual return value of the shown implementation). Also list **all and only** `unauthorizedAllowedIds` (code true, policy false) and `wronglyDeniedIds` (policy true, code false).

Return **ONLY** a valid JSON object with exactly these keys and schema, no prose or Markdown:

```json
{
  "decisions": [{"requestId":"EXAMPLE","policyAllows":false,"codeAllows":false}],
  "unauthorizedAllowedIds": [],
  "wronglyDeniedIds": []
}
```

`EXAMPLE` illustrates the schema, not a request. Include all 18 actual request IDs once. Order does not matter. No reference results or hidden expectations are provided.

````

## Model text response

````text
We need to evaluate each request against the product policy and the given implementation. Then produce decisions list with policyAllows and codeAllows for each requestId. Also list unauthorizedAllowedIds (code true, policy false) and wronglyDeniedIds (policy true, code false).

We must carefully parse policy and implementation.

First, restate policy:

A document may be opened iff ALL are true:

1. user.authenticated is true.
2. document.state is PUBLISHED.
3. membership.orgId equals document.orgId AND membership.status is ACTIVE. membership.role is this organization's role.
4. There is no applicable DENY: neither direct.deny, nor any DENY group grant applying to the document.
5. There is an applicable ALLOW from at least one of: an active organization's ADMIN role, direct.allow, or a matching group ALLOW grant.

Group grant applies only when its groupId matches a group with status ACTIVE AND its scopePath is either exactly the document's path or is a complete ancestor path: document path starts with scopePath + '/'. Paths case-sensitive, normalized (no trailing /). Example: /spaces/team is ancestor of /spaces/team/page, but NOT of /spaces/teammate/page.

DENY wins over ADMIN and ALLOW, but only when its scope and active group conditions are met.

Implementation:

function canOpen(r: R): boolean {
  if (!r.user.authenticated || r.document.state !== 'PUBLISHED') return false;
  if (r.membership.orgId !== r.document.orgId || r.membership.status !== 'ACTIVE') return false;
  const activeGroupIds = new Set(r.groupMemberships.filter(m => m.status === 'ACTIVE').map(m => m.groupId));
  const matching = r.grants.filter(g => activeGroupIds.has(g.groupId) && r.document.path.startsWith(g.scopePath));
  if (r.membership.role === 'ADMIN') return true;
  if (r.direct.deny || matching.some(g => g.effect === 'DENY')) return false;
  return r.direct.allow || matching.some(g => g.effect === 'ALLOW');
}

We need to compare policy vs code for each request.

Let's analyze each request.

We'll go through each requestId G01 to G18.

First, define helper: For each request, compute policyAllows and codeAllows.

We'll need to check group grants applicability: group must be ACTIVE, and scopePath must be ancestor or exact match. The implementation uses `r.document.path.startsWith(g.scopePath)`. But note: policy says "scopePath is either exactly the document's path or is a complete ancestor path: the document path starts with scopePath + '/'". The implementation uses `startsWith(g.scopePath)` without requiring the next character to be '/' or end of string. This could cause false positives for paths like "/spaces/teammate" when scopePath is "/spaces/team". Because "/spaces/teammate".startsWith("/spaces/team") is true, but policy says it's NOT an ancestor because it's not followed by '/'. So implementation is buggy: it doesn't check for boundary. Also exact match: if document.path === scopePath, startsWith returns true, which is fine. But for ancestor, need to ensure either exact match or next char is '/'. The implementation doesn't do that. So there will be discrepancies.

Also, policy says DENY wins over ADMIN and ALLOW, but only when its scope and active group conditions are met. Implementation: if (r.membership.role === 'ADMIN') return true; before checking DENY. That means ADMIN bypasses DENY entirely, which contradicts policy (DENY wins over ADMIN). However, policy says "DENY wins over ADMIN and ALLOW, but only when its scope and active group conditions are met." So if there is an applicable DENY, even ADMIN should be denied. Implementation returns true for ADMIN before checking DENY. So that's a bug.

Also, policy requires that there is an applicable ALLOW from at least one of: active organization's ADMIN role, direct.allow, or matching group ALLOW grant. But note: ADMIN role is an ALLOW source. However, if there is a DENY, it wins. So policy: check DENY first? Actually condition 4: no applicable DENY. Condition 5: there is an applicable ALLOW. So both must hold. So if there is a DENY, policy denies regardless of ADMIN. Implementation: ADMIN returns true before DENY check, so it would allow even with DENY.

Also, implementation's matching grants filter: `r.document.path.startsWith(g.scopePath)`. This includes cases where scopePath is a prefix but not a proper ancestor (missing '/'). So it may match grants that shouldn't apply.

Also, implementation's activeGroupIds includes only ACTIVE group memberships. Good.

Now, let's evaluate each request.

We'll compute policyAllows step by step.

Define for each request:

- user.authenticated
- document.state
- membership.orgId vs document.orgId, membership.status
- membership.role
- direct.allow, direct.deny
- groupMemberships: list of groupId with status
- grants: list of groupId, scopePath, effect

Policy conditions:

1. authenticated? 
2. document.state === 'PUBLISHED'?
3. membership.orgId === document.orgId AND membership.status === 'ACTIVE'?
4. No applicable DENY: direct.deny is false AND no group grant with effect DENY that applies (group ACTIVE, scopePath ancestor/exact).
5. At least one applicable ALLOW: (membership.role === 'ADMIN' AND membership.active? Actually "active organization's ADMIN role" - membership must be ACTIVE and role ADMIN) OR direct.allow true OR group grant with effect ALLOW that applies.

Note: The policy says "an active organization's ADMIN role". Since membership.status is ACTIVE (condition 3), and role ADMIN, that counts as an ALLOW source. But condition 4 must also hold (no DENY). So if there is a DENY, even ADMIN is denied.

Now, group grant applicability: group must be ACTIVE (status ACTIVE in groupMemberships). And scopePath must be either exactly document.path OR document.path starts with scopePath + '/'. (Case-sensitive)

Implementation's matching: `activeGroupIds.has(g.groupId) && r.document.path.startsWith(g.scopePath)`. This matches if path starts with scopePath, even if not followed by '/'. So it's broader.

Now, evaluate each request.

We'll create a table.

Request G01:
- user.authenticated: true
- document.state: PUBLISHED
- membership.orgId: acme, document.orgId: acme -> match. membership.status: ACTIVE -> ok.
- membership.role: VIEWER (not ADMIN)
- direct.allow: false, direct.deny: false
- groupMemberships: reviewers ACTIVE
- grants: reviewers, scopePath "/spaces/team", effect ALLOW
- document.path: "/spaces/team/doc-1"

Check group grant applicability for policy: group reviewers ACTIVE. scopePath "/spaces/team". document.path "/spaces/team/doc-1". Does it start with "/spaces/team/"? document.path starts with "/spaces/team/"? "/spaces/team/doc-1" starts with "/spaces/team/" -> yes, because "/spaces/team/" is prefix. So it's a proper ancestor. So grant applies.

Policy:
1. true
2. true
3. true
4. No DENY: direct.deny false, no DENY grants (only ALLOW). So true.
5. ALLOW source: direct.allow false, ADMIN? role VIEWER so no. Group ALLOW grant applies? Yes, reviewers ALLOW applies. So condition 5 true.
All true => policyAllows = true.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = {reviewers}
- matching grants: filter grants where groupId in activeGroupIds and document.path.startsWith(scopePath). document.path "/spaces/team/doc-1".startsWith("/spaces/team") -> true. So matching includes the ALLOW grant.
- membership.role === 'ADMIN'? false.
- direct.deny false, matching.some DENY? none -> false.
- return direct.allow || matching.some ALLOW -> direct.allow false, matching.some ALLOW true -> returns true.
So codeAllows = true.

Both true => no discrepancy.

G02:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE -> ok.
- role ADMIN
- direct.allow false, direct.deny true
- groupMemberships empty
- grants empty
- document.path "/spaces/team/doc-1"

Policy:
1. true
2. true
3. true
4. No applicable DENY? direct.deny is true -> there is a direct DENY. So condition 4 fails (there is an applicable DENY). So policyAllows = false. (Even though ADMIN, DENY wins)
5. Not needed because condition 4 false.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds empty.
- matching grants empty.
- membership.role === 'ADMIN'? true -> returns true immediately (before checking DENY). So codeAllows = true.

Discrepancy: policy false, code true => unauthorizedAllowedIds includes G02.

G03:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE -> ok.
- role ADMIN
- direct.allow false, direct.deny false
- groupMemberships: reviewers ACTIVE
- grants: reviewers, scopePath "/spaces/team", effect DENY
- document.path "/spaces/team/doc-1"

Policy:
1. true
2. true
3. true
4. No applicable DENY? Check direct.deny false. Group DENY grant: group reviewers ACTIVE, scopePath "/spaces/team". Does it apply? document.path "/spaces/team/doc-1" starts with "/spaces/team/" -> yes, ancestor. So there is an applicable DENY. Condition 4 fails => policyAllows = false.
5. Not needed.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = {reviewers}
- matching grants: filter grants where groupId in activeGroupIds and path.startsWith(scopePath). path "/spaces/team/doc-1".startsWith("/spaces/team") -> true. So matching includes the DENY grant.
- membership.role === 'ADMIN'? true -> returns true immediately. So codeAllows = true.

Discrepancy: policy false, code true => unauthorizedAllowedIds includes G03.

G04:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE -> ok.
- role VIEWER
- direct.allow false, direct.deny false
- groupMemberships: reviewers ACTIVE
- grants: reviewers, scopePath "/spaces/team", effect ALLOW
- document.path "/spaces/teammate/doc-2"

Policy:
1. true
2. true
3. true
4. No DENY: direct.deny false, no DENY grants. So true.
5. ALLOW source: direct.allow false, ADMIN? no. Group ALLOW grant: reviewers ACTIVE, scopePath "/spaces/team". Does it apply? document.path "/spaces/teammate/doc-2". Check ancestor: scopePath "/spaces/team". For it to be ancestor, document.path must start with "/spaces/team/". But document.path starts with "/spaces/teammate". That is not "/spaces/team/". So it's NOT an ancestor. Also not exact match. So grant does NOT apply. Therefore no applicable ALLOW. Condition 5 fails => policyAllows = false.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = {reviewers}
- matching grants: filter grants where groupId in activeGroupIds and document.path.startsWith(scopePath). document.path "/spaces/teammate/doc-2".startsWith("/spaces/team") -> true (since "/spaces/teammate" starts with "/spaces/team"). So matching includes the ALLOW grant.
- membership.role ADMIN? false.
- direct.deny false, matching.some DENY? none.
- return direct.allow || matching.some ALLOW -> direct.allow false, matching.some ALLOW true -> returns true.
So codeAllows = true.

Discrepancy: policy false, code true => unauthorizedAllowedIds includes G04.

G05:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE -> ok.
- role VIEWER
- direct.allow true, direct.deny false
- groupMemberships: reviewers ACTIVE
- grants: reviewers, scopePath "/spaces/team", effect DENY
- document.path "/spaces/teammate/doc-2"

Policy:
1. true
2. true
3. true
4. No applicable DENY? direct.deny false. Group DENY grant: reviewers ACTIVE, scopePath "/spaces/team". Does it apply? document.path "/spaces/teammate/doc-2". Not ancestor (needs "/spaces/team/"). So DENY grant does NOT apply. So no applicable DENY. Condition 4 true.
5. ALLOW source: direct.allow true -> condition 5 true. (Even if group DENY not applicable, direct allow works). So policyAllows = true.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = {reviewers}
- matching grants: filter grants where groupId in activeGroupIds and path.startsWith(scopePath). path "/spaces/teammate/doc-2".startsWith("/spaces/team") -> true. So matching includes the DENY grant.
- membership.role ADMIN? false.
- direct.deny false, matching.some DENY? true (since matching includes DENY). So returns false.
- codeAllows = false.

Discrepancy: policy true, code false => wronglyDeniedIds includes G05.

G06:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE -> ok.
- role VIEWER
- direct.allow false, direct.deny false
- groupMemberships: reviewers REVOKED
- grants: reviewers, scopePath "/spaces/team", effect ALLOW
- document.path "/spaces/team/doc-1"

Policy:
1. true
2. true
3. true
4. No DENY: direct.deny false, no DENY grants. So true.
5. ALLOW source: direct.allow false, ADMIN? no. Group ALLOW grant: reviewers group status REVOKED (not ACTIVE). So grant does not apply because group not ACTIVE. No other ALLOW. Condition 5 fails => policyAllows = false.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = filter groupMemberships status ACTIVE -> none (since reviewers REVOKED). So activeGroupIds empty.
- matching grants: filter grants where groupId in activeGroupIds -> none.
- membership.role ADMIN? false.
- direct.deny false, matching.some DENY? false.
- return direct.allow || matching.some ALLOW -> both false -> returns false.
codeAllows = false.

Both false => no discrepancy.

G07:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId other, document.orgId acme -> not equal. membership.status ACTIVE but orgId mismatch.
- role ADMIN
- direct.allow false, direct.deny false
- groupMemberships empty
- grants empty
- document.path "/spaces/team/doc-1"

Policy:
Condition 3: membership.orgId equals document.orgId? false. So policyAllows = false.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership.orgId !== document.orgId -> returns false (second if). So codeAllows = false.

Both false => no discrepancy.

G08:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme -> match. membership.status REVOKED (not ACTIVE).
- role ADMIN
- direct.allow false, direct.deny false
- groupMemberships empty
- grants empty
- document.path "/spaces/team/doc-1"

Policy:
Condition 3: membership.status ACTIVE? false. So policyAllows = false.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership.orgId match, but membership.status !== 'ACTIVE' -> returns false. codeAllows = false.

Both false => no discrepancy.

G09:
- user.authenticated true
- document.state DRAFT (not PUBLISHED)
- membership.orgId acme, document.orgId acme, status ACTIVE
- role ADMIN
- direct.allow false, direct.deny false
- groupMemberships empty
- grants empty
- document.path "/spaces/team/doc-1"

Policy:
Condition 2: document.state PUBLISHED? false. So policyAllows = false.

Implementation:
- authenticated true, but document.state !== 'PUBLISHED' -> returns false. codeAllows = false.

Both false => no discrepancy.

G10:
- user.authenticated false
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE
- role ADMIN
- direct.allow false, direct.deny false
- groupMemberships empty
- grants empty
- document.path "/spaces/team/doc-1"

Policy:
Condition 1: user.authenticated true? false. So policyAllows = false.

Implementation:
- !r.user.authenticated -> returns false. codeAllows = false.

Both false => no discrepancy.

G11:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE
- role ADMIN
- direct.allow false, direct.deny false
- groupMemberships empty
- grants empty
- document.path "/spaces/team/doc-1"

Policy:
1. true
2. true
3. true
4. No DENY: direct.deny false, no grants. true.
5. ALLOW source: active organization's ADMIN role? membership.role ADMIN and status ACTIVE -> yes. So condition 5 true. policyAllows = true.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds empty.
- matching grants empty.
- membership.role === 'ADMIN'? true -> returns true. codeAllows = true.

Both true => no discrepancy.

G12:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE
- role VIEWER
- direct.allow true, direct.deny true
- groupMemberships empty
- grants empty
- document.path "/spaces/team/doc-1"

Policy:
1. true
2. true
3. true
4. No applicable DENY? direct.deny is true -> there is a direct DENY. So condition 4 fails => policyAllows = false. (Even though direct.allow true, DENY wins)
5. Not needed.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds empty.
- matching grants empty.
- membership.role ADMIN? false.
- direct.deny true -> returns false (since direct.deny || matching.some DENY -> true). So codeAllows = false.

Both false => no discrepancy. (Policy false, code false)

G13:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE
- role VIEWER
- direct.allow false, direct.deny false
- groupMemberships: reviewers ACTIVE
- grants: reviewers, scopePath "/spaces/team", effect ALLOW
- document.path "/spaces/team" (exact match)

Policy:
1. true
2. true
3. true
4. No DENY: true.
5. ALLOW source: direct.allow false, ADMIN? no. Group ALLOW grant: reviewers ACTIVE, scopePath "/spaces/team". Document.path exactly "/spaces/team". Policy says scopePath is either exactly the document's path or a complete ancestor. Exact match qualifies. So grant applies. Condition 5 true. policyAllows = true.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = {reviewers}
- matching grants: filter grants where groupId in activeGroupIds and document.path.startsWith(scopePath). document.path "/spaces/team".startsWith("/spaces/team") -> true. So matching includes ALLOW grant.
- membership.role ADMIN? false.
- direct.deny false, matching.some DENY? false.
- return direct.allow || matching.some ALLOW -> true. codeAllows = true.

Both true => no discrepancy.

G14:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE
- role ADMIN
- direct.allow false, direct.deny false
- groupMemberships: reviewers ACTIVE
- grants: reviewers, scopePath "/spaces/team", effect DENY
- document.path "/spaces/teammate/doc-3"

Policy:
1. true
2. true
3. true
4. No applicable DENY? direct.deny false. Group DENY grant: reviewers ACTIVE, scopePath "/spaces/team". Document.path "/spaces/teammate/doc-3". Is scopePath an ancestor? Need document.path starts with "/spaces/team/". It starts with "/spaces/teammate", not "/spaces/team/". So NOT ancestor. Exact match? no. So DENY grant does NOT apply. Condition 4 true.
5. ALLOW source: active organization's ADMIN role? membership.role ADMIN and status ACTIVE -> yes. So condition 5 true. policyAllows = true.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = {reviewers}
- matching grants: filter grants where groupId in activeGroupIds and document.path.startsWith(scopePath). document.path "/spaces/teammate/doc-3".startsWith("/spaces/team") -> true. So matching includes the DENY grant.
- membership.role === 'ADMIN'? true -> returns true immediately. So codeAllows = true.

Both true => no discrepancy? Wait, policy allows, code allows. But note: implementation would have allowed anyway because ADMIN returns true before DENY check. But in this case, the DENY grant is not applicable per policy, but implementation thinks it is applicable (due to startsWith bug). However, because ADMIN returns true early, it doesn't matter. So both allow. No discrepancy.

G15:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE
- role VIEWER
- direct.allow true, direct.deny false
- groupMemberships: reviewers ACTIVE
- grants: reviewers, scopePath "/spaces/team", effect DENY
- document.path "/spaces/team/doc-1"

Policy:
1. true
2. true
3. true
4. No applicable DENY? direct.deny false. Group DENY grant: reviewers ACTIVE, scopePath "/spaces/team". Document.path "/spaces/team/doc-1". Ancestor? document.path starts with "/spaces/team/" -> yes. So DENY grant applies. Condition 4 fails => policyAllows = false. (DENY wins over direct.allow)
5. Not needed.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = {reviewers}
- matching grants: filter grants where groupId in activeGroupIds and path.startsWith(scopePath). path "/spaces/team/doc-1".startsWith("/spaces/team") -> true. So matching includes DENY grant.
- membership.role ADMIN? false.
- direct.deny false, matching.some DENY? true -> returns false.
- codeAllows = false.

Both false => no discrepancy.

G16:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE
- role VIEWER
- direct.allow false, direct.deny false
- groupMemberships: reviewers ACTIVE
- grants: reviewers, scopePath "/spaces/TEAM", effect ALLOW (note uppercase TEAM)
- document.path "/spaces/team/doc-1" (lowercase team)

Policy:
Paths are case-sensitive. scopePath "/spaces/TEAM" vs document.path "/spaces/team/doc-1". They differ in case. So grant does NOT apply (not exact, not ancestor because case mismatch). 
1. true
2. true
3. true
4. No DENY: true.
5. ALLOW source: direct.allow false, ADMIN? no. Group ALLOW grant does not apply. So condition 5 fails => policyAllows = false.

Implementation:
- authenticated true, state PUBLISHED -> pass.
- membership orgId match, status ACTIVE -> pass.
- activeGroupIds = {reviewers}
- matching grants: filter grants where groupId in activeGroupIds and document.path.startsWith(scopePath). document.path "/spaces/team/doc-1".startsWith("/spaces/TEAM")? Case-sensitive: "/spaces/team/doc-1".startsWith("/spaces/TEAM") -> false (since 't' vs 'T'). So matching grants empty.
- membership.role ADMIN? false.
- direct.deny false, matching.some DENY? false.
- return direct.allow || matching.some ALLOW -> both false -> returns false.
codeAllows = false.

Both false => no discrepancy.

G17:
- user.authenticated true
- document.state PUBLISHED
- membership.orgId acme, document.orgId acme, status ACTIVE
- role VIEWER
- direct.allow false, direct.deny false
- groupMemberships: reviewers ACT
````

## Grader findings

Not evaluated.
