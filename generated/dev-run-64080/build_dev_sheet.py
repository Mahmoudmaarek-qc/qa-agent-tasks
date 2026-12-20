import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

SRC = "../VoidCapability_64080_TestCases.xlsx"
OUT = "../VoidCapability_64080_TestCases_Bangla_Tarco_STGDev_Executed.xlsx"
CREDIT = "Blocked: the Book call returns 409 'Credit limit reached' (supplier account limit on STG-Dev), so no ticketed booking can be made."
NOSUP_B = "Void is not supported for Bangla: every Void call returns 409 ErrorCode OperationNotSupported (message 'Bangla does not exists')."

# id -> ((status, actual) for Bangla, (status, actual) for Tarco)
M = {
 1: (("Pass", "Book 200. voidCapability present, string, value VoidNotAllowed. PNR 0AO7BW, ticket 7792155286086."), ("Blocked", CREDIT)),
 2: (("Pass", "V1 Book returned VoidNotAllowed; V2 Book returned VoidNotAllowed for the same supplier and route (PNR 0AO7BX)."), ("Blocked", CREDIT)),
 3: (("Partial", "Hold 200, voidCapability present and valid, but the value is VoidNotAllowed, not the None the case expects. VoidNotAllowed is consistent with a supplier that does not support Void; owner to confirm it is acceptable (PNR 0AO7BY)."),
     ("Partial", "Hold 200, voidCapability present and valid, value VoidNotAllowed, not None (PNR 02YM4I). Same note as Bangla.")),
 4: (("Pass", "Hold VoidNotAllowed, BookAfterHold 200 VoidNotAllowed (ticket 7792155288 8 range, PNR 0AO7BZ), Retrieve after BookAfterHold VoidNotAllowed. Equal to Book."),
     ("Blocked", "Hold worked; BookAfterHold returned 409 'Credit limit reached'.")),
 5: (("Pass", "Book VoidNotAllowed, Retrieve 200 VoidNotAllowed (0AO7BW)."), ("Blocked", CREDIT)),
 6: (("Pass", "V1 Book VoidNotAllowed, V1 RetrieveBooking 200 VoidNotAllowed (0AO7BX). No V1 mismatch on this supplier."), ("Blocked", CREDIT)),
 7: (("Pass", "Retrieve of the hold: 200, bookingStatus OnHold, voidCapability VoidNotAllowed (0AO7BY)."),
     ("Pass", "Retrieve of the hold: 200, voidCapability VoidNotAllowed, bookingStatus UnKnown (02YM4I).")),
 8: (("Fail", "V2 PnrReprice 200 but voidCapability is null. V1 PnrReprice returns None, which differs from Book/Retrieve (VoidNotAllowed). 0AO7BW / 0AO7BX."),
     ("Not Run", "No ticketed booking to reprice. A reprice sent on an already-cancelled hold returned 500 ServerError; that call is not a valid test of this case, but a 500 on a cancelled booking is worth a ticket.")),
 9: (("Pass", "Five Retrieves in under a minute all returned VoidNotAllowed; a re-read of the D+1 booking about 45 seconds later also matched."), ("Blocked", CREDIT)),
 10: (("Partial", "D+1 booking 0AO7C0 (departs 2026-12-15) was VoidNotAllowed at ticketing and on a re-read about 45 seconds later; Void refused. No flip seen, but the check ran for under a minute, not the 13+ minutes where the EgyptAir flip appeared."), ("Blocked", CREDIT)),
 11: (("Pass", "Flag VoidNotAllowed and Void refused (409 OperationNotSupported). Consistent. " + NOSUP_B + " The wording 'does not exists' is misleading."),
      ("Blocked", CREDIT + " Void on a hold returned 409 'Tarco does not exists', so the flag/Void pair on a ticketed booking is untested.")),
 12: (("Not Applicable", "The flag is never FullVoidOnlyAllowed for this supplier, so there is no voidable case."), ("Blocked", CREDIT)),
 13: (("Partial", "Void on the hold was refused (409), but the refusal comes from the supplier not supporting Void at all, so it does not show a hold-specific rule. The hold stayed until CancelAfterHold."),
      ("Partial", "Void on the hold refused (409 'Tarco does not exists'), the same supplier-wide refusal.")),
 14: (("Not Applicable", "No Void can succeed for this supplier, so a repeat Void on a voided booking cannot be tested."), ("Not Applicable", "No Void can succeed for this supplier.")),
 15: (("Pass", "CancelAfterHold 200 with pnr, gdsPNR and bookingToken. BookAfterHold afterwards returned 409 'No ET or EMD ticket to issue found on Booking'."),
      ("Pass", "CancelAfterHold 200. BookAfterHold afterwards returned 409 'No ET or EMD ticket to issue found on Booking'.")),
 16: (("Pass", "Two fare types booked: BDOMO and UDOMO. Each returned VoidNotAllowed on Book and Retrieve (0AO7C1, 0AO7C2)."), ("Blocked", "Only one offer was returned (fare type S) and its Book failed with 'Credit limit reached'.")),
 17: (("Pass", "Round trip DAC-CXB-DAC booked (0AO7C3): Book and Retrieve VoidNotAllowed."), ("Blocked", "No round-trip offers for KRT-PZU.")),
 18: (("Pass", "1 ADT + 1 CHD + 1 INF booked with parentPaxRefId PAX0 on the infant (0AO7C5): Book and Retrieve VoidNotAllowed. The first attempt without the infant parent reference failed with 400 'Infant must have a parent id'."),
      ("Partial", "Hold only (Book is blocked): 1 ADT + 1 CHD + 1 INF held (02YM4N), Hold and Retrieve both VoidNotAllowed; hold cancelled (200).")),
 19: (("Partial", "Only two suppliers were run in this pass, and Bangla Void is unsupported, so the matrix is incomplete."), ("Partial", "Hold-only for Tarco; no ticketed value could be recorded.")),
 20: (("Not Applicable", "The supplier offers one carrier (BS); the case needs at least three."), ("Not Applicable", "The supplier offers one carrier (3T); the case needs at least three.")),
 21: (("Pass", "Book reached the ticketed state with the standard flow. The only quirk found: an infant needs parentPaxRefId, and a V1 Book works unchanged."), ("Blocked", CREDIT)),
 22: (("Not Applicable", "This run was on STG-Dev only; STG1/STG2 were not run for this supplier."), ("Not Applicable", "This run was on STG-Dev only.")),
 23: (("Pass", "V2 Retrieve with no x-api-key and with an invalid key: 401, no booking data. Control request 200."),
      ("Pass", "V2 Retrieve with no or invalid x-api-key: 401, no booking data (hold 02YM4O).")),
 24: (("Pass", "No Client-Id: 401. Client-Id NOT-A-CLIENT: 401. (A lower-case client-id header is accepted, as expected for HTTP headers.)"), ("Pass", "No Client-Id: 401. Invalid Client-Id: 401.")),
 25: (("Partial", "Retrieve with selectors EGY, KSA and UAE2 returned 400 'credentials ... do not exist or are not active', so the supplier has no credentials under those selectors. No access was granted, but the cross-selector case cannot be properly tested with one active selector."),
      ("Partial", "Same: selectors EGY and KSA returned 400 'credentials do not exist or are not active'. Not a real cross-selector test.")),
 26: (("Pass", "Book with an extra voidCapability FullVoidOnlyAllowed returned VoidNotAllowed (0AO7C6); with VoidNotAllowed it returned VoidNotAllowed. The client value is ignored."), ("Blocked", CREDIT)),
 27: (("Pass", "Void 409 body: ErrorCode OperationNotSupported. No OriginalSupplierRequest, OriginalSupplierResponse, stack trace or credentials in any error body checked."),
      ("Pass", "Void, cancel-after and Retrieve error bodies scanned: no supplier request/response or stack trace. (One 500 ServerError body is generic.)")),
 28: (("Pass", "Retrieve with a lower-case client-id header and no Client-Id: 200, same as Client-Id."), ("Pass", "Lower-case client-id: 200, same as Client-Id.")),
 29: (("Fail", "Retrieve with no SurName: 200 with full booking. Retrieve with a wrong surname (Zzzwrong): 200 with full booking. Expected a clear 400/409."),
      ("Fail", "Retrieve with no SurName: 200. Wrong surname: 200. No surname validation.")),
 30: (("Partial", "Unknown supplier: 400 binding error (technical text). Void with no pnr: 409 'Bangla does not exists', not a validation error, because the unsupported-Void check fires first."),
      ("Partial", "Unknown supplier: 400. Void with no pnr: 409 'Tarco does not exists', not a validation error.")),
 31: (("Pass", "Swagger groups Booking and BookingV2 document voidCapability on the Book, Hold, Retrieve and BookAfterHold responses, referencing the VoidCapability enum (None, PartialVoidAllowed, FullVoidOnlyAllowed, VoidNotAllowed). FareConfirmAfterHold (PnrReprice) marks it nullable."),
      ("Pass", "Same documentation; not supplier specific.")),
 32: (("Pass", "holdExpirationDate 2026-12-15T10:24+02:00, about 22 hours after the hold was created."),
      ("Fail", "holdExpirationDate equals the creation time (hold 02YM4I created 10:24:07Z, expiry 12:24+02:00 = 10:24Z; hold 02YM4O created 10:26:55Z, expiry 12:26:53+02:00). The hold looks expired the moment it is created.")),
}
# small fix of a typo in the TC-04 Bangla text
M[4] = (("Pass", "Hold VoidNotAllowed, BookAfterHold 200 VoidNotAllowed (PNR 0AO7BZ, ticket 7792155288 range), Retrieve after BookAfterHold VoidNotAllowed. Equal to Book."), M[4][1])

