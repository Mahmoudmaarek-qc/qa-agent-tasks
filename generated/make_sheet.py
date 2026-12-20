import json, collections
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

rows = json.load(open("sheet-rows.json"))
NT = "Not tested"
OKV = {"None", "FullVoidOnlyAllowed", "VoidNotAllowed"}
runs = []
for r in rows:
    f = r["file"]
    if f == "log-FlyNas-stg1.json":  # duplicate-booking failure, superseded by the final run
        continue
    book, ret = r["book"], r["retrieve"]
    note = ""
    if f == "log.json":
        ret = "None"
        note = "First Retrieve without SurName gave 409; retry with SurName returned None"
    if f == "log-AmadeusNDC-stg2.json": note = "Last of 3 runs on STG 2 that day (logs of the others overwritten)"
    if f == "log-TravelportNDC-stg1-car-AF.json": note = "5 AF offers tried, all failed (date of birth not forwarded); left 5 unpaid holds (JJ87MB, MS, MZ, N6, N9)"
    if f == "log-TravelportNDC-stg2.json": note = "QR travel-document error; left an unpaid hold (JJ7NQC)"
    if f == "log-TravelportNDC-stg2-emptysel.json": note = "Empty credentialsSelector is not a valid value"
    if f == "log-AmadeusNDC-stg1-car-KQ.json": note = "QR+KQ offer, waitlist closed"
    if f == "log-AirIndia-stg1.json": note = "No tickets field, bookingStatus UnKnown (unclear if ticketed)"
    if f in ("log-FlyNas-stg1-final.json", "log-SpiceJet-stg1.json"): note = "No tickets field; bookingStatus Booked"
    if f.startswith("log-FlyNas"): note += "; needs numeric passenger key, selectedBundles and a unique passenger name"
    runs.append(dict(supplier=r["supplier"], selector=r["selector"] or "", env=r["env"], route=r["route"], carrier=r.get("carrier", ""),
                     date=r["date"], pnr=r.get("pnr", ""), hold=NT, bah=NT, book=book, ret=ret, reread=r.get("reread", ""), note=note.strip("; ")))

runs.append(dict(supplier="TravelportNDC", selector="EGY", env="STG 1", route="CAI-DXB", carrier="QR", date="2026-11-29", pnr="9QYMB6 (hold)",
                 hold="None", bah="Failed HTTP 409 (travel document missing)", book="Failed HTTP 409 (travel document missing)", ret="None", reread="",
                 note="Hold worked; Retrieve of the hold returned None; Book and BookAfterHold failed on QR Secure Flight data"))
runs.append(dict(supplier="FlyNas", selector="EGY", env="STG 1", route="CAI-JED", carrier="XY", date="2026-12-03", pnr="DF39QN", hold=NT, bah=NT,
                 book="VoidNotAllowed", ret="VoidNotAllowed", reread="", note="First FlyNas booking; values taken from the run output (Book JSON overwritten later)"))
runs.append(dict(supplier="Flyadeal", selector="EGY", env="STG 1", route="RUH-JED", carrier="", date="2026-12-03", pnr="", hold=NT, bah=NT,
                 book="No result (search returned 0 offers; other routes not tried)", ret="-", reread="", note="Run interrupted"))
runs.sort(key=lambda x: (x["supplier"], x["env"], x["date"]))


def match(r):
    if r["book"] in OKV and r["ret"] in OKV:
        return "Yes" if r["book"] == r["ret"] else "NO - MISMATCH"
    return "-"


wb = Workbook()
hdr_fill = PatternFill("solid", fgColor="1F3864")
hdr_font = Font(bold=True, color="FFFFFF")
thin = Side(style="thin", color="BBBBBB")
border = Border(left=thin, right=thin, top=thin, bottom=thin)
fills = {"None": "FFF2CC", "FullVoidOnlyAllowed": "C6EFCE", "VoidNotAllowed": "F8CBAD"}


def style_header(ws, n):
    for c in range(1, n + 1):
        cell = ws.cell(row=1, column=c)
        cell.fill = hdr_fill
        cell.font = hdr_font
        cell.alignment = Alignment(wrap_text=True, vertical="center")
    ws.freeze_panes = "A2"


def colour(cell):
    v = str(cell.value or "")
    for k, col in fills.items():
        if v.startswith(k):
            cell.fill = PatternFill("solid", fgColor=col)
    if v.startswith(("Failed", "No result", "Search failed")):
        cell.fill = PatternFill("solid", fgColor="D9D9D9")
    if v.startswith("NO - MISMATCH"):
        cell.fill = PatternFill("solid", fgColor="FF7C80")
        cell.font = Font(bold=True)


ws = wb.active
ws.title = "Summary by supplier"
cols = ["Supplier", "Runs with a booking", "Hold", "BookAfterHold", "Book values seen (env)", "Retrieve Book values seen (env)",
        "Book = Retrieve on every run?", "Carriers booked", "Remarks"]
ws.append(cols)
style_header(ws, len(cols))
by = collections.OrderedDict()
for r in runs:
    by.setdefault(r["supplier"], []).append(r)
