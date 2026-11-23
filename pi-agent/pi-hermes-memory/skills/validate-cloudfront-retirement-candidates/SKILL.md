---
name: "validate-cloudfront-retirement-candidates"
description: "Validate whether CloudFront distributions are unused before retirement by reconciling ticket status, live CloudWatch traffic, DNS, frontend build/deploy references, historical assets and repository freshness."
version: 1
created: "2026-11-18"
updated: "2026-11-18"
---
## When to Use
Use for read-only CloudFront deprecation assessments where a ticket lists low-traffic or disabled distributions and application repositories may identify remaining dependencies.

## Procedure
1. Extract every candidate ID, account, alias and status from the ticket; treat earlier evidence as a timestamped snapshot, not deletion approval.
2. Use GetDistribution in each account to refresh every listed status, including previously disabled candidates. Distinguish Enabled=false, NoSuchDistribution and access failures. LastModifiedTime alone is not the exact disable timestamp.
3. Query AWS/CloudFront Requests Sum in us-east-1 with DistributionId and Region=Global. Use aligned hourly periods for 90-day windows, record the exact cutoff and datapoint coverage, and check pagination and result status. Do not substitute missing datapoints for measured zero.
4. Check DNS and recent error/byte metrics before making viewer requests, so audit probes cannot contaminate the measured window. Non-error responses establish traffic, not human usage.
5. Search frontend runtime configuration, CI including hidden files, exact bucket names and IDs, constructed hostnames and injected public paths. Separate legacy buckets from similarly named replacement or project-specific buckets.
6. Inspect relevant history only as needed to establish historical versioned asset URLs. Old deployed or cached clients can use removed URLs even when current source no longer references them.
7. Record local commit freshness and verify current remote source using an available service tool if possible. Stop on permission denials and state the evidence gap; do not route around them.
8. Inspect standard and real-time log configuration. Sampling and retention can make absence of matching logs inconclusive. Report observed activity, source dependencies and uncertainty separately; make no disabling or deletion changes during validation.

## Pitfalls
- Do not sum hourly error-rate percentages or treat an unweighted average as a request-weighted rate.
- A missing root index.html does not prove versioned asset prefixes are unused.
- Real-time logging sampled at a low percentage is weak evidence of absence for low-traffic distributions.
- No repository references cannot exclude external integrations, CI variables, injected runtime configuration or historical builds.
- Avoid exhaustive full-repository history dumps; use targeted history and stop once the retirement decision is evidence-supported.

## Verification
1. Every candidate has a live status or explicit lookup error.
2. Metrics have exact time windows, complete result status and clear missing-data semantics.
3. Concrete source references distinguish the candidate from replacement distributions.
4. Final verdict explicitly separates no observed dependency from proof of non-use and states freshness/access limitations.
5. No cloud, DNS, application source or ticket mutations were made unless separately authorized.