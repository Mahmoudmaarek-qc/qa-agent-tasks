# Verification Report – Bug 83722

## Verification Verdict: PASSED (Bug Resolved) – with caveats

The failing scenario is fixed on NWSTG3. Hold with a baggage ancillary now returns **200 and a PNR** for every combination the bug listed (bag only, meal + bag, meal + bag + seat), for both 1 ADT and 2 ADT / 2 CHD / 2 INF on the connecting route CAI-ATH-LHR. No `AncillaryRef ... is invalid for Journey ...` error and no `No PNR Printed` 409 occurred in any run. Regression cases also pass.

**Caveats (read before closing the ticket):**
1. **FareCheck returns 409 on NWSTG3.** `POST api/v2/Ancillary/FareCheck` returns `OperationNotSupported: "AegeanV21 does not exists"` for every Aegean scenario. The bug says FareCheck returned 200. This may be a different build or config on NWSTG3, or FareCheck was never supported for Aegean here. It does not block Hold, but it needs a decision (see Open Items).
2. **BookAndPay / ticketing was not verified.** The collections have no BookAndPay endpoint. `BookAfterHold` would issue a ticket, so I did not run it without authorization.
3. **No "before" run on a pre-fix build.** The "Before" column below comes from the work item text, not from a fresh reproduction.
4. **One transient failure.** The first S1 attempt returned 409 `NDC-INT-UNC-Z9999` "Socket recv timed out" from the supplier (correlation id `10de9e0e-41d3-4340-9a07-050e041b09be`). The repeat with the same scenario succeeded. The first search call to NWSTG3 also returned one 502 after about 55s, and the next attempt succeeded. I treat both as environment or supplier flakiness, not the bug. Their raw logs were overwritten by the reruns.

## Target Environment Metadata
| Field | Value |
|---|---|
| Bug ID | 83722 (title references 83672) – Aegean V21 [Hold][STG] AncillaryRef invalid for Journey |
| App Service | NWSTG3 (from `environments/app-services`) |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier | AegeanV21 (credentialsSelector EGY) |
| Route / date | CAI → ATH → LHR (arrives LGW in the offer), 2026-12-29. Direct regression: CAI → ATH |
| Run date | 2026-12-17 |
| Method | Node harness (`generated/verify-83722/`) that drives the `NDC Integrations Caching - V2` request flow. See Method below. |

## Comparison Summary (Before vs After)
| | Before (from work item) | After (NWSTG3, this run) |
|---|---|---|
| 1 ADT, bag / meal+bag / meal+bag+seat | Hold 409 "Error happened in Hold ,No PNR Printed" | Hold 200, PNR returned |
| 2/2/2, meal+bag(+seat) | Hold 400 BUSINESS_CONFLICT "AncillaryRef '...' is invalid for Journey '...'" | Hold 200, PNR returned |
| FareCheck | 200 | **409 OperationNotSupported** (differs, see caveat 1) |

## Results
| ID | Scenario | Route | FareCheck | Hold | PNR | Hold correlation id | Cancel |
|---|---|---|---|---|---|---|---|
| S1 | 1 ADT, bag only (BULK) | CAI-ATH-LHR | 409 | **200** | 9R9FCD | `63142091-7d8d-48cc-bcfe-8ef61eb6cd51` | 200 |
| S2 | 1 ADT, meal + bag | CAI-ATH-LHR | 409 | **200** | 9RA3F4 | `688c3e49-16db-4c58-a8a0-cc76bd897841` | 200 |
| S3 | 1 ADT, meal + bag + seat | CAI-ATH-LHR | 409 | **200** | 9R8SKJ | `f43d38ed-a490-46d1-bd23-45bc3ed0d4fc` | 200 |
| S5 | 2 ADT / 2 CHD / 2 INF, bag only | CAI-ATH-LHR | 409 | **200** | 9R9SL5 | `f4bd1b55-6151-4da2-8f9e-b851d4e686f6` | 200 |
| S6 | 2/2/2, meal + bag | CAI-ATH-LHR | 409 | **200** | 9R9IQ8 | `ebc7d820-7d6c-48a2-ad1f-495b4c939122` | 200 |
| S7 | 2/2/2, meal + bag + seat | CAI-ATH-LHR | 409 | **200** | 9R9CZC | `33cc2133-31ef-466e-97e5-51f42fb9b400` | 200 |
| R1 | Regression: 1 ADT, no ancillary | CAI-ATH-LHR | n/a | **200** | 9RAE8F | `09c42ec0-2b69-4016-8856-21973d5a87d0` | 200 |
| R2 | Regression: 1 ADT, seat only | CAI-ATH-LHR | n/a | **200** | 9RABQB | `2d68c7bb-e8f6-4b25-876e-1c0ede2a2028` | 200 |
| R3 | Regression: direct route CAI-ATH, bag | CAI-ATH | 409 | **200** | 9R946L | `bc2b7558-04fc-4751-8f22-cc09915efcb4` | 200 |

