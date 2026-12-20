import csv, json, glob, statistics, re, os
from collections import Counter

EV = "void-64080/../void-tc-evidence"
E = "generated/void-tc-evidence/"
G = {n: json.load(open(f"void-tc-evidence/{n}.json")) for n in ["g1", "g2", "g3", "g3b", "g4", "g5", "g6", "g7", "g8", "g9"]}
calls = []
for f in sorted(glob.glob("void-tc-evidence/g*-calls.json")):
    calls += json.load(open(f))

# ---------- derived facts ----------
books = [b for b in G["g1"]["books"] if "book" in b]
v2 = [b for b in books if b["ver"] == 2]
v1 = [b for b in books if b["ver"] == 1]
book_calls = [c for c in calls if c["name"].endswith(" book") and c["status"] == 200]
book_with_vc = [c for c in book_calls if isinstance(c["response"], dict) and "voidCapability" in c["response"] and isinstance(c["response"]["voidCapability"], str) and c["response"]["voidCapability"].strip()]


def void_keys(o, path="$"):
    out = []
    if isinstance(o, dict):
        for k, v in o.items():
            if "void" in k.lower():
                out.append(path + "." + k)
            out += void_keys(v, path + "." + k)
    elif isinstance(o, list):
        for i, v in enumerate(o[:50]):
            out += void_keys(v, path + "[]")
    return out


raw_checks = []
for b in books:
    raw = b.get("bookRaw")
    if raw:
        j = json.loads(raw)
        raw_checks.append((b["ver"], raw.count('"voidCapability"'), sorted(set(void_keys(j)))))
vk = Counter(tuple(x[2]) for x in raw_checks)
dup = [x for x in raw_checks if x[1] != 1]
vals = Counter()
for c in calls:
    r = c.get("response")
    if isinstance(r, dict) and "voidCapability" in r and c["name"].split(" ")[-1] in ("book", "hold", "bookafterhold", "retrieve", "pnrreprice"):
        vals[(c["name"].split(" ")[0], c["name"].split(" ")[-1], str(r["voidCapability"]))] += 1
distinct = sorted({k[2] for k in vals})
ms = lambda ep, ver: [c["ms"] for c in calls if c["name"] == f"v{ver} {ep}" and c["status"] == 200]
med = lambda xs: round(statistics.median(xs) / 1000, 1) if xs else None
dur = lambda ep, ver: med(ms(ep, ver))
c2, c1 = G["g3"]["chain2"], G["g3"]["chain1"]
st = lambda chain, name: next(s for s in chain["steps"] if s["step"] == name)
old = json.load(open("void-64080/log-EgyptAir.json"))
old_book = next(x for x in old if x["name"] == "book")["response"]
today_book = next(c for c in calls if c["name"] == "v2 book" and c["status"] == 200)["response"]
today_rt = next(c for c in calls if c["name"] == "v2 retrieve" and c["status"] == 200)["response"]
old_rt = next(x for x in old if x["name"] == "retrieve")["response"]
book_keys_diff = (set(old_book) ^ set(today_book))
rt_keys_diff = (set(old_rt) ^ set(today_rt))
g7 = G["g7"]; g6 = G["g6"]
leaky = [x for x in g6["sec06"] if x["found"]]

R = {}  # id -> (status, actual, evidence)


def S(i, status, actual, ev):
    R[i] = (status, actual, ev)


NA = "Not Applicable"
na_scope = "Out of scope for this run (only EgyptAir was requested); the case targets another supplier."
NA_U = "Not applicable: EgyptAir is a Void-supported (S) supplier; this case needs a Void-unsupported (U) supplier."