wb = openpyxl.load_workbook(SRC); ws = wb.active
base = ws.max_column
heads = ["Executed On", "Environment", "Bangla (selector UAE) Status", "Bangla Actual Result", "Tarco (selector UAE) Status", "Tarco Actual Result"]
for i, h in enumerate(heads): ws.cell(1, base + 1 + i, h)
fill = {"Pass": "C6EFCE", "Fail": "FFC7CE", "Partial": "FFEB9C", "Blocked": "F8CBAD", "Not Run": "D9D9D9", "Not Applicable": "EDEDED"}
for r in range(2, ws.max_row + 1):
    n = int(ws.cell(r, 1).value.split("-")[-1]); (bs, ba), (ts, ta) = M[n]
    vals = ["2026-12-14", "STG-Dev https://ndc-supplier-integration.azurewebsites.net/", bs, ba, ts, ta]
    for i, v in enumerate(vals):
        c = ws.cell(r, base + 1 + i, v); c.alignment = Alignment(wrap_text=True, vertical="top")
        if v in fill: c.fill = PatternFill("solid", fgColor=fill[v]); c.font = Font(bold=True)
for c in ws[1][base:]: c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="305496")
for i, w in enumerate([12, 40, 12, 60, 12, 60]): ws.column_dimensions[openpyxl.utils.get_column_letter(base + 1 + i)].width = w
# original Status column: leave as Not Run, since results are per supplier
import collections
for name, k in (("Bangla", 0), ("Tarco", 1)):
    print(name, dict(collections.Counter(M[n][k][0] for n in M)))
wb.save(OUT); print("saved", OUT)
