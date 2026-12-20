import csv
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment

H = ["ID", "RowType", "Version", "Scope", "Category", "Title", "Priority", "Risk", "Test Data", "Preconditions", "Steps / Endpoint Chain", "Expected Result", "Observed During 64080 Execution", "Status"]
BASE_PRE = "Staging (STG1 unless stated). API key supplied from local env, never written to files. Test bookings created by the run are voided or cancelled at the end."
SUP = "Supplier/selector: EgyptAir/EGY, TKConnect/EGY, Amadeus/EGY, AmadeusNDC/EGY, AirCairo/EGY, TravelportNDC (empty selector), AirIndia/EGY, FlyNas/EGY, SpiceJet/EGY, Flyadeal/EGY, GulfAir/KSA. 1 ADT, one-way economy, departure >= 7 days out."
R = []
def add(i, ver, cat, title, pri, risk, data, pre, steps, exp, obs):
    R.append([f"TC-64080-{i:02d}", "EndpointTestCase", ver, "VOIDCAP-64080", cat, title, pri, risk, data, pre or BASE_PRE, steps, exp, obs, "Not Run"])

add(1, "V2", "Positive", "[Book][Response] voidCapability is present on a ticketed Book response for every supplier.", "High", "High", SUP,
    "", "1. Search -> FareConfirm -> AddPassengerDetails -> Book per supplier. 2. Read voidCapability in the Book response.",
    "HTTP 200. voidCapability is present at the top level, is a string, and is one of None, FullVoidOnlyAllowed, VoidNotAllowed (no null, no absent property).",
    "Present for all suppliers tried. Seen values: FullVoidOnlyAllowed, None, VoidNotAllowed (per supplier).")
add(2, "V1", "Positive", "[Book][Response] voidCapability is present on a ticketed V1 Book response and matches the V2 value for the same supplier and offer type.", "High", "High", SUP,
    "", "1. Run V1 (api/FlightSearch/Search, FareConfirm with searchResponseId, api/FlightBooking/Book) and V2 for the same supplier/route/date. 2. Compare voidCapability.",
    "Both versions return the same voidCapability value.", "EgyptAir STG1: V1 and V2 Book both returned FullVoidOnlyAllowed.")
add(3, "V2", "Positive", "[Hold][Response] voidCapability on Hold is None and this is accepted as valid.", "High", "Medium", SUP + " Only suppliers with canBeHeld = true.",
    "", "1. Search -> FareConfirm -> AddPassengerDetails -> Hold. 2. Read voidCapability.",
    "HTTP 200, status OnHold. voidCapability is None (valid: a hold is not ticketed so there is nothing to void). It must not be absent or null.",
    "Product guidance: None on Hold is valid and not a bug. Observed None on every supplier that supports Hold.")
add(4, "V2", "Positive", "[BookAfterHold][Response] voidCapability on BookAfterHold carries the ticketed value, not None.", "High", "High", SUP + " Only suppliers with canBeHeld = true.",
    "", "1. Hold. 2. BookAfterHold with pnr, gdsPNR, bookingToken. 3. Read voidCapability.",
    "HTTP 200. voidCapability equals the value a direct Book returns for the same supplier (for example FullVoidOnlyAllowed).",
    "Observed: BookAfterHold returned the ticketed value on suppliers tried.")
add(5, "V2", "Consistency", "[Retrieve][Response] Retrieve returns the same voidCapability as the preceding Book for a fresh same-day booking.", "High", "High", SUP,
    "", "1. Book. 2. Immediately Retrieve with pnr, gdsPNR, bookingToken and SurName. 3. Compare voidCapability of Book and Retrieve.",
    "Same value in both responses.", "V2 consistent for EgyptAir. Mismatches were seen on some suppliers (see summary workbook); the correct value was not confirmed by the product owner.")
add(6, "V1", "Consistency", "[RetrieveBooking][Response] V1 RetrieveBooking returns the same voidCapability as V1 Book.", "High", "High", "EgyptAir/EGY, all other suppliers with V1 support.",
    "", "1. V1 Book. 2. api/FlightBooking/RetrieveBooking with pnr, gdsPNR, bookingToken, SurName. 3. Compare.",
    "Same value in Book and RetrieveBooking.", "FAIL on EgyptAir STG1: Book FullVoidOnlyAllowed, RetrieveBooking None (reproduced repeatedly).")