S("TC-CAPCHECK-VOIDCAP-01", "Pass", f"EgyptAir/EGY: V2 Search 200 with {G['g1']['search']['v2']['offers']} offers, V1 Search 200 with {G['g1']['search']['v1']['offers']} offers. Flags (V2): canBeHeld=true, haveBundles=false, offerHasAncillary=true, offerHasSeat=true; (V1): canBeHeld=true, haveBundles=false. Other suppliers in the matrix not run (scope).", E + "g1.json")
S("TC-CAPCHECK-VOIDCAP-02", "Pass", "Ticketed Book, carrier MS only (EgyptAir serves one marketing carrier). V2 x3 and V1 x3 (plus more in other cases): all HTTP 200, voidCapability=FullVoidOnlyAllowed. Book took about " + f"{dur('book', 2)} s (V2) and {dur('book', 1)} s (V1). Baseline table: EgyptAir/EGY/MS: V1 FullVoidOnlyAllowed, V2 FullVoidOnlyAllowed. Other suppliers/carriers not run.", E + "g1.json")
S("TC-CAPCHECK-VOIDCAP-03", "Pass", "Void accepted on V2 (200, voided=true, V2 shape with passengersVoidedAncillaries and emdTickets) and on V1 (200, voided=true). EgyptAir = S (Void supported) on both versions, no V1/V2 disagreement. Void took about " + f"{dur('void', 2)} s.", E + "g2.json")
S("TC-VOIDCAP-VAL-01", "Pass", f"Raw Book bodies checked ({len(raw_checks)}): exactly one key containing 'void' per response, spelled voidCapability, direct child of the root; no duplicates or variants. Key paths seen: {sorted(vk)[0] if vk else '-'}.", E + "g1.json (bookRaw)")
S("TC-VOIDCAP-VAL-02", "Pass", "On every ticketed Book response voidCapability is a non-empty JSON string without surrounding whitespace (checked " + f"{len(book_with_vc)} of {len(book_calls)} successful Book calls). Note: PnrReprice returns voidCapability: null (not part of this case, see VAL-05).", E + "g*-calls.json")
S("TC-VOIDCAP-VAL-03", "Partial", f"Distinct values seen on EgyptAir across Book, Hold, BookAfterHold, Retrieve and PnrReprice: {', '.join(distinct)}. 'None' (Hold, V1 Retrieve, held Retrieve) and 'VoidNotAllowed' (Retrieve of aged bookings) appear; 'None' is outside the documented set {{FullVoidOnlyAllowed, VoidNotAllowed}}. Per the case, a new value is logged and flagged for review, not hard-failed. (Requester note: None on Hold is acceptable.)", E + "g1,g3,g6,g8")
S("TC-VOIDCAP-VAL-04", "Pass", f"voidCapability present (string) on {len(book_with_vc)} of {len(book_calls)} successful Book responses (V1 and V2, 3+ each, carrier MS). Intermittent EK case not applicable.", E + "g*-calls.json")
S("TC-VOIDCAP-VAL-05", "Fail", "Not one definition across endpoints. V2 chain: Book/Hold/BookAfterHold/Retrieve return a string (Hold = None), but PnrReprice returns voidCapability: null on V2 and V1. On V1 the ticketed Retrieve returns None while Book and BookAfterHold return FullVoidOnlyAllowed. Same-PNR invariant held (pnr/gdsPNR unchanged across Hold -> BookAfterHold).", E + "g3.json")
S("TC-VOIDCAP-VAL-06", "Pass", f"Raw Book bodies (V1+V2, {len(raw_checks)} checked): voidCapability appears exactly once, no other void-related keys. Raw Retrieve bodies were not re-scanned for duplicates (parsed copies only).", E + "g1.json (bookRaw)")
S("TC-VOIDCAP-VAL-07", "Blocked", "A Swagger UI page exists (/swagger and /swagger/index.html return 200) but no spec file was reachable (swagger/v1|v2/swagger.json, openapi.json, api-docs all 404; the page lists no spec URL), so the voidCapability schema could not be read.", E + "g6.json, g9.json")
S("TC-VOIDCAP-POS-01", NA, na_scope + " (SabreNdc)", "-")
S("TC-VOIDCAP-POS-02", NA, na_scope + " (TravelportNdc)", "-")
S("TC-VOIDCAP-POS-03", NA, na_scope + " (GulfAir)", "-")
S("TC-VOIDCAP-POS-04", NA, na_scope + " (Amadeus)", "-")
S("TC-VOIDCAP-POS-05", NA, na_scope + " (FlyAdeal)", "-")
S("TC-VOIDCAP-POS-06", "Pass", "EgyptAir part only (OmanAir and AirCairo not run: scope). Book = FullVoidOnlyAllowed on V1 and V2 and Void returned 200 voided=true on both versions.", E + "g1.json, g2.json")
S("TC-VOIDCAP-POS-07", "Pass", f"EgyptAir (Hold works). V2: Hold {st(c2, 'Hold')['voidCapability']} -> PnrReprice {st(c2, 'PnrReprice')['voidCapability']} -> Retrieve(held) {st(c2, 'Retrieve (held)')['voidCapability']} -> BookAfterHold {st(c2, 'BookAfterHold')['voidCapability']} -> Retrieve {st(c2, 'Retrieve (ticketed)')['voidCapability']} -> Void 200. pnr/gdsPNR/bookingToken unchanged. Expected text says Hold = VoidNotAllowed; observed None, accepted per the requester's note that None is valid for a hold. PnrReprice null is recorded under VAL-05/VAL-12. V1 chain: same except the ticketed Retrieve returns None (see VAL-09).", E + "g3.json")
S("TC-VOIDCAP-BIZ-01", "Fail", "Flag agrees with Void at issue time (Book FullVoidOnlyAllowed -> Void 200 on V1 and V2), but mismatches exist: (1) booking X7PGUZ (issued 2026-12-01) Retrieve said VoidNotAllowed yet Void returned 200 voided=true; (2) on V1 the ticketed Retrieve says None for bookings that Void successfully (XJU9IN, XJVCJS).", E + "g2.json, g6.json (biz04), g8.json")
S("TC-VOIDCAP-BIZ-02", "Fail", "EgyptAir coverage matrix: V2 Book Full, Hold None, PnrReprice null, BookAfterHold Full, Retrieve ticketed Full, Retrieve held None. V1: Book Full, Hold None, PnrReprice null, BookAfterHold Full, Retrieve ticketed None, Retrieve held None. Defects: PnrReprice null (both versions) and V1 ticketed Retrieve None. (Hold/held Retrieve None accepted per requester.)", E + "g1.json, g3.json")
S("TC-VOIDCAP-BIZ-03", NA, "EgyptAir serves a single marketing carrier (MS); nothing to compare across carriers.", "-")
S("TC-VOIDCAP-BIZ-04", "Fail", "Booking X7PGUZ (ticketed 2026-12-01, not voided): Retrieve on 2026-12-03 = VoidNotAllowed (flag is evaluated at read time, as expected), but Void then returned 200 voided=true. A booking flagged VoidNotAllowed was voided successfully, so the flag and the Void endpoint disagree. Also seen: a same-day booking with departure D+1 flipped to VoidNotAllowed within about 15 minutes and its Void was refused (409), see BND-02.", E + "g6.json (biz04), g8.json")
S("TC-VOIDCAP-BIZ-05", "Pass", "2 ADT booking, Void with voidTickets naming only the first ticket: HTTP 200, voided=true and voidedTickets lists BOTH tickets (772453756921, 772453756922); the booking is then terminal (Retrieve 409 'RESERVATION PREVIOUSLY CANCELLED'). Matches the accepted outcome 'a 200 whose voidedTickets lists every ticket actually voided'. Whether voiding all is the intended rule is a product decision.", E + "g4.json")
S("TC-VOIDCAP-BIZ-06", "Pass", "After Void: Retrieve returns terminal 409 'Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1'; a second Void returns 409 (NDC-INT-SUP-A0002, 'Error occurred while getting response from MS supplier'), not 200. Same on V1 and V2. Error bodies leak supplier payload (see SEC-06).", E + "g2.json, g6.json")
S("TC-VOIDCAP-BND-01", "Blocked", "9-passenger party (5 ADT + 2 CHD + 2 INF): AddPassengerDetails returns 400 'Invalid infant to adult reference'; the infant-to-adult link format is not documented in the collections, so the booking could not be built. 1-passenger baseline is covered elsewhere.", E + "g4.json")
S("TC-VOIDCAP-BND-02", "Fail", f"Both D+1 (departure 2026-12-04, PNR XJW52J) and far-future (2027-10-15, PNR XJVHXK) returned FullVoidOnlyAllowed on Book and on an immediate Retrieve. About 13 minutes later the D+1 booking read VoidNotAllowed and its Void was refused (409), while the far-future booking still read FullVoidOnlyAllowed and was voided (200). So the value depends on departure time, not only on ticketing time as the case expects. Single observation per date.", E + "g4.json, g8.json")
S("TC-VOIDCAP-BND-03", "Partial", "Two fare types booked: ECONOMY BEST BUY and ECONOMY BEST OFFER: both FullVoidOnlyAllowed on Book and Retrieve. No cabin selector exists in the Search template, so business cabin and a refundable-vs-non-refundable comparison were not run.", E + "g5.json")
S("TC-VOIDCAP-BND-04", "Partial", "One-way direct CAI-JED covered by all other cases. Round trip (CAI-JED/JED-CAI, CAI-DXB/DXB-CAI) returned no offers; no connecting offer was found on CAI-LHR/JFK/FRA/DXB/DOH/KWI/IST.", E + "g5.json, g5b.json")
S("TC-VOIDCAP-BND-05", "Not Run", "EgyptAir offers have haveBundles=false; the ancillary/seat enrichment flows (offerHasAncillary/offerHasSeat are true) were not exercised in this run.", "-")
for i in ["NEG-01", "NEG-02", "NEG-03", "NEG-05"]:
    S("TC-VOIDCAP-" + i, NA, NA_U, "-")
