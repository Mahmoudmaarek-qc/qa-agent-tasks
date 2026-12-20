import csv, html, collections, datetime
import openpyxl

e = lambda s: html.escape("" if s is None else str(s))
wb = openpyxl.load_workbook("voidCapability-64080-summary-final.xlsx")
runs = [r for r in wb["All runs"].iter_rows(values_only=True)]
rh, rr = runs[0], runs[1:]
summ = [r for r in wb["Summary"].iter_rows(values_only=True)]
tcs = list(csv.DictReader(open("VoidUnified_TestCases_EgyptAir_STG1_Executed.csv", encoding="utf-8-sig")))
cnt = collections.Counter(t["Status"] for t in tcs)

def vcls(v):
    v = str(v or "")
    if v.startswith("FullVoid"): return "full"
    if v.startswith("VoidNotAllowed"): return "vna"
    if v.startswith("None"): return "none"
    if v.startswith("Failed") or v.startswith("No result") or v.startswith("Search failed") or v.startswith("Not supported"): return "fail"
    return ""
def cell(v, kind=None):
    c = vcls(v) if kind == "v" else ""
    return f'<td class="{c}">{e(v)}</td>'

def table(head, rows, kinds=(), cls=""):
    out = f'<div class="tw"><table class="{cls}"><thead><tr>' + "".join(f"<th>{e(h)}</th>" for h in head) + "</tr></thead><tbody>"
    for r in rows:
        out += "<tr>" + "".join(cell(v, "v" if i in kinds else None) for i, v in enumerate(r)) + "</tr>"
    return out + "</tbody></table></div>"

# --- run table: 14 columns -> keep the most useful ones
cols = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
runs_html = table([rh[i] for i in cols], [[r[i] for i in cols] for r in rr], kinds=(7, 8, 9, 10, 12), cls="runs")
sum_html = table(list(summ[0]), summ[1:], kinds=(1, 2, 3, 4))

mism = [r for r in rr if r[11] and str(r[11]).startswith("NO")]
mism_html = table(["Supplier", "Selector", "Env", "Date", "PNR", "Book", "Retrieve"], [[r[0], r[1], r[2], r[5], r[6], r[9], r[10]] for r in mism], kinds=(5, 6))

tc_rows = [[t["ID"], t["Category"], t["Title"], t["Priority"], t["Status"], t["Actual Result (EgyptAir / STG 1 / EGY)"], t["Evidence"]] for t in tcs]
tc_html = '<div class="tw"><table class="tcs"><thead><tr>' + "".join(f"<th>{h}</th>" for h in ["ID", "Category", "Title", "Priority", "Status", "Actual result (EgyptAir / STG 1 / EGY)", "Evidence"]) + "</tr></thead><tbody>"
for r in tc_rows:
    st = r[4].lower().replace(" ", "")
    tc_html += "<tr>" + "".join(f'<td class="st-{st}">{e(v)}</td>' if i == 4 else f"<td>{e(v)}</td>" for i, v in enumerate(r)) + "</tr>"
tc_html += "</tbody></table></div>"
fails = [t for t in tcs if t["Status"] == "Fail"]
fail_html = "".join(f'<li><b>{e(t["ID"])}</b> {e(t["Title"])}<br><span class="m">{e(t["Actual Result (EgyptAir / STG 1 / EGY)"])}</span></li>' for t in fails)

