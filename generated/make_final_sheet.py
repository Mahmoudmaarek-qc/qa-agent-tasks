import json
from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

OKV = {"None", "FullVoidOnlyAllowed", "VoidNotAllowed"}
hb = {x["sup"]: x for x in json.load(open("hold-bookafterhold-final.json"))}
rows = json.load(open("sheet-rows.json"))

# ---- Book / Retrieve per run (same cleaning as before) ----
runs = []
for r in rows:
    if r["file"] == "log-FlyNas-stg1.json":
        continue
    ret = "None" if r["file"] == "log.json" else r["retrieve"]
    runs.append(dict(sup=r["supplier"], env=r["env"], date=r["date"], book=r["book"], ret=ret, pnr=r.get("pnr", ""), carrier=r.get("carrier", ""), route=r["route"], reread=r.get("reread", ""), file=r["file"]))
runs.append(dict(sup="FlyNas", env="STG 1", date="2026-12-03", book="VoidNotAllowed", ret="VoidNotAllowed", pnr="DF39QN", carrier="XY", route="CAI-JED", reread="", file="manual"))


def latest(sup, env):
    c = [r for r in runs if r["sup"] == sup and r["env"] == env and r["book"] in OKV and r["ret"] in OKV]
    c.sort(key=lambda x: x["date"])
    return c[-1] if c else None


def day_one_mismatch(sup):
    return any(r["sup"] == sup and r["book"] in OKV and r["ret"] in OKV and r["book"] != r["ret"] for r in runs)


NOTES = {
    "AirCairo": "Book FullVoidOnlyAllowed but Retrieve None on 2026-12-01 (STG 1 and STG 2); agreed on 2026-12-03. Older booking re-read as VoidNotAllowed.",
    "AirIndia": "Hold not supported (all 93 offers canBeHeld=false; forced Hold returns 409 'AirIndia does not exists'). Booking ticket status unclear (no tickets, bookingStatus UnKnown).",
    "Amadeus": "None everywhere, both environments.",
    "AmadeusNDC": "Consistent on every run, 4 ticket carriers (SM, QR, LO, QR/WY codeshare). AF/KL offers could not be booked (card brand not accepted). Older booking re-read as VoidNotAllowed.",
    "EgyptAir": "Book FullVoidOnlyAllowed but Retrieve None on 2026-12-01 (STG 1 and STG 2); not reproduced on 2026-12-03 (2 runs). Older booking re-read as VoidNotAllowed.",
    "FlyNas": "Hold not supported (all 7 offers canBeHeld=false; forced Hold returns 409 'FlyNas does not exists'). Needs numeric passenger key, selectedBundles, unique passenger name.",
    "Flyadeal": "No data: every route searched returned 0 offers (RUH-JED, JED-RUH, RUH-DMM, RUH-CAI, JED-DMM, CAI-JED).",
    "GulfAir": "STG 2 (CAI-JED, 2026-12-01): Book FullVoidOnlyAllowed, Retrieve None. STG 1 (CAI-BAH, CAI-KWI): VoidNotAllowed on Book and Retrieve. Selector KSA.",
    "SpiceJet": "VoidNotAllowed from BookAfterHold onward. No tickets field in responses; status Booked.",
    "TKConnect": "STG 1 None everywhere. STG 2: Book None but Retrieve FullVoidOnlyAllowed.",
    "TravelportNDC": "Tested carriers QR, EK, BA (all FullVoidOnlyAllowed once ticketed). AF failed (date of birth not forwarded). STG 2 Book failed (QR travel-document error). Earlier 2026-11-29: Hold None, Retrieve None, Book/BookAfterHold failed.",
}

wb = load_workbook("voidCapability-64080-summary-with-hold-bah.xlsx")
for name in ("Summary by supplier", "Hold vs BookAfterHold", "Notes"):
    del wb[name]

thin = Side(style="thin", color="BBBBBB")
border = Border(left=thin, right=thin, top=thin, bottom=thin)
fills = {"None": "FFF2CC", "FullVoidOnlyAllowed": "C6EFCE", "VoidNotAllowed": "F8CBAD"}


def colour(cell):
    v = str(cell.value or "")
    for k, col in fills.items():
        if v == k or v.startswith(k + " "):
            cell.fill = PatternFill("solid", fgColor=col)
    if v.startswith(("Not supported", "No result", "Failed", "Not tested", "-")):
        cell.fill = PatternFill("solid", fgColor="E7E6E6")


ws = wb.create_sheet("Summary", 0)
cols = ["Supplier", "Hold (STG 1)", "BookAfterHold (STG 1)", "Book (STG 1)", "Retrieve Book (STG 1)", "Book (STG 2)", "Retrieve Book (STG 2)",
        "Book = Retrieve on STG 1 latest run?", "Book/Retrieve ever differed?", "Notes"]