S("TC-VOIDCAP-NEG-04", "Pass", "Held EgyptAir booking, Void: HTTP 409 (NDC-INT-SUP-A0002, 'Error occurred while getting response from MS supplier'); Retrieve still shows bookingStatus OnHold, voidCapability None; CancelAfterHold then succeeds (200) and a later Retrieve returns terminal 409 'RESERVATION PREVIOUSLY CANCELLED'. Notes: CancelAfterHold first failed 409 'Booking Token is required for TPConnects provider' until bookingToken was added; the Void error text is generic and not a specific business message.", E + "g3.json, g3b.json")
S("TC-VOIDCAP-NEG-06", "Partial", "Unknown supplier 'NoSuchSupplier' -> 400 ValidationError (code 1001), distinct from 409: pass. Inactive selector sub-case not producible for EgyptAir: selectors KSA and UAE are not rejected as inactive (they reach the supplier; Void under KSA even succeeded, see SEC-03).", E + "g6.json, g7.json")
S("TC-VOIDCAP-NEG-07", NA, "Needs Indigo/ElJazeera/OmainAir; out of scope.", "-")
S("TC-VOIDCAP-NEG-08", "Partial", "S supplier (EgyptAir) Void without pnr -> 400 ValidationError 'PNR is required' (validation first). The U-supplier comparison needed to judge uniformity was not possible.", E + "g6.json")
S("TC-VOIDCAP-VAL-08", "Pass", "V1 Book and V2 Book return the same voidCapability (FullVoidOnlyAllowed) for EgyptAir, same route/fare type, 3 bookings each.", E + "g1.json")
S("TC-VOIDCAP-VAL-09", "Fail", "V2: Book = Retrieve = FullVoidOnlyAllowed (3 of 3); BookAfterHold = next Retrieve = FullVoidOnlyAllowed. V1: Book = FullVoidOnlyAllowed but Retrieve (api/FlightBooking/RetrieveBooking) = None (3 of 3), and BookAfterHold Full vs next Retrieve None. A flag that changes between Book and Retrieve is the defect described in the case.", E + "g1.json, g3.json")
S("TC-VOIDCAP-VAL-10", "Partial", "Only EgyptAir compared: the literals used are exactly FullVoidOnlyAllowed, VoidNotAllowed and None, no variants. Cross-supplier comparison not possible in this scope.", E + "g*-calls.json")
v2l, v1l = G["g6"]["val11later"]
S("TC-VOIDCAP-VAL-11", "Pass", f"Stable. V2 booking: 5 Retrieves in {G['g2']['stab2']['seconds']} s all FullVoidOnlyAllowed, and again 17 minutes later FullVoidOnlyAllowed. V1 booking: 5 Retrieves all None, and None again after 17 minutes (stable, but different from the V1 Book value).", E + "g2.json, g6.json")
S("TC-VOIDCAP-VAL-12", "Fail", f"Hold returns {st(c2, 'Hold')['voidCapability']} (string) but PnrReprice on the same held booking returns voidCapability: null on V2 and V1. Values differ and PnrReprice is null.", E + "g3.json")
S("TC-VOIDCAP-INT-01", "Fail", "V2: Book Full -> Retrieve Full -> Void 200 -> Retrieve 409 terminal: as expected. V1: Book Full -> Retrieve None (mismatch) -> Void 200 -> Retrieve 409: the pre-Void hop disagrees. Post-Void behaviour recorded: Retrieve returns terminal 409 'RESERVATION PREVIOUSLY CANCELLED -1'.", E + "g2.json")
S("TC-VOIDCAP-INT-02", "Pass", "Hold -> CancelAfterHold -> Retrieve: Retrieve returns terminal 409 'RESERVATION PREVIOUSLY CANCELLED -1' (never FullVoidOnlyAllowed). Same on V1 and V2. CancelAfterHold needs bookingToken.", E + "g3b.json")
g8 = G["g8"]["gate"]
S("TC-VOIDCAP-INT-03", "Fail", "Gate on the Book flag: all bookings had FullVoidOnlyAllowed and Void succeeded for 6 of 7; the exception is the D+1 booking XJW52J whose Void was refused (409) after the flag had changed. Gate on the Retrieve flag: two V1 bookings (XJU9IN, XJVCJS) read None, a gating client would skip them although Void succeeds. The gate is not reliable on V1 Retrieve or over time.", E + "g8.json")
S("TC-VOIDCAP-SEC-01", "Fail", "V2 Retrieve (api/V2/FlightBooking/Retrieve) returned HTTP 200 with full booking data (pnr, passengers, contacts, tickets, voidCapability) with NO x-api-key and with an INVALID x-api-key. Book and Void returned 401, and V1 RetrieveBooking returned 401, so the V2 Retrieve endpoint is not protected by the key check. Reproduced twice (on two bookings).", E + "g6.json, g7.json")
S("TC-VOIDCAP-SEC-02", "Fail", "V2 Retrieve returned 200 with full booking data with Client-Id missing and with an invalid Client-Id (Book and Void: 401; V1 RetrieveBooking: 401). The lower-case header client-id is accepted (HTTP header names are case-insensitive, expected).", E + "g6.json, g7.json")
S("TC-VOIDCAP-SEC-03", "Fail", "Booking created under EgyptAir/EGY: with credentialsSelector KSA, Retrieve returned 200 (data returned, bookedCredentialsSelector echoed KSA) and Void returned 200 voided=true, so the booking was voided by a different selector. (Cross-supplier variant, e.g. TravelportNdc, was not run: scope.) The booking was consumed, as the case warns.", E + "g7.json")
S("TC-VOIDCAP-SEC-04", "Partial", "Book with an extra body field voidCapability=VoidNotAllowed: HTTP 200 and the response still returned FullVoidOnlyAllowed, so the client value is ignored. The U-supplier Void half of the case is not applicable.", E + "g7.json")
S("TC-VOIDCAP-SEC-05", NA, NA_U, "-")
S("TC-VOIDCAP-SEC-06", "Fail", f"{len(leaky)} of {len(g6['sec06'])} error responses scanned contain OriginalSupplierRequest and OriginalSupplierResponse (every 409 from Retrieve/Void/repeat Void/Retrieve after Void on EgyptAir). No credentials (wsse, Username, Password), stack traces or .NET type names were found in them. Redacted in the evidence files.", E + "g6.json (sec06)")
for i, who in [("REG-01", "SabreNdc"), ("REG-02", "TravelportNdc")]:
    S("TC-VOIDCAP-" + i, NA, na_scope + f" ({who})", "-")
