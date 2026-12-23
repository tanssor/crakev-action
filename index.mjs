#!/usr/bin/env node
import fs from "node:fs";

const filePath = process.env.INPUT_FILE || process.argv[2];
const failOnKev = String(process.env.INPUT_FAIL_ON_KEV || "true").toLowerCase() === "true";
const endpoint = process.env.INPUT_ENDPOINT || "https://crakev.tanssor.com/api/audit";

if (!filePath || !fs.existsSync(filePath)) {
  console.error(`CRAKEV Action: SBOM/lockfile not found: ${filePath || "<missing>"}`);
  process.exit(1);
}

const sbom = JSON.parse(fs.readFileSync(filePath, "utf8"));
const res = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ sbom })
});

const data = await res.json();
if (!res.ok) {
  console.error("CRAKEV API error:", data.error || res.statusText);
  process.exit(1);
}

const s = data.summary;
const badge = `![CRA SBOM](https://crakev.tanssor.com/badge.svg?grade=${s.grade}&kev=${s.kev_matches_count})`;
console.log(`CRAKEV Grade: ${s.grade} (${s.score}/100) | Format: ${s.format} | Components: ${s.component_count} | KEV Matches: ${s.kev_matches_count}`);
console.log(`README Badge: ${badge}`);

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `### CRAKEV EU CRA Audit Report\n${badge}\n\n- **Grade:** ${s.grade} (${s.score}/100)\n- **Components:** ${s.component_count}\n- **CISA KEV Matches:** ${s.kev_matches_count}\n`
  );
}

if (failOnKev && s.kev_matches_count > 0) {
  console.error(`FAIL: ${s.kev_matches_count} CISA KEV match(es) detected! Generate a 24h ENISA SRP draft at https://crakev.tanssor.com/eu-cra-article-14-deadline-calculator`);
  process.exit(1);
}