remarks = {
    "AirCairo": "STG 1 and STG 2 on 2026-12-01 gave Book Full / Retrieve None; STG 1 rerun on 2026-12-03 agreed. Old booking re-read: VoidNotAllowed.",
    "AirIndia": "Ticket status unclear (no tickets, bookingStatus UnKnown).",
    "Amadeus": "None/None on both environments.",
    "AmadeusNDC": "Consistent on every run, 4 ticket carriers (SM, QR, LO, QR/WY codeshare); AF/KL offers failed (card brand not accepted). Old booking re-read: VoidNotAllowed.",
    "EgyptAir": "Mismatch on 2026-12-01 (STG 1 and 2); not reproduced on 2026-12-03 (2 runs). Old booking re-read: VoidNotAllowed.",
    "FlyNas": "VoidNotAllowed at issue time.",
    "Flyadeal": "No data: searches returned 0 offers.",
    "GulfAir": "STG 2 (CAI-JED) Book Full / Retrieve None; STG 1 (CAI-BAH, CAI-KWI) VoidNotAllowed on both.",
    "SpiceJet": "VoidNotAllowed at issue time.",
    "TKConnect": "STG 1 None/None (2 runs); STG 2 Book None / Retrieve FullVoidOnlyAllowed.",
    "TravelportNDC": "Hold None (2026-11-29, QR CAI-DXB). Ticketed bookings on QR, EK, BA are FullVoidOnlyAllowed. AF failed (date of birth not forwarded). BookAfterHold never succeeded.",
}
for sup, rs in by.items():
    okr = [r for r in rs if r["book"] in OKV]

    def vals(key):
        d = collections.OrderedDict()
        for r in okr:
            v = r[key]
            if v in OKV:
                d.setdefault(v, set()).add(r["env"])
        return "; ".join("%s (%s)" % (v, ", ".join(sorted(e))) for v, e in d.items()) or "-"

    holds = sorted({r["hold"] for r in rs if r["hold"] != NT}) or [NT]
    bah = sorted({r["bah"] for r in rs if r["bah"] != NT}) or [NT]
    ms = [match(r) for r in okr]
    if not ms:
        allm = "-"
    elif all(m == "Yes" for m in ms):
        allm = "Yes"
    else:
        allm = "NO (%d of %d runs differ)" % (sum(1 for m in ms if m != "Yes"), len(ms))
    cars = ", ".join(sorted({c for r in okr for c in r["carrier"].split(",") if c})) or "-"
    ws.append([sup, len(okr), "; ".join(holds), "; ".join(bah), vals("book"), vals("ret"), allm, cars, remarks.get(sup, "")])
for row in ws.iter_rows(min_row=2):
    for c in row:
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.border = border
    if str(row[6].value).startswith("NO"):
        row[6].fill = PatternFill("solid", fgColor="FF7C80")
    elif row[6].value == "Yes":
        row[6].fill = PatternFill("solid", fgColor="C6EFCE")
for i, w in enumerate([16, 10, 22, 22, 44, 44, 20, 18, 70], 1):
    ws.column_dimensions[get_column_letter(i)].width = w

w2 = wb.create_sheet("All runs")
cols2 = ["Supplier", "Selector", "Environment", "Route", "Ticket carrier", "Date run", "PNR", "Hold", "BookAfterHold", "Book", "Retrieve Book",
         "Book = Retrieve?", "Retrieve re-read later (2026-12-03)", "Notes"]
w2.append(cols2)
style_header(w2, len(cols2))
for r in runs:
    w2.append([r["supplier"], r["selector"], r["env"], r["route"], r["carrier"], r["date"], r["pnr"], r["hold"], r["bah"], r["book"], r["ret"],
               match(r), r["reread"], r["note"]])
for row in w2.iter_rows(min_row=2):
    for c in row:
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.border = border
        if c.column in (8, 9, 10, 11, 12, 13):
            colour(c)
for i, w in enumerate([15, 9, 11, 10, 10, 12, 14, 14, 24, 40, 24, 16, 34, 60], 1):
    w2.column_dimensions[get_column_letter(i)].width = w
w2.auto_filter.ref = w2.dimensions

w3 = wb.create_sheet("Notes")
for line in [
    "Work item 64080 - Unify Void Capability Mapping Across All Suppliers. Values of the top-level voidCapability field.",
    "Built from the request/response logs in generated/void-64080 and generated/evidence-66327 (runs 2026-11-29 to 2026-12-03). Nothing here is inferred except where a Notes cell says so.",
    "Values seen: None, FullVoidOnlyAllowed, VoidNotAllowed. Whether each value is CORRECT is unconfirmed: the Void endpoint was never called.",
    "Hold and BookAfterHold: only the TravelportNDC Hold (2026-11-29) was run. BookAfterHold never succeeded (QR travel-document error). All other suppliers: Not tested.",
    "Retrieve re-reads: older bookings were re-read on 2026-12-03; EgyptAir, AirCairo and AmadeusNDC bookings changed to VoidNotAllowed (the flag appears to be evaluated at read time).",
    "Staging bookings and holds created by these runs were not voided or cancelled.",
    "Selector EGY was assumed for most suppliers; GulfAir used KSA as given. Route and date were chosen by the tester unless taken from the collection.",
    "Colours: green = FullVoidOnlyAllowed, yellow = None, orange = VoidNotAllowed, grey = failed or no result, red = Book and Retrieve differ.",
]:
    w3.append([line])
w3.column_dimensions["A"].width = 150
for row in w3.iter_rows():
    for c in row:
        c.alignment = Alignment(wrap_text=True, vertical="top")

wb.save("voidCapability-64080-summary.xlsx")
print(len(runs), "runs;", sum(1 for r in runs if match(r).startswith("NO")), "mismatch rows")
for sup, rs in by.items():
    print(sup, len([r for r in rs if r["book"] in OKV]))