S("TC-VOIDCAP-REG-03", "Partial", f"No pre-change baseline exists. Compared with the EgyptAir Book captured on 2026-12-01: top-level key set difference = {sorted(book_keys_diff) or 'none'}. Price reconciliation not checked.", E + "g1.json, void-64080/log-EgyptAir.json")
S("TC-VOIDCAP-REG-04", "Partial", f"No pre-change baseline. Compared with the EgyptAir Retrieve captured on 2026-12-01: top-level key difference = {sorted(rt_keys_diff) or 'none'}.", E + "g1.json, void-64080/log-EgyptAir.json")
S("TC-VOIDCAP-REG-05", "Pass", f"Both branches work on V2 and V1: Hold -> PnrReprice -> BookAfterHold and Hold -> CancelAfterHold. Same-PNR invariant held. holdExpirationDate present (V2 {st(c2, 'Hold')['holdExpiration']}); V1 value {st(c1, 'Hold')['holdExpiration']} looks wrong (midnight at the start of the day, already in the past when held) - worth a developer look, no baseline to compare.", E + "g3.json, g3b.json")
S("TC-VOIDCAP-REG-06", "Partial", "EgyptAir offer flags: canBeHeld=true, haveBundles=false, offerHasAncillary=true, offerHasSeat=true (V2); canBeHeld=true, haveBundles=false (V1). Matches the 2026-12-03 observations; no formal baseline.", E + "g1.json")
S("TC-VOIDCAP-REG-07", NA, na_scope + " (AirIndia)", "-")
S("TC-VOIDCAP-REG-08", NA, na_scope + " (FlyAdeal, GulfAir)", "-")
S("TC-VOIDCAP-REG-09", NA, "Listed defects belong to SabreNdc, TravelportNdc and AirIndia; out of scope.", "-")
S("TC-VOIDCAP-REG-10", "Pass", "Standard V1 and V2 Book and Void request bodies (no new field) work unchanged: Book 200 and Void 200 on both versions. Saved bodies could not be replayed byte for byte (offer ids expire), so bodies were rebuilt from the collection templates.", E + "g1.json, g2.json")
S("TC-VOIDCAP-REG-11", "Partial", f"No EgyptAir baseline. Medians over this run: Book V2 {dur('book', 2)} s, Book V1 {dur('book', 1)} s, Void V2 {dur('void', 2)} s, Void V1 {dur('void', 1)} s, Retrieve V2 {dur('retrieve', 2)} s, Retrieve V1 {dur('retrieve', 1)} s.", E + "g*-calls.json")
S("FLOW-V1-03-VOIDCAP", "Fail", "V1 Search -> FareConfirm -> Book (Full) -> Retrieve (None, mismatch) -> Void 200 -> Retrieve 409 terminal.", E + "g1.json, g2.json")
S("FLOW-V1-05-VOIDCAP", "Fail", "V1: Hold None (accepted) -> PnrReprice null -> BookAfterHold Full -> Retrieve None (mismatch) -> Void 200. PnrReprice null and the Retrieve mismatch fail the expectations.", E + "g3.json")
S("FLOW-V2-27-VOIDCAP", "Pass", "V2 Search -> FareConfirm -> AddPassenger -> Book Full -> Retrieve Full -> Void 200 (V2 shape: voided, voidedTickets, passengersVoidedAncillaries, emdTickets) -> Retrieve 409 terminal. voidCapability identical to the V1 Book value.", E + "g1.json, g2.json")
S("FLOW-V2-29-VOIDCAP", "Fail", "V2: Hold None (accepted) -> PnrReprice null (expected a value) -> Retrieve None -> BookAfterHold Full -> Retrieve Full -> Void 200. Fails on the PnrReprice hop.", E + "g3.json")
S("FLOW-V1-03-VOIDCAP-UNSUP", NA, NA_U, "-")
S("FLOW-V2-27-VOIDCAP-UNSUP", NA, NA_U, "-")