now = datetime.date(2026, 12, 6).isoformat()
doc = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bug Report 64080 voidCapability</title>
<style>
:root{{--bg:#fff;--fg:#1b1f24;--mut:#59636e;--bd:#d0d7de;--card:#f6f8fa;--full:#d4edda;--none:#fff3cd;--vna:#fde0c5;--fail:#f8d7da;--acc:#0b5cad}}
@media (prefers-color-scheme:dark){{:root{{--bg:#0d1117;--fg:#e6edf3;--mut:#9198a1;--bd:#30363d;--card:#161b22;--full:#1d3b27;--none:#4a3f12;--vna:#4f3216;--fail:#4c1d22;--acc:#58a6ff}}}}
body{{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,Segoe UI,Arial,sans-serif}}
main{{max-width:1200px;margin:0 auto;padding:16px}}
h1{{font-size:1.5rem;margin:.2em 0}} h2{{font-size:1.2rem;margin:1.8em 0 .5em;border-bottom:1px solid var(--bd);padding-bottom:.25em}} h3{{font-size:1rem;margin:1.2em 0 .4em}}
.meta{{display:grid;grid-template-columns:max-content 1fr;gap:4px 16px;background:var(--card);border:1px solid var(--bd);border-radius:8px;padding:12px}} .meta b{{color:var(--mut);font-weight:600}}
.tw{{overflow-x:auto;border:1px solid var(--bd);border-radius:8px}} table{{border-collapse:collapse;width:100%;font-size:13px}} th,td{{padding:6px 8px;border-bottom:1px solid var(--bd);text-align:left;vertical-align:top}} th{{background:var(--card);position:sticky;top:0;white-space:nowrap}}
.full{{background:var(--full)}} .none{{background:var(--none)}} .vna{{background:var(--vna)}} .fail{{background:var(--fail)}}
.st-pass{{background:var(--full)}} .st-fail{{background:var(--fail)}} .st-partial{{background:var(--none)}} .st-blocked,.st-notrun{{background:var(--vna)}} .st-notapplicable{{color:var(--mut)}}
code,pre{{font-family:ui-monospace,Consolas,monospace;font-size:12.5px}} pre{{background:var(--card);border:1px solid var(--bd);border-radius:8px;padding:10px;overflow-x:auto}}
.m{{color:var(--mut);font-size:13px}} .pill{{display:inline-block;border:1px solid var(--bd);border-radius:99px;padding:2px 10px;margin:2px 4px 2px 0;background:var(--card);font-size:13px}}
.sev{{color:#b42318;font-weight:600}} .warn{{background:var(--none);border:1px solid var(--bd);border-radius:8px;padding:10px 12px}}
@media (max-width:640px){{.meta{{grid-template-columns:1fr}}}}
</style></head><body><main>
<h1>Bug report: voidCapability behaviour across suppliers (work item 64080)</h1>
<p class="m">Generated {now}. Source: runs of 2026-11-29, 2026-12-01 and 2026-12-03 on STG 1 and STG 2. The API key and the DevOps token appear nowhere in this file.</p>
<div class="meta">
<b>Work item</b><span>64080 "Unify Void Capability Mapping Across All Suppliers" (User Story)</span>
<b>Environments</b><span>STG 1 <code>ndc-integration-stg-ne</code>, STG 2 <code>ndc-integration-stg-ne-2</code> (no production)</span>
<b>Suppliers</b><span>EgyptAir, AirCairo, GulfAir, TKConnect, Amadeus, AmadeusNDC, TravelportNDC, AirIndia, FlyNas, SpiceJet, Flyadeal</span>
<b>Runs recorded</b><span>{len(rr)} booking runs</span>
<b>Suggested severity</b><span class="sev">Medium-High</span> <span class="m"></span>
<b>Correct value</b><span>Not confirmed by the product owner or the source code (see section 6).</span>
</div>

<h2>1. Summary</h2>
<ul>
<li><b>Book vs Retrieve mismatch (V2):</b> on 2026-12-01, EgyptAir, AirCairo and GulfAir returned <code>FullVoidOnlyAllowed</code> on Book but <code>None</code> on Retrieve for the same booking, on STG 1 and STG 2. TKConnect on STG 2 showed the reverse (Book <code>None</code>, Retrieve <code>FullVoidOnlyAllowed</code>).</li>
<li><b>Changed by 2026-12-03:</b> fresh V2 bookings for the same suppliers on STG 1 returned the same value in Book and Retrieve. The cause was not determined (a deployment is possible but unconfirmed).</li>
<li><b>V1 still mismatches:</b> on 2026-12-03, EgyptAir V1 Book returns <code>FullVoidOnlyAllowed</code> while V1 <code>RetrieveBooking</code> returns <code>None</code>.</li>
<li><b>The flag changes with the age of the booking:</b> bookings from 2026-12-01 read <code>VoidNotAllowed</code> on 2026-12-03, and a next-day-departure booking flipped about 13 minutes after ticketing.</li>
<li><b>The flag and Void disagree</b> in at least one case: aged booking X7PGUZ read <code>VoidNotAllowed</code> yet Void returned 200.</li>
<li><b>PnrReprice</b> returns <code>voidCapability: null</code> (V1 and V2).</li>
<li><b>Security findings from the EgyptAir run:</b> V2 Retrieve returns booking data with no API key, an invalid key, or no Client-Id; a booking made under selector EGY can be retrieved and voided with selector KSA; error bodies contain <code>OriginalSupplierRequest</code> and <code>OriginalSupplierResponse</code>.</li>
<li><b>Hold returns <code>None</code>:</b> accepted as valid (not a bug).</li></ul>

<h2>2. Steps to reproduce (main mismatch)</h2>
<ol>
<li><code>POST api/V2/FlightSearch/Search</code>: supplier EgyptAir, selector EGY, CAI-JED, 1 ADT.</li>
<li><code>POST api/V2/FlightSearch/FareConfirm</code> on the first offer, then <code>POST api/v2/Passenger/AddPassengerDetails</code> (1 ADT).</li>
<li><code>POST api/V2/FlightBooking/Book</code> with the AddPassenger <code>offerId</code> and <code>responseId</code>. Note the top-level <code>voidCapability</code>.</li>
<li><code>POST api/V2/FlightBooking/Retrieve</code> with pnr, gdsPNR, bookingToken and SurName "Tester". Note <code>voidCapability</code>.</li>
<li>For V1: <code>api/FlightSearch/Search</code>, <code>FareConfirm</code> (uses <code>searchResponseId</code>), <code>api/FlightBooking/Book</code>, <code>api/FlightBooking/RetrieveBooking</code>.</li></ol>
<p><b>Expected:</b> the same value from Book and Retrieve for the same booking (story 64080). <b>Actual:</b> see the mismatch table below.</p>

<h2>3. Summary by supplier (STG 1, latest run)</h2>
{sum_html}
<p class="m">Colours: green FullVoidOnlyAllowed, yellow None, orange VoidNotAllowed, red failure or not supported.</p>

<h2>4. Mismatches recorded</h2>
{mism_html}

<h2>5. Every run ({len(rr)} rows)</h2>
<p class="m">Hold and BookAfterHold columns are filled on the dedicated Hold to BookAfterHold rows at the bottom. "Retrieve re-read later" is a second read on 2026-12-03 of the 2026-12-01 bookings.</p>
{runs_html}
<h3>Run groups, in order</h3>
<ul>
<li><span class="pill">2026-11-29</span> TravelportNDC hold: Retrieve returned None; Book and BookAfterHold failed with a travel-document error.</li>
<li><span class="pill">2026-12-01</span> First pass on STG 1 and STG 2: Book and Retrieve for each supplier; mismatches found on EgyptAir, AirCairo, GulfAir (STG 2) and TKConnect (STG 2).</li>
<li><span class="pill">2026-12-03</span> STG 1 re-runs for every supplier, several carriers per supplier (AmadeusNDC SM, LO, QR; TravelportNDC BA, EK, QR), another route for EgyptAir, GulfAir and FlyNas, and a Hold to BookAfterHold run for every supplier.</li>
</ul>
<h3>Runs that did not produce a ticket</h3>
<ul><li>AmadeusNDC: several routes failed with HTTP 409 ("Unable to change the order" or "waitlist closed").</li>
<li>TravelportNDC AF offers: five attempts failed (date of birth not forwarded); these left unpaid holds on staging.</li>
<li>Flyadeal: every route searched returned 0 offers, so no result.</li>
<li>AirIndia and FlyNas: Hold not supported (HTTP 409), so Book and Retrieve only.</li></ul>

<h2>6. Which value is correct? (NOT CONFIRMED)</h2>
<div class="warn">
<p>No supplier rule or source code was available, and the Void endpoint was exercised only on test bookings created by these runs (plus one older booking). Neither value is proven.</p>
<ul>
<li><b>FullVoidOnlyAllowed on a fresh ticketed booking is more likely correct.</b> The ticket was issued minutes earlier on the same day, and AmadeusNDC returned it on both Book and Retrieve. A Void on a fresh EgyptAir booking succeeded.</li>
<li><b>Hold = None is correct:</b> a hold has no ticket to void.</li>
<li><b>The age-dependent change to VoidNotAllowed</b> may be a deliberate void-window rule, but it is not documented, it appeared as early as 13 minutes after ticketing for a next-day flight, and one booking read VoidNotAllowed while Void still succeeded.</li>
<li><b>To settle it:</b> ask the developer which code path sets the flag per endpoint, confirm the EgyptAir void rule in the supplier configuration, and agree the cut-off rule.</li></ul></div>

<h2>7. Impact</h2>
<p>A client that gates the Void button on the flag could hide Void for a booking that can be voided (Retrieve says None) or offer it for one that cannot. The unauthenticated V2 Retrieve exposes passenger, contact and ticket data, and the error bodies expose supplier request and response payloads. This undermines the aim of 64080: one consistent, trustworthy representation.</p>

<h2>8. Evidence and files</h2>
<ul>
<li><code>generated/voidCapability-64080-summary-final.xlsx</code> and <code>voidCapability-64080-summary-with-hold-bah.xlsx</code></li>
<li><code>generated/hold-bookafterhold-evidence-64080.md</code></li>
<li><code>generated/bug-64080-voidCapability-book-vs-retrieve-EgyptAir.md</code> (earlier report, now out of date on stability)</li>
<li><code>generated/void-capability-64080-*.md</code> (full Book and Retrieve JSON per supplier run)</li>
<li><code>generated/VoidUnified_TestCases_EgyptAir_STG1_Executed.xlsx</code> and <code>generated/void-tc-evidence/</code></li>
<li>Azure DevOps test cases 79798 and 79800 to 79830, linked to 64080.</li></ul>

<h2>9. Staging cleanup status</h2>
<ul>
<li>Bookings from the 2026-12-01 and 2026-12-03 supplier runs (for example X7PGUZ was voided during the test run, others) remain on staging unless noted in the evidence files.</li>
<li>Unpaid TravelportNDC AF holds from the AF loop (JJ87MB, MS, MZ, N6, N9) and earlier holds were not cancelled.</li>
<li>Bookings created by the EgyptAir test-suite run were voided or cancelled, except one outside its void window (XJW52J).</li></ul>

<h2>10. Limitations</h2>
<ul><li>Selector EGY was assumed for most suppliers; GulfAir used KSA.</li>
<li>Most rows are a single booking and a single Retrieve, so stability was checked only for EgyptAir.</li>
<li>Supplier behaviour on 2026-12-01 and 2026-12-03 differs and the reason is unknown.</li>
<li>The run list is rebuilt from request and response logs; some logs from repeated runs were overwritten and noted in the workbook.</li></ul>
</main></body></html>"""
open("bug-report-64080-voidCapability.html", "w", encoding="utf-8").write(doc)
print(len(doc), "bytes;", len(rr), "runs;", dict(cnt))