add(7, "V2", "Consistency", "[Hold -> Retrieve] Retrieve of a held booking returns a defined voidCapability.", "Medium", "Medium", SUP + " Only suppliers with canBeHeld = true.",
    "", "1. Hold. 2. Retrieve. 3. Read voidCapability.", "voidCapability is present. Because the booking is not ticketed, None is accepted.",
    "Observed None or the value for the supplier; no absent values.")
add(8, "V2", "Consistency", "[PnrReprice][Response] PnrReprice response includes a non-null voidCapability.", "Medium", "Medium", SUP,
    "", "1. Book or Hold. 2. POST api/V2/FlightBooking/PnrReprice (and V1 PnrReprice) with pnr, gdsPNR. 3. Read voidCapability.",
    "voidCapability present with a valid enum value, consistent with Retrieve.", "FAIL: voidCapability was null in PnrReprice on V1 and V2 (EgyptAir).")
add(9, "V2", "Stability", "[Retrieve] Repeated Retrieve calls on the same booking return a stable voidCapability.", "High", "Medium", "EgyptAir/EGY and one more supplier.",
    "", "1. Book. 2. Retrieve five times within one minute. 3. Retrieve again 10+ minutes later.",
    "All values are identical for the same-day booking.", "Five quick reads were identical for a fresh booking. A later read on an aged booking differed (see TC-64080-10).")
add(10, "V2", "Business Rule", "[Retrieve] voidCapability for a booking whose departure is the next day (D+1) is documented and consistent with the Void endpoint.", "High", "High", "EgyptAir/EGY. Book a flight departing tomorrow and one 30+ days out.",
    "", "1. Book each. 2. Retrieve immediately and every 5 minutes for 20 minutes. 3. Call Void on each and compare to the flag.",
    "The flag does not change without a documented cut-off rule. If it changes, it matches what Void then accepts or refuses.",
    "FAIL: the D+1 booking changed to VoidNotAllowed about 13 minutes after ticketing and its Void was then refused (booking left in place). Far-future booking stayed voidable.")
add(11, "V2", "Business Rule", "[Retrieve][Void] A booking whose Retrieve flag is VoidNotAllowed must be refused by Void.", "High", "High", "EgyptAir/EGY. An aged ticketed booking.",
    "", "1. Retrieve a booking that reads VoidNotAllowed. 2. Call Void.", "Void is refused (409) when the flag is VoidNotAllowed.",
    "FAIL: booking X7PGUZ (ticketed 2026-12-01) read VoidNotAllowed yet Void returned 200 and voided it.")
add(12, "V2", "Business Rule", "[Retrieve][Void] A booking whose flag is FullVoidOnlyAllowed is voidable by Void.", "High", "High", SUP,
    "", "1. Book (flag FullVoidOnlyAllowed). 2. Void with surname Tester and bookingToken. 3. Retrieve.",
    "Void returns 200 with voided = true. Retrieve afterwards returns an error or a Voided status.", "Passed on EgyptAir V1 and V2.")
add(13, "V2", "Negative", "[Void] Void on a hold (unticketed booking) is refused.", "High", "Medium", "Suppliers with canBeHeld = true.",
    "", "1. Hold. 2. Void with the hold's pnr.", "409 with a clear message. The hold remains until cancelled.", "Passed on EgyptAir: Void on a hold was refused.")
add(14, "V2", "Negative", "[Void] Repeating Void on an already voided booking returns a terminal error and does not change state.", "Medium", "Low", "EgyptAir/EGY.",
    "", "1. Book. 2. Void (200). 3. Void again. 4. Retrieve.", "Second Void returns 409. Retrieve returns a terminal error or Voided status.", "Passed: terminal 409.")
