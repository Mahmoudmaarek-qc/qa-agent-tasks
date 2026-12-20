import openpyxl, collections
from openpyxl.styles import Font, PatternFill, Alignment
SRC="../VoidCapability_64080_TestCases.xlsx"; OUT="../VoidCapability_64080_TestCases_Flyadeal_STGDev_Executed_v2_Bundle.xlsx"
NOH="Not Applicable: all 10 offers returned canBeHeld = false, so Hold is not offered for this supplier on STG-Dev."
NOV="Void is not supported for Flyadeal: Void and CancelAfterHold return 409 OperationNotSupported ('Flyadeal does not exists')."
NOH="Not Applicable: all 10 offers returned canBeHeld = false, so Hold is not offered for this supplier on STG-Dev."
NOV="Void is not supported for Flyadeal: Void and CancelAfterHold return 409 OperationNotSupported ('Flyadeal does not exists')."
B="Bundle selected first: api/v2/Bundles/GetOfferBundles (responseId = FareConfirm id) returned FLY, FLYM (FlyMax) and FLYP; the first bundle FLY was sent in selectedBundles of Book. "
M={
1:("Pass",B+"Book 200, voidCapability present, string, VoidNotAllowed (PNR I2WP5V)."),
2:("Pass",B+"V1 Book and V2 Book both returned VoidNotAllowed (V1 PNR B1UWKY)."),
3:("Not Applicable",NOH),4:("Not Applicable",NOH),
5:("Pass","Book VoidNotAllowed, Retrieve 200 VoidNotAllowed (I2WP5V)."),
6:("Pass","V1 Book VoidNotAllowed, V1 RetrieveBooking 200 VoidNotAllowed (B1UWKY)."),
7:("Not Applicable",NOH),
8:("Partial","PnrReprice on a booked (non-hold) PNR returns 409 'Flyadeal does not exists' (not supported), so the voidCapability value of PnrReprice cannot be compared."),
9:("Pass","Five Retrieves in under a minute all returned VoidNotAllowed."),
10:("Partial","D+1 booking T77VKM (departs 2026-12-15) was VoidNotAllowed at Book, at Retrieve and on a re-read about 35 seconds later; Void refused (409). No flip seen, but the check ran for under a minute, not 13+ minutes."),
11:("Pass","Flag VoidNotAllowed and Void refused (409 OperationNotSupported). Consistent. "+"The wording 'does not exists' is misleading."),
12:("Not Applicable","The flag is never FullVoidOnlyAllowed for this supplier, so there is no voidable case."),
13:("Not Applicable",NOH),14:("Not Applicable",NOV),
15:("Not Applicable",NOH+" CancelAfterHold on a fake PNR returns 409 'Flyadeal does not exists'."),
16:("Partial","Search returns one price class ('Depends on bundle choice.'); that offer booked (GEGDMR) with Book and Retrieve VoidNotAllowed. Only bundle FLY was booked, not FLYM or FLYP."),
17:("Pass","Round trip booked (A5YN7M): Book and Retrieve VoidNotAllowed."),
18:("Pass","1 ADT + 1 CHD + 1 INF booked with parentPaxRefId on the infant (HD55QH): Book and Retrieve VoidNotAllowed."),
19:("Partial","Only Flyadeal in this run, and Void is unsupported, so the matrix is incomplete. No ticketed value other than VoidNotAllowed was seen."),
20:("Not Applicable","One carrier (F3) offered; the case needs at least three."),
21:("Pass","Book reached Booked with the standard flow plus one extra step: Flyadeal offers require a bundle (isBundleRequired = true), so GetOfferBundles must be called and a bundle sent in selectedBundles. A V1 Book works the same way."),
22:("Not Applicable","This run was on STG-Dev only."),
23:("Pass","V2 Retrieve with no x-api-key and with an invalid key: 401, no booking data. Control request 200."),
24:("Pass","No Client-Id: 401. Invalid Client-Id: 401. A lower-case client-id header is accepted, as expected."),
25:("Partial","Retrieve of an EGY booking with selector UAE returned 200 with the booking (UAE is also an active Flyadeal selector on STG-Dev); with KSA it returned a 500 ServerError (no data, but an unhandled error). Owner to confirm whether UAE and EGY share one supplier account."),
26:("Pass","Book with an extra voidCapability FullVoidOnlyAllowed returned VoidNotAllowed. The client value is ignored."),
27:("Fail","In the earlier STG-Dev Flyadeal run, a V2 Retrieve of a non-existent PNR returned 409 with OriginalSupplierRequest and OriginalSupplierResponse in the body (ev-Flyadeal/extra.json). In this run the error bodies checked (Void, PnrReprice) had none."),
28:("Pass","Lower-case client-id header and no Client-Id: 200, same as Client-Id."),
29:("Fail","Retrieve with no SurName: 200 with the full booking. Retrieve with a wrong surname: 200 with the full booking. Expected a clear 400/409."),
30:("Partial","Unknown supplier: 400 binding error (technical text). Void with no pnr or a fake pnr: 409 'Flyadeal does not exists', not a validation error."),
31:("Pass","Swagger groups Booking and BookingV2 document voidCapability on the Book, Hold, Retrieve and BookAfterHold responses, referencing the VoidCapability enum."),
32:("Not Applicable",NOH),
}
wb=openpyxl.load_workbook(SRC); ws=wb.active; base=ws.max_column
for i,h in enumerate(["Executed On","Environment","Flyadeal (selector EGY) Status","Flyadeal Actual Result","Evidence"]): ws.cell(1,base+1+i,h)
fill={"Pass":"C6EFCE","Fail":"FFC7CE","Partial":"FFEB9C","Blocked":"F8CBAD","Not Run":"D9D9D9","Not Applicable":"EDEDED"}
for r in range(2,ws.max_row+1):
    n=int(ws.cell(r,1).value.split("-")[-1]); st,ac=M[n]
    for i,v in enumerate(["2026-12-14","STG-Dev https://ndc-supplier-integration.azurewebsites.net/",st,ac,"generated/dev-run-64080/ev-Flyadeal-bundle/ (all.json, all-calls.json); run-Flyadeal-bundle.log; TC-27 also ev-Flyadeal/extra.json"]):
        c=ws.cell(r,base+1+i,v); c.alignment=Alignment(wrap_text=True,vertical="top")
        if v in fill: c.fill=PatternFill("solid",fgColor=fill[v]); c.font=Font(bold=True)
for c in ws[1][base:]: c.font=Font(bold=True,color="FFFFFF"); c.fill=PatternFill("solid",fgColor="305496")
for i,w in enumerate([12,40,14,70,40]): ws.column_dimensions[openpyxl.utils.get_column_letter(base+1+i)].width=w
print(dict(collections.Counter(v[0] for v in M.values())))
wb.save(OUT); print("saved",OUT)