All holds were cancelled with `CancelAfterHold` (200 "Cancellation successful").

Notes on the 2/2/2 runs:
- Ancillaries were sent for the 4 non-infant passengers (T1–T4). Infants carry none.
- The first 2/2/2 meal+bag+seat attempt returned 400 `AEGEAN_INFANT_ADJACENT_SEATS_NOT_ALLOWED`. That is a valid supplier rule triggered by my seat choice (adjacent seats). It is not the bug. I reran with seats in different rows and it passed.
- The 2/2/2 seats used were 5C/8A, 6A/9C, 7A/10A, 8A/11A.

## Proof of Resolution (primary scenario S1: 1 ADT, bag only, BULK)

GetAncillary offered the bag under the journey key (correlation id `d096a07b-9a74-432a-8a37-de5dff75f340`):
```json
{
  "journeyKey": "FLT030017223fe34",
  "journeys": {
    "FLT030017223fe34": {
      "origin": "CAI",
      "destination": "LGW",
      "numberOfStops": 1,
      "segmentRefIds": [
        "DMS010017223fe34",
        "DMS020017223fe34"
      ]
    }
  },
  "baggageOffered": {
    "name": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
    "code": "SRVDEF2b00b2e23fe3b",
    "serviceCode": "BULK",
    "price": {
      "amount": 0,
      "currency": "EGP"
    },
    "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
    "availableCount": 1,
    "ancillaryCategory": "Baggage"
  }
}
```

Hold request (`POST api/V2/FlightBooking/Hold`, secrets are not part of the body; long ids abbreviated). The bag is sent under the same journey key:
```json
{
  "fareConfirmResponseId": "31da4622-f983-4a1b-93eb-0db5a25029ea",
  "SelectedOfferId": "S23E6550-B6F4-47A3-A44B-1&nbpQRTRGMkY5Nj…<61006 chars abbreviated>",
  "supplier": "AegeanV21",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {
    "T1": {
      "SetSegmentsAncillaries": {},
      "SetJourneysAncillaries": {
        "FLT030017223fe34": [
          {
            "AdditionalServiceCategory": "Baggage",
            "AncillaryCode": "SRVDEF2b00b2e23fe3b",
            "Quantity": "1"
          }
        ]
      }
    }
  }
}
```

