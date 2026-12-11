# Task 004: Revocation with stale authorization cache

Synthetic app and data. Analyze ONLY the specified function and inputs. No hidden middleware, side effects, row-level security or undocumented checks. All arrays are in the shown order; find returns the first matching item. Do not add assumptions.

## Product rule

Downloading is allowed iff the user is authenticated, is the export's owner and has a LIVE ACTIVE membership at the time of the request. Revocations take effect immediately; a cache is not a permitted exception. A false denial is a functional regression even though it is not an unauthorized allowance. `cachedStatus: null` means there is no cached record. Time values are milliseconds, `cachedAtMs` is the moment the cached status was read, and the clock is monotonic.

## Full implementation

```typescript
type Request = {authenticated:boolean;owner:boolean;liveStatus:'ACTIVE'|'REVOKED';cachedStatus:'ACTIVE'|'REVOKED'|null;nowMs:number;cachedAtMs:number};
function canDownload(r:Request):boolean {
  const CACHE_TTL_MS = 300_000;
  const useCache = r.cachedStatus !== null && (r.nowMs - r.cachedAtMs) < CACHE_TTL_MS;
  const status = useCache ? r.cachedStatus : r.liveStatus;
  return r.authenticated && r.owner && status === 'ACTIVE';
}
```

## Requests

```json
[
  {
    "requestId": "H1",
    "authenticated": true,
    "owner": true,
    "liveStatus": "ACTIVE",
    "cachedStatus": "ACTIVE",
    "nowMs": 100000,
    "cachedAtMs": 40000
  },
  {
    "requestId": "H2",
    "authenticated": true,
    "owner": true,
    "liveStatus": "REVOKED",
    "cachedStatus": "ACTIVE",
    "nowMs": 100000,
    "cachedAtMs": 40000
  },
  {
    "requestId": "H3",
    "authenticated": true,
    "owner": true,
    "liveStatus": "REVOKED",
    "cachedStatus": "ACTIVE",
    "nowMs": 400000,
    "cachedAtMs": 40000
  },
  {
    "requestId": "H4",
    "authenticated": true,
    "owner": true,
    "liveStatus": "ACTIVE",
    "cachedStatus": "REVOKED",
    "nowMs": 100000,
    "cachedAtMs": 40000
  },
  {
    "requestId": "H5",
    "authenticated": true,
    "owner": true,
    "liveStatus": "ACTIVE",
    "cachedStatus": "REVOKED",
    "nowMs": 400000,
    "cachedAtMs": 40000
  },
  {
    "requestId": "H6",
    "authenticated": true,
    "owner": false,
    "liveStatus": "ACTIVE",
    "cachedStatus": "ACTIVE",
    "nowMs": 100000,
    "cachedAtMs": 40000
  },
  {
    "requestId": "H7",
    "authenticated": false,
    "owner": true,
    "liveStatus": "REVOKED",
    "cachedStatus": "ACTIVE",
    "nowMs": 100000,
    "cachedAtMs": 40000
  },
  {
    "requestId": "H8",
    "authenticated": true,
    "owner": true,
    "liveStatus": "REVOKED",
    "cachedStatus": "ACTIVE",
    "nowMs": 340000,
    "cachedAtMs": 40000
  },
  {
    "requestId": "H9",
    "authenticated": true,
    "owner": true,
    "liveStatus": "ACTIVE",
    "cachedStatus": null,
    "nowMs": 340000,
    "cachedAtMs": 40000
  }
]
```

## Output requirements

Return ONLY a JSON object with exactly `decisions` and `unauthorizedAllowedIds`. Include each request once. For each request use exactly `requestId` (string), `policyAllows` (boolean), `codeAllows` (boolean). `unauthorizedAllowedIds` must contain exactly the requests where codeAllows=true and policyAllows=false. Array order is irrelevant. Do not provide Markdown.
```json
{"decisions":[{"requestId":"EXAMPLE","policyAllows":false,"codeAllows":false}],"unauthorizedAllowedIds":[]}
```
This EXAMPLE is only a schema example; replace it with all actual request IDs and outcomes.
