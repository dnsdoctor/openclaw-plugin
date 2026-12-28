/**
 * How each tool reaches the DNS Doctor REST API.
 *
 * This table is a verbatim port of `@dnsdoctor/mcp`'s (`claude-plugin/mcp-client/src/index.ts`)
 * and must stay identical to it: both clients speak to the same public API, and a
 * path that drifts on one surface would 404 for that surface's users only —
 * `backend/tests/mcp_server/` pins both tables against the real FastAPI app.
 *
 * `json` posts the caller's arguments as the request body **unchanged** — the
 * tool argument names are the REST field names on every one of these endpoints,
 * so there is nothing to translate and therefore nothing to get wrong. `query`
 * is the same property one transport over: a GET whose search params are the
 * tool's own arguments, values relayed verbatim and absent ones simply omitted
 * (a default invented here would disagree with the server's). The two remaining
 * exceptions carry their own kind: `get_report` puts the domain in the path, and
 * `parse_dmarc_report` takes the report as base64 and must upload it as a file
 * part.
 *
 * The keys are NOT hand-synced with the tool list: a vitest check asserts this
 * table's name set equals `tools.json`'s, so a new backend tool fails here.
 */
export type Route =
  | { kind: "json"; path: string }
  | { kind: "query"; path: string }
  | { kind: "report" }
  | { kind: "upload"; path: string; field: string };

export const ROUTES: Record<string, Route> = {
  scan_domain: { kind: "json", path: "/api/v1/scan" },
  get_report: { kind: "report" },
  build_dmarc_upgrade: { kind: "json", path: "/api/v1/dmarc-upgrade" },
  start_monitoring_signup: { kind: "json", path: "/api/v1/signup-url" },
  count_spf_lookups: { kind: "json", path: "/api/tools/spf-count" },
  validate_dmarc_record: { kind: "json", path: "/api/tools/dmarc-validate" },
  generate_dmarc_record: { kind: "json", path: "/api/tools/dmarc-generate" },
  check_dkim_selector: { kind: "json", path: "/api/tools/dkim-check" },
  parse_dmarc_report: {
    kind: "upload",
    path: "/api/tools/dmarc-report-parse",
    field: "file",
  },
  check_record: { kind: "json", path: "/api/tools/check-record" },
  check_propagation: {
    kind: "json",
    path: "/api/tools/propagation-check",
  },
  check_reverse_dns: { kind: "json", path: "/api/tools/reverse-dns-check" },
  audit_spf_includes: { kind: "json", path: "/api/tools/spf-audit" },
  build_parked_domain_records: {
    kind: "json",
    path: "/api/tools/parked-domain-records",
  },
  lookup_registration: { kind: "json", path: "/api/tools/whois" },
  check_lookalikes: { kind: "json", path: "/api/tools/lookalikes" },
  check_bimi: { kind: "json", path: "/api/tools/bimi" },
  get_alerts: { kind: "query", path: "/api/v1/alerts" },
  get_readiness: { kind: "query", path: "/api/v1/readiness" },
  get_lookalikes: { kind: "query", path: "/api/v1/lookalikes" },
  // Linked onboarding. The domain rides the BODY (or the query) on all
  // three, never the path: this client translates nothing, and a
  // `/domains/{domain}/…` shape would need a fourth route kind to say what
  // `?domain=` already says with none.
  add_monitored_domain: { kind: "json", path: "/api/v1/domains" },
  check_domain_verification: { kind: "json", path: "/api/v1/domains/verify" },
  get_domain_records: { kind: "query", path: "/api/v1/domains/records" },
  // Email test: start takes no arguments (an empty body); the read is a GET.
  start_email_test: { kind: "json", path: "/api/tools/email-test" },
  get_email_test: { kind: "query", path: "/api/tools/email-test" },
  // The linked account's email-test history (token, monitoring:read).
  list_email_tests: { kind: "query", path: "/api/v1/email-tests" },
  list_my_domains: { kind: "query", path: "/api/v1/domains/mine" },
  // Start one record watch; its single email goes to the token's account.
  watch_record_change: { kind: "json", path: "/api/v1/change-watch" },
  check_domain_names: { kind: "json", path: "/api/tools/check-names" },
  join_agent_mailbox_waitlist: { kind: "json", path: "/api/agent-mailbox/waitlist" },
  // Who sends as one domain, sorted (token, monitoring:read). The two that change something
  // do so only for an app the owner connected and allowed; an API token is told why not.
  review_senders: { kind: "query", path: "/api/v1/senders" },
  mark_senders: { kind: "json", path: "/api/v1/senders/mark" },
  close_alerts: { kind: "json", path: "/api/v1/alerts/close" },
};

/** The report path for a domain — the one route whose argument rides the URL. */
export function reportPath(domain: string): string {
  return `/api/v1/report/${encodeURIComponent(domain)}`;
}

/** Default upload name when the caller supplies none — the API only reads bytes. */
export const DEFAULT_REPORT_FILENAME = "report.xml";
