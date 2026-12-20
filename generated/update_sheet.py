import json
from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

final = {x["sup"]: x for x in json.load(open("hold-bookafterhold-final.json"))}
wb = load_workbook("voidCapability-64080-summary.xlsx")
thin = Side(style="thin", color="BBBBBB")
border = Border(left=thin, right=thin, top=thin, bottom=thin)
fills = {"None": "FFF2CC", "FullVoidOnlyAllowed": "C6EFCE", "VoidNotAllowed": "F8CBAD"}


def colour(cell):
    v = str(cell.value or "")
    for k, col in fills.items():
        if v == k:
            cell.fill = PatternFill("solid", fgColor=col)
    if v.startswith(("Not supported", "No result", "Failed")):
        cell.fill = PatternFill("solid", fgColor="D9D9D9")


# 1) fill Hold / BookAfterHold in the summary tab
ws = wb["Summary by supplier"]
ws.cell(row=1, column=3).value = "Hold (2026-12-03, STG 1)"
ws.cell(row=1, column=4).value = "BookAfterHold (2026-12-03, STG 1)"
for row in ws.iter_rows(min_row=2):
    sup = row[0].value
    f = final.get(sup)
    if not f:
        continue
    old_hold, old_bah = row[2].value, row[3].value
    h, b = f["hold"], f["bah"]
    if sup == "TravelportNDC":
        h = h + " (also None on 2026-11-29)"
        b = b + " (failed with travel-document error on 2026-11-29)"
    row[2].value, row[3].value = h, b
    for c in (row[2], row[3]):
        colour(c)
        c.alignment = Alignment(wrap_text=True, vertical="top")

# 2) new tab with the Hold -> BookAfterHold comparison
w2 = wb.create_sheet("Hold vs BookAfterHold", 1)
cols = ["Supplier", "Route", "Hold voidCapability", "Hold HTTP", "Hold PNR / gdsPNR", "BookAfterHold voidCapability", "BookAfterHold HTTP",
        "Changed Hold -> BookAfterHold?", "Holdable offers (canBeHeld)", "Notes", "Evidence log"]
w2.append(cols)
for c in range(1, len(cols) + 1):
    cell = w2.cell(row=1, column=c)
    cell.fill = PatternFill("solid", fgColor="1F3864")
    cell.font = Font(bold=True, color="FFFFFF")
    cell.alignment = Alignment(wrap_text=True, vertical="center")
w2.freeze_panes = "A2"
OKV = {"None", "FullVoidOnlyAllowed", "VoidNotAllowed"}
for sup, f in final.items():
    ch = "-"
    if f["hold"] in OKV and f["bah"] in OKV:
        ch = "No (same)" if f["hold"] == f["bah"] else "YES: %s -> %s" % (f["hold"], f["bah"])
    w2.append([sup, f["route"], f["hold"], f["holdHttp"], f["holdPnr"], f["bah"], f["bahHttp"], ch, f["holdable"], f["note"], "generated/void-64080/hb/" + f["log"]])
for row in w2.iter_rows(min_row=2):
    for c in row:
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.border = border
    colour(row[2])
    colour(row[5])
    if str(row[7].value).startswith("YES"):
        row[7].fill = PatternFill("solid", fgColor="FFD966")
for i, w in zip("ABCDEFGHIJK", [15, 10, 40, 14, 18, 28, 16, 30, 14, 60, 40]):
    w2.column_dimensions[i].width = w

# 3) notes
n = wb["Notes"]
n.append(["Hold and BookAfterHold tested on 2026-12-03 on STG 1, one offer per supplier; full evidence in generated/hold-bookafterhold-evidence-64080.md and generated/void-64080/hb/. AirIndia and FlyNas have no holdable offers; Flyadeal returned no offers on any route."])
n.cell(row=n.max_row, column=1).alignment = Alignment(wrap_text=True, vertical="top")
wb.save("voidCapability-64080-summary-with-hold-bah.xlsx")
print("ok")