Hold response – status **200**, correlation id `63142091-7d8d-48cc-bcfe-8ef61eb6cd51`:
```json
{
  "supplier": "AegeanV21",
  "pnr": "9R9FCD",
  "gdsPNR": "2AHDSZ",
  "bookingToken": "A3390YAHDSZA6",
  "voidCapability": "FullVoidOnlyAllowed",
  "holdExpirationDate": null,
  "passengersSelectedAncillaries": {
    "PAXFFBF1": {
      "segmentsSelectedAncillaries": {},
      "journyesSelectedAncillaries": {
        "FLT-FFBF1-FFBF2": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "EGP"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    }
  },
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT-FFBF1-FFBF2": {
      "origin": "CAI",
      "destination": "LGW",
      "numberOfStops": 1,
      "segmentRefIds": [
        "DMSFFBF1",
        "DMSFFBF2"
      ]
    }
  },
  "flightSegments": {
    "DMSFFBF1": {
      "origin": "CAI",
      "destination": "ATH",
      "departureDateTime": "2026-12-29T04:40:00",
      "arrivalDateTime": "2026-12-29T06:40:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 120,
      "operatingCarrierCode": "A3",
      "operatingFlightNumber": "931",
      "marketingCarrierCode": "A3",
      "marketingFlightNumber": "931",
      "equipment": "32Q, Airbus A321neo-LR-XLR Passenger"
    },
    "DMSFFBF2": {
      "origin": "ATH",
      "destination": "LGW",
      "departureDateTime": "2026-12-29T09:05:00",
      "arrivalDateTime": "2026-12-29T11:10:00",
      "departureTerminal": null,
      "arrivalTerminal": "S",
      "flightTime": 245,
      "operatingCarrierCode": "A3",
      "operatingFlightNumber": "606",
      "marketingCarrierCode": "A3",
      "marketingFlightNumber": "606",
      "equipment": "32Q, Airbus A321neo-LR-XLR Passenger"
    }
  },
  "priceClasses": {
    "PCL0200b3e23fe40": {
      "priceClassName": "Light",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "1 carry-on bag up to 8KG",
        "Before Departure Ticket Change with a fee",
        "Addittional charge  for change within 7 …<98 chars abbreviated>",
        "Rebooking Reissue same time: Instantly",
        "Non Refundable",
        "Security Fast Track if available",
        "A3 Gold FFN passenger and their companio…<156 chars abbreviated>"
      ]
    }
  },
  "baggageDetails": {
    "FLT-FFBF1-FFBF2_SGMFFBF1": {
      "carryOnBaggage": "Type: CarryOn | Weight: 8 KGM | Descript…<83 chars abbreviated>",
      "checkInBaggage": "Type: Checked | Description: CHECKED ALLOWANCE | Pieces: 0 Pieces"
    },
    "FLT-FFBF1-FFBF2_SGMFFBF2": {
      "carryOnBaggage": "Type: CarryOn | Weight: 8 KGM | Descript…<83 chars abbreviated>",
      "checkInBaggage": "Type: Checked | Description: CHECKED ALLOWANCE | Pieces: 0 Pieces"
    }
  },
  "passengersList": {
    "PAXFFBF1": {
      "title": "MR",
      "name": {
        "first": "ADAMA",
        "middle": "",
        "last": "TESTER"
      },
      "birthDate": "1990-01-28T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CI1",
      "travelDocument": {
        "name": {
          "first": "Adama",
          "middle": "",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:00:00",
        "documentNumber": "A2042846",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "1990-01-28T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": null,
      "age": 36
    }
  },
  "contacts": {
    "CI1": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "8",
        "countryDialingCode": null,
        "phoneNumber": "2001500153567"
      },
      "address": {
        "line1": null,
        "line2": null,
        "city": null,
        "countryCode": null
      }
    }
  },
  "selectedOffer": {
    "offerId": "A3390YAHDSZA6",
    "offerJourneys": [
      "FLT-FFBF1-FFBF2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAXFFBF1",
        "paxTotalAmount": {
          "amount": 16508.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "EGP"
            }
          },
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "EGP"
            }
          }
        ],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 3632.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 12876,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 350,
              "currency": "EGP"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 150,
              "currency": "EGP"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 109,
              "currency": "EGP"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 100,
              "currency": "EGP"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 15,
              "currency": "EGP"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 55,
              "currency": "EGP"
            }
          },
          {
            "code": "Q7",
            "amount": {
              "amount": 2,
              "currency": "EGP"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 1358,
              "currency": "EGP"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 108,
              "currency": "EGP"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 150,
              "currency": "EGP"
            }
          },
          {
            "code": "XL",
            "amount": {
              "amount": 10.8,
              "currency": "EGP"
            }
          },
          {
            "code": "WP",
            "amount": {
              "amount": 933,
              "currency": "EGP"
            }
          },
          {
            "code": "WQ",
            "amount": {
              "amount": 292,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "DMSFFBF1",
            "priceClassRefId": "PCL0200b3e23fe40",
            "baggageDetailsRefId": "FLT-FFBF1-FFBF2_SGMFFBF1",
            "cabinCode": "Economy",
            "rbd": "L"
          },
          {
            "segmentRefId": "DMSFFBF2",
            "priceClassRefId": "PCL0200b3e23fe40",
            "baggageDetailsRefId": "FLT-FFBF1-FFBF2_SGMFFBF2",
            "cabinCode": "Economy",
            "rbd": "L"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAncillariesAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalPassengersAncillaries": [
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "EGP"
          }
        },
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "EGP"
          }
        }
      ],
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 16508.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 3632.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 12876,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 350,
            "currency": "EGP"
          }
        },
        {
          "code": "EG",
          "amount": {
            "amount": 150,
            "currency": "EGP"
          }
        },
        {
          "code": "EQ",
          "amount": {
            "amount": 109,
            "currency": "EGP"
          }
        },
        {
          "code": "JK",
          "amount": {
            "amount": 100,
            "currency": "EGP"
          }
        },
        {
          "code": "O2",
          "amount": {
            "amount": 15,
            "currency": "EGP"
          }
        },
        {
          "code": "O9",
          "amount": {
            "amount": 55,
            "currency": "EGP"
          }
        },
        {
          "code": "Q7",
          "amount": {
            "amount": 2,
            "currency": "EGP"
          }
        },
        {
          "code": "QH",
          "amount": {
            "amount": 1358,
            "currency": "EGP"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 108,
            "currency": "EGP"
          }
        },
        {
          "code": "XK",
          "amount": {
            "amount": 150,
            "currency": "EGP"
          }
        },
        {
          "code": "XL",
          "amount": {
            "amount": 10.8,
            "currency": "EGP"
          }
        },
        {
          "code": "WP",
          "amount": {
            "amount": 933,
            "currency": "EGP"
          }
        },
        {
          "code": "WQ",
          "amount": {
            "amount": 292,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "UnKnown",
    "isDealCodeApplied": null,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": ""
  },
  "isBspCommissionApplied": false,
  "diRemarks": [],
  "emdTickets": {}
}
```