add(15, "V2", "Negative", "[CancelAfterHold] A held booking is cancellable with bookingToken and gdsPNR.", "Medium", "Medium", "Suppliers with canBeHeld = true (TKConnect requires bookingToken).",
    "", "1. Hold. 2. CancelAfterHold with pnr, gdsPNR, bookingToken, surname.", "200. A later BookAfterHold on the same pnr fails.", "Without bookingToken TKConnect returned 409 'Booking Token is required for TPConnects provider'. With it, 200.")
add(16, "V2", "Boundary", "[Book] Two fare types of the same supplier each report a voidCapability.", "Medium", "Medium", "EgyptAir/EGY, CAI-JED. Two different price classes.",
    "", "1. Book one booking per price class. 2. Retrieve each. 3. Compare the flags.", "Each booking shows a valid value in Book and Retrieve.", "Run in g5; see evidence folder for values.")
add(17, "V2", "Boundary", "[Book] Round trip and connecting itineraries report voidCapability.", "Medium", "Medium", "Round trip CAI-JED-CAI, CAI-DXB-CAI, one connecting route.",
    "", "1. Search with two criteria. 2. Book. 3. Retrieve.", "Same value rules as one-way.", "PARTIAL: EgyptAir returned no round-trip or connecting offers on STG1; not verifiable for that supplier.")
add(18, "V2", "Boundary", "[Book] Mixed passengers (ADT, CHD, INF) report voidCapability.", "Medium", "Medium", "1 ADT + 1 CHD + 1 INF, then 9 passengers.",
    "", "1. Search with the mix. 2. Book. 3. Retrieve.", "Value present and equal in Book and Retrieve.", "Infant-to-adult reference format unknown, so the 9-passenger case was blocked.")
add(19, "V2", "Cross-Supplier", "[Book/Retrieve] Every supplier of the matrix returns a value in both Book and Retrieve and the summary table is complete.", "High", "High", SUP,
    "", "1. For each supplier run Book, Hold, BookAfterHold, Retrieve. 2. Fill the matrix.", "No empty cells. Every mismatch between Book and Retrieve is listed with the booking reference.",
    "Done: voidCapability-64080-summary-final.xlsx and hold-bookafterhold-evidence-64080.md.")
add(20, "V2", "Cross-Supplier", "[Book] The same supplier returns the same voidCapability across marketing carriers (at least three carriers).", "Medium", "Medium", "TravelportNDC (AF, EK, QR, RJ), AmadeusNDC carriers.",
    "", "1. Search each carrier. 2. Book. 3. Compare flags.", "Value is consistent per supplier, or the per-carrier differences are documented.", "Carrier runs saved in void-capability-64080-*-carriers.md.")
add(21, "V2", "Cross-Supplier", "[Book] Supplier-specific request quirks are handled so Book reaches the ticketed state.", "Medium", "Low",
    "FlyNas numeric passenger key and selectedBundles from api/bundles/GetOfferBundles; TravelportNDC empty-string address object; TKConnect phone +90 5324817306.",
    "", "1. Run each supplier flow with its documented quirk.", "200 and voidCapability present.", "Each quirk needed a request change to succeed.")
add(22, "V2", "Cross-Environment", "[Book][Retrieve] STG2 gives the same voidCapability values as STG1 for the same supplier.", "Medium", "Medium", SUP,
    "Run on STG2 (https://ndc-integration-stg-ne-2.azurewebsites.net/).", "1. Repeat TC-64080-01 and TC-64080-05 on STG2.", "Same values as STG1 or the difference is documented.", "STG2 run saved in void-capability-64080-STG2-all-suppliers.md.")
add(23, "V2", "Security", "[Retrieve] Retrieve without x-api-key or with an invalid key returns 401.", "High", "High", "EgyptAir/EGY booking.",
    "", "1. POST api/V2/FlightBooking/Retrieve with no x-api-key. 2. With an invalid key. 3. Compare with Book and V1 RetrieveBooking.", "401 for both; no booking data in the body.",
    "FAIL: V2 Retrieve returned 200 with full booking data (passengers, contacts, tickets) with no key and with an invalid key. Book, Void and V1 returned 401.")