ws.append(cols)
for c in range(1, len(cols) + 1):
    cell = ws.cell(row=1, column=c)
    cell.fill = PatternFill("solid", fgColor="1F3864")
    cell.font = Font(bold=True, color="FFFFFF")
    cell.alignment = Alignment(wrap_text=True, vertical="center")
ws.freeze_panes = "B2"
for sup in sorted(hb):
    h = hb[sup]
    hold = h["hold"]
    if hold == "None":
        hold = "None (valid for a hold)"
    s1, s2 = latest(sup, "STG 1"), latest(sup, "STG 2")
    if sup == "Flyadeal":
        s1 = None
    b1 = s1["book"] if s1 else "-"
    r1 = s1["ret"] if s1 else "-"
    b2 = s2["book"] if s2 else "Not tested"
    r2 = s2["ret"] if s2 else "Not tested"
    if sup == "TravelportNDC":
        b2, r2 = "Failed HTTP 409 (QR travel document)", "-"
    same = "-" if not s1 else ("Yes" if b1 == r1 else "NO")
    ever = "-" if not s1 and not s2 else ("YES (see notes)" if day_one_mismatch(sup) else "No")
    if sup == "FlyNas":
        b2 = r2 = "Not tested"
    ws.append([sup, hold, h["bah"], b1, r1, b2, r2, same, ever, NOTES.get(sup, "")])
for row in ws.iter_rows(min_row=2):
    for c in row:
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.border = border
    for i in (1, 2, 3, 4, 5, 6):
        colour(row[i])
    for i in (7, 8):
        v = str(row[i].value)
        if v.startswith(("NO", "YES")):
            row[i].fill = PatternFill("solid", fgColor="FF7C80" if v.startswith(("NO", "YES")) else "FFFFFF")
        elif v == "Yes" or v == "No":
            row[i].fill = PatternFill("solid", fgColor="C6EFCE")
for i, w in enumerate([15, 22, 26, 22, 22, 24, 24, 18, 18, 90], 1):
    ws.column_dimensions[get_column_letter(i)].width = w

# add the Hold/BookAfterHold runs to "All runs"
w2 = wb["All runs"]
for sup, h in sorted(hb.items()):
    if h["hold"].startswith("No result"):
        continue
    w2.append([sup, "KSA" if sup == "GulfAir" else "EGY", "STG 1", h["route"], "", "2026-12-03", h["holdPnr"], h["hold"], h["bah"], "-", "-", "-", "", "Hold -> BookAfterHold run (" + h["log"] + ")"])
    for c in w2[w2.max_row]:
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.border = border
    for i in (8, 9):
        colour(w2.cell(row=w2.max_row, column=i))

n = wb.create_sheet("Notes")
for line in [
    "Work item 64080 - Unify Void Capability Mapping Across All Suppliers. Values of the top-level voidCapability field in the response.",
    "Built from the request/response logs in generated/void-64080 (including hb/) and generated/evidence-66327. Runs 2026-11-29 to 2026-12-03.",
    "Values seen: None, FullVoidOnlyAllowed, VoidNotAllowed.",
    "Hold = None is valid: a held (unticketed) booking has nothing to void, so None is expected there and is not treated as a bug.",
    "Book / BookAfterHold / Retrieve are for ticketed bookings. Differences between Book and Retrieve for the same booking are flagged in red (these are the ones worth raising).",
    "Whether each value is correct has not been confirmed: the Void endpoint was never called.",
    "STG 1 columns use the latest successful run per supplier. STG 2 columns use the latest STG 2 run. The 'All runs' tab lists every run.",
    "Older bookings re-read on 2026-12-03 (EgyptAir, AirCairo, AmadeusNDC) changed to VoidNotAllowed, so the flag seems to be evaluated at read time.",
    "Selector EGY was assumed for most suppliers; GulfAir used KSA as given. Routes and dates were chosen by the tester unless taken from the collection.",
    "Staging bookings and holds created by these runs were not voided or cancelled.",
    "Colours: green = FullVoidOnlyAllowed, yellow = None, orange = VoidNotAllowed, grey = failed / not tested / no result, red = differs.",
]:
    n.append([line])
n.column_dimensions["A"].width = 150
for row in n.iter_rows():
    for c in row:
        c.alignment = Alignment(wrap_text=True, vertical="top")
wb.save("voidCapability-64080-summary-final.xlsx")
for r in wb["Summary"].iter_rows(values_only=True):
    print([str(x)[:22] if x is not None else "" for x in r[:9]])
