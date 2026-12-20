import openpyxl, collections
from openpyxl.styles import Font, PatternFill, Alignment
SRC="../VoidCapability_64080_TestCases.xlsx"; OUT="../VoidCapability_64080_TestCases_Flyadeal_STGDev_Executed.xlsx"
BLK="Blocked: no booking can be created for Flyadeal on STG-Dev. Offers require a selected bundle (isBundleRequired = true); GetOfferBundles returns 400 'Failed to deserialize the selected offer' for every id combination tried (FareConfirm, search and AddPassenger ids; selectors EGY and UAE); Book rejects guessed bundle codes with 409 'Please select correct combinations'; GetAncillary returns 500."
NOH="Not Applicable: all 10 offers returned canBeHeld = false, so Hold is not offered for this supplier on STG-Dev."
NOV="Void is not supported for Flyadeal: Void and CancelAfterHold return 409 OperationNotSupported ('Flyadeal does not exists')."
M={
1:("Blocked",BLK),2:("Blocked",BLK),3:("Not Applicable",NOH),4:("Not Applicable",NOH),5:("Blocked",BLK),6:("Blocked",BLK),7:("Not Applicable",NOH),
8:("Blocked",BLK),9:("Blocked",BLK),10:("Blocked",BLK),11:("Blocked",BLK+" Void on a fake PNR returns 409 OperationNotSupported, so the flag-versus-Void pair cannot be checked."),
12:("Blocked",BLK),13:("Not Applicable",NOH),14:("Not Applicable",NOV),15:("Not Applicable",NOH+" CancelAfterHold on a fake PNR returns 409 'Flyadeal does not exists'."),
16:("Blocked",BLK+" Search returns a single price class, 'Depends on bundle choice.'"),17:("Blocked",BLK),18:("Blocked",BLK),
19:("Partial","One supplier in this pass and no ticketed value could be recorded."),
20:("Not Applicable","One carrier (F3) offered; the case needs at least three."),
21:("Blocked",BLK+" The bundle quirk is exactly what stops Book."),
22:("Not Applicable","This run was on STG-Dev only."),
23:("Partial","Tested with a fake PNR (no booking exists): no x-api-key and an invalid key both return 401 'Invalid authorization header'; the control call reaches the supplier (409). Booking-data disclosure could not be checked."),
24:("Partial","Fake PNR: no Client-Id and an invalid Client-Id both return 401; the control call reaches the supplier. Disclosure could not be checked."),
25:("Blocked",BLK),
26:("Blocked",BLK),
27:("Fail","V2 Retrieve with a non-existent PNR returns 409 'The identifier recordLocator ... is invalid', and the error body contains OriginalSupplierRequest and OriginalSupplierResponse (supplier payloads exposed). The other 16 error bodies from the main run, and the Void errors, had none."),
28:("Pass","A lower-case client-id header (no Client-Id) behaves the same as Client-Id: both reach the supplier and return the same 409 (fake PNR)."),
29:("Blocked",BLK),
30:("Partial","Unknown supplier: 400 binding error (technical text). Void with no pnr or a fake pnr: 409 'Flyadeal does not exists', not a validation error."),
31:("Pass","Swagger groups Booking and BookingV2 document voidCapability on the Book, Hold, Retrieve and BookAfterHold responses, referencing the VoidCapability enum (None, PartialVoidAllowed, FullVoidOnlyAllowed, VoidNotAllowed)."),
32:("Not Applicable",NOH),
}
wb=openpyxl.load_workbook(SRC); ws=wb.active; base=ws.max_column
for i,h in enumerate(["Executed On","Environment","Flyadeal (selector EGY) Status","Flyadeal Actual Result","Evidence"]): ws.cell(1,base+1+i,h)
fill={"Pass":"C6EFCE","Fail":"FFC7CE","Partial":"FFEB9C","Blocked":"F8CBAD","Not Run":"D9D9D9","Not Applicable":"EDEDED"}
for r in range(2,ws.max_row+1):
    n=int(ws.cell(r,1).value.split("-")[-1]); st,ac=M[n]
    for i,v in enumerate(["2026-12-14","STG-Dev https://ndc-supplier-integration.azurewebsites.net/",st,ac,"generated/dev-run-64080/ev-Flyadeal/ (all.json, all-calls.json, extra.json); run-Flyadeal.log"]):
        c=ws.cell(r,base+1+i,v); c.alignment=Alignment(wrap_text=True,vertical="top")
        if v in fill: c.fill=PatternFill("solid",fgColor=fill[v]); c.font=Font(bold=True)
for c in ws[1][base:]: c.font=Font(bold=True,color="FFFFFF"); c.fill=PatternFill("solid",fgColor="305496")
for i,w in enumerate([12,40,14,70,40]): ws.column_dimensions[openpyxl.utils.get_column_letter(base+1+i)].width=w
print(dict(collections.Counter(v[0] for v in M.values())))
wb.save(OUT); print("saved",OUT)