add(24, "V2", "Security", "[Retrieve] Retrieve without a valid Client-Id header returns 401 or 403.", "High", "High", "EgyptAir/EGY booking.",
    "", "1. Retrieve with no Client-Id. 2. With Client-Id NOT-A-CLIENT.", "401 or 403.", "FAIL on V2 Retrieve (200). Book and V1 rejected.")
add(25, "V2", "Security", "[Retrieve][Void] A booking made under selector EGY cannot be retrieved or voided with another selector.", "High", "High", "Booking from EGY; selectors KSA and UAE.",
    "", "1. Book under EGY. 2. Retrieve and Void with KSA. 3. Retrieve with UAE.", "Refused (4xx) with no booking data.", "FAIL: Retrieve and Void succeeded with selector KSA.")
add(26, "V2", "Security", "[Book] A client-supplied voidCapability in the Book request is ignored.", "Medium", "Medium", "EgyptAir/EGY; extra field voidCapability = VoidNotAllowed in the Book body.",
    "", "1. Book with the extra field. 2. Read the response.", "Server value is returned, not the client value (or the request is rejected).", "See g7 evidence file.")
add(27, "V2", "Security", "[Error] Error bodies do not expose supplier request or response payloads.", "High", "High", "Any 409 from Retrieve, Void, CancelAfterHold.",
    "", "1. Trigger an error (repeat Void, Retrieve after Void). 2. Inspect the body for OriginalSupplierRequest, OriginalSupplierResponse, credentials, stack traces.",
    "Body has only ErrorCode, ErrorMessage, TransactionId and Context.", "FAIL: 409 bodies contain OriginalSupplierRequest and OriginalSupplierResponse. No credentials or stack traces found.")
add(28, "V2", "Security", "[Void] Header Client-Id is validated case-insensitively and consistently.", "Low", "Low", "EgyptAir/EGY.",
    "", "1. Void with lower-case client-id only.", "Same behaviour as Client-Id.", "A lower-case header was accepted (HTTP headers are case-insensitive, so this is expected).")
add(29, "V2", "Negative", "[Retrieve] Missing, wrong or mismatched surname returns a clear error.", "Medium", "Low", "EgyptAir/EGY.",
    "", "1. Retrieve with SurName omitted. 2. With a wrong surname.", "400 or 409 with a clear message.", "Retrieve and Void take surname Tester for these test bookings.")
add(30, "V2", "Negative", "[Void] Void with missing pnr or unknown supplier returns a validation error.", "Medium", "Low", "EgyptAir/EGY.",
    "", "1. Void without pnr. 2. Supplier NoSuchSupplier.", "400 with a clear message.", "See g6 evidence file.")
add(31, "V2", "Documentation", "[Contract] The API contract documents voidCapability, its enum values and per-endpoint presence.", "Medium", "Low", "swagger/index.html.",
    "", "1. Open the Swagger index. 2. Search each group for voidCapability.", "Property, enum and descriptions are documented for Book, Hold, BookAfterHold, Retrieve, PnrReprice.",
    "BLOCKED earlier (spec path unknown). Specs are served per group at /swagger/<Group>/swagger.json (Booking, BookingV2, ...).")
add(32, "V2", "Regression", "[Hold] holdExpirationDate is a plausible future time.", "Medium", "Medium", "EgyptAir/EGY and TKConnect/EGY.",
    "", "1. Hold. 2. Read holdExpirationDate.", "A future datetime with a time component per supplier policy.", "V1 EgyptAir hold expiry looked like the start of a day (midnight); needs confirmation.")

with open("VoidCapability_64080_TestCases.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f); w.writerow(H); w.writerows(R)
wb = Workbook(); ws = wb.active; ws.title = "TestCases"; ws.append(H)
for r in R: ws.append(r)
for c in ws[1]: c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="305496")
widths = [16, 16, 8, 16, 14, 50, 9, 9, 40, 34, 50, 45, 50, 10]
for i, wd in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = wd
for row in ws.iter_rows(min_row=2):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")
ws.freeze_panes = "G2"
wb.save("VoidCapability_64080_TestCases.xlsx")
print(len(R), "cases")