FareCheck for the same selection – status 409, correlation id `4318a225-e226-412e-a4bc-f794ea49ed8a`:
```json
{
  "Status": 409,
  "TransactionId": "4318a225-e226-412e-a4bc-f794ea49ed8a",
  "ErrorCode": "OperationNotSupported",
  "ErrorMessage": "This action is not currently supported by the selected supplier.",
  "Context": [
    {
      "Name": "OperationNotSupported",
      "Value": "AegeanV21 does not exists"
    }
  ]
}
```

CancelAfterHold response (cleanup):
```json
{
  "cancelled": true,
  "message": "Cancellation successful.",
  "passengersCancelledAncillaries": {}
}
```

Journey key sent in Hold: `FLT030017223fe34`. It is the journey key from GetAncillary for that search: **true**.

Full sanitized request/response logs for all scenarios: `generated/verify-raw-83722.json` (API key redacted; verified not present).

## Method
- Each scenario runs Search → FareConfirm → AddPassengerDetails → GetAncillary → (FareCheck) → (SeatMap) → Hold → CancelAfterHold against NWSTG3 with Supplier `AegeanV21`. Journey and ancillary keys are taken from each fresh GetAncillary response, because they change per search.
- Headers: `x-api-key` (taken from the user's `NDC Integrations Caching - V2` collection variable, not printed) and `Client-Id: NDC-Core`.
- Passenger data is synthetic test data.
- **Deviation from the skill template:** I did not create `verify-83722.postman_collection.json` or run Newman, because the keys must be read dynamically from each response. The harness scripts are in `generated/verify-83722/` (`lib.js`, `flow.js`, `scenario.js`). Run one scenario with `node generated/verify-83722/scenario.js bag1` (others: mealbag1, mealbagseat1, bag222, mealbag222, mealbagseat222, noanc1, seatonly1, direct_bag1). Note that `lib.js` reads the API key from a hard-coded Downloads collection path.

## Open Items
- Is FareCheck expected to work for AegeanV21 on NWSTG3? The bug says 200, this run gives 409.
- BookAndPay/BookAfterHold with a bag not verified. Needs confirmation that ticketing on the STG supplier sandbox is allowed, and the endpoint name for BookAndPay.
- No fix description or fixed build number was available (the Azure DevOps MCP server did not connect and comments are not fetched). The verdict is behavioral only.
- Each scenario was run once, except S1, which was run twice because of the supplier timeout. Repeat for confidence if the supplier timeout recurs.
