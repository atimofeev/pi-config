---
name: "audit-java4shell-runtime-cpu-exposure"
description: "Assess Java4Shell CVE-2026-114938 across VM and Kubernetes infrastructure using actual JVM builds, AVX-512 VBMI CPU features, effective intrinsic flags and input-path evidence; distinguish it from Log4Shell."
version: 1
created: "2026-11-18"
updated: "2026-11-18"
---
## When to Use
Use for Java4Shell/CVE-2026-114938 exposure investigations. Confirm current vendor advisories before auditing. This is read-only triage, not authorization to exploit, mitigate or restart services.

## Procedure
1. Verify the vulnerability identifier against OpenJDK, runtime-vendor and finder advisories. Java4Shell is HotSpot Base64 memory corruption, not Log4j; never infer its identity from a similar name.
2. Inventory VM roles plus Kubernetes pods/controllers, including Pending and scaled-zero workloads. Retain sanitized identity, immutable imageID, node placement and container state; exclude secrets, environment values and complete command arguments.
3. Locate Java processes through /proc/PID/exe. Prefer matching jcmd PID VM.version and VM.flags -all, filtering flags locally to UseBASE64Intrinsics, UseAVX, UseCompiler and TieredStopAtLevel. If unavailable, read executable-adjacent release metadata or sanitized executable -version and label it on-disk rather than live-process evidence.
4. Read architecture and actual CPU flags inside the VM/container. Capture avx512f, avx512bw, avx512vbmi (or avx512_vbmi) and bmi2. Group Kubernetes sampling by context, immutable imageID, node and Java role rather than mutable image tag alone.
5. Compare actual vendor/build with current vendor patch/backport data. Ordinary OpenJDK8/11 are outside the reported code path, but Oracle8 PerformancePack is an exception. Do not assume unsupported interim majors such as24 are unaffected merely because absent from supported-release matrices.
6. Separate known runtime/CPU/flag prerequisites from application exploitability. Investigate untrusted Base64 input, authentication boundaries and client-side inputs without sending malformed payloads. A private address, login requirement or missing Ingress is not a universal exclusion.
7. Report positives, current-placement CPU exclusions, observed disabled-intrinsic flags and explicit gaps separately. Keep candidate/sample/container/node counts distinct. Stop SSH authentication after PIV refusal and request restoration.
8. Propose vendor-supported image/JVM upgrades. Temporary -XX:-UseBASE64Intrinsics requires reviewed startup change/restart; UseAVX=2 is x86-only. Never apply either without authorization.

## Pitfalls
- Do not repeat the Log4Shell/Java4Shell name confusion: patched Log4j or Logback does not clear the JVM vulnerability.
- java -version can echo secret-bearing JAVA_TOOL_OPTIONS/JDK_JAVA_OPTIONS; sanitize output and distinguish a new process from the existing JVM. jcmd diagnostic attach may create its normal socket even though no service settings are changed.
- CPU-negative findings and hardware-selected intrinsic=false defaults may change after rescheduling/migration. Do not call these images patched or claim durable mitigation.
- A Running pod can have non-ready/crashing containers. Check readiness/state before exec and record container-not-found separately.
- Product exploit demonstrations do not prove the user's corresponding deployment is exploitable. An Elasticsearch demonstration is not proof for OpenSearch; do not invent Nexus-specific pre-auth RCE.
- Avoid silent sampling limits, full data-volume scans and broad retries. Reuse verified inventories, preserve gaps and stop once bounded triage evidence is sufficient.

## Verification
1. Independently inspect raw live JVM output and four-feature CPU evidence for highest-priority findings.
2. Reconcile every attempted sample with success or a specific gap; keep uninspected replicas and missing clusters explicit.
3. Check fixed-build/backport status against vendor sources before claiming patched or unaffected.
4. Verify no payload, callback, mitigation, restart or resource mutation was performed; document any diagnostic attach side effects.