# CRAKEV GitHub Action (`tanssor/crakev-action`)

Audit CycloneDX JSON, SPDX JSON, or npm `package-lock.json` files in CI for BSI TR-03183-2 minimum SBOM fields and exact `purl` + version-range OSV.dev × CISA KEV matches.

Powered by [CRAKEV](https://crakev.tanssor.com) (`https://crakev.tanssor.com`).

## Usage

```yaml
name: CRAKEV SBOM & CISA KEV Gate
on: [pull_request]

jobs:
  cra-sbom-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: tanssor/crakev-action@v1
        with:
          file: "./sbom.cdx.json"
          fail_on_kev: "true"
```

## Inputs

| Input | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `file` | Yes | — | Path to CycloneDX JSON, SPDX JSON, or `package-lock.json` |
| `fail_on_kev` | No | `true` | Fail CI if any exact OSV × CISA KEV match is detected |
| `endpoint` | No | `https://crakev.tanssor.com/api/audit` | CRAKEV API endpoint |

## Data Leaving Your CI Runner

This Action sends an HTTP `POST` request to `https://crakev.tanssor.com/api/audit` containing:
- The JSON contents of the SBOM/lockfile specified by `file` (`sbom`)

No repository source code, git credentials, environment variables, or GitHub tokens are transmitted.

## Limitations

- Checks core BSI TR-03183-2 / NTIA minimum SBOM fields; this is not legal compliance certification or full BSI TR-03183-2 schema validation.
- Only components with a canonical `purl` are matched against OSV.dev × CISA KEV (fuzzy name matching is intentionally disabled to prevent false positives). Batch queries are capped at 500 components and 35 uncached OSV alias lookups per request.
- CISA KEV covers US CISA-cataloged actively exploited CVEs (cached up to 6h); it does not guarantee coverage of every vulnerability reportable under EU CRA Article 14.
- If OSV.dev is unreachable, matching returns 0 KEV matches rather than falling back to fuzzy matching — treat a pass during an OSV outage as unverified.
- ENISA drafts are generated text and deadline calculations only; nothing is submitted to ENISA SRP for you.

## Links

- Web Auditor & Documentation: https://crakev.tanssor.com
- EU CRA Article 14 24h Deadline Calculator: https://crakev.tanssor.com/eu-cra-article-14-deadline-calculator
- BSI TR-03183-2 SBOM Field Checker: https://crakev.tanssor.com/bsi-tr-03183-2-sbom-checker
- CISA KEV SBOM Scanner: https://crakev.tanssor.com/cisa-kev-sbom-scanner