# ---------- write the duplicate sheet ----------
rows = list(csv.reader(open("VoidUnified_TestCases.csv", encoding="utf-8-sig", newline="")))
hdr = rows[0]
si = hdr.index("Status")
new_hdr = hdr + ["Executed On", "Actual Result (EgyptAir / STG 1 / EGY)", "Evidence"]
out = [new_hdr]
missing = []
for r in rows[1:]:
    if not r or not r[0]:
        continue
    t = R.get(r[0])
    if not t:
        missing.append(r[0])
        out.append(r + ["", "", ""])
        continue
    r = list(r)
    r[si] = t[0]
    out.append(r + ["2026-12-03", t[1], t[2]])
with open("VoidUnified_TestCases_EgyptAir_STG1_Executed.csv", "w", encoding="utf-8-sig", newline="") as f:
    csv.writer(f).writerows(out)
print("rows", len(out) - 1, "missing", missing)
print(Counter(x[si] for x in out[1:]))

# xlsx copy with colours
from openpyxl import Workbook
from openpyxl.styles import PatternFill, Alignment, Font
wb = Workbook(); ws = wb.active; ws.title = "Executed"
for r in out: ws.append(r)
for c in ws[1]:
    c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="1F3864"); c.alignment = Alignment(wrap_text=True, vertical="center")
col = {"Pass": "C6EFCE", "Fail": "FF7C80", "Partial": "FFE699", "Blocked": "F8CBAD", "Not Run": "D9D9D9", "Not Applicable": "EDEDED"}
for row in ws.iter_rows(min_row=2):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")
    row[si].fill = PatternFill("solid", fgColor=col.get(row[si].value, "FFFFFF"))
ws.freeze_panes = "B2"
widths = {"A": 26, "F": 55, "L": 55, "O": 14, len(new_hdr) - 1: 80}
from openpyxl.utils import get_column_letter
for i in range(1, len(new_hdr) + 1):
    ws.column_dimensions[get_column_letter(i)].width = 14
for letter, w in {"A": 26, "F": 50, "K": 40, "L": 45, "O": 16, "Q": 90, "R": 40}.items():
    ws.column_dimensions[letter].width = w
wb.save("VoidUnified_TestCases_EgyptAir_STG1_Executed.xlsx")
