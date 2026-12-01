# voidCapability Check on STG 2 – Work Item 64080, all suppliers used for this task

| | |
|---|---|
| Environment | STG 2 https://ndc-integration-stg-ne-2.azurewebsites.net/ |
| Selector | EGY (assumed for every supplier) |
| Date | 2026-12-01 |
| Method | direct HTTP calls from Node (not Newman); Search → FareConfirm → AddPassengerDetails → Book → Retrieve (with SurName "Tester"); 1 ADT; CAI-JED (TKConnect CAI-IST, TravelportNDC CAI-DXB), 2026-12-29 |
| Scope | The six suppliers checked so far for this task, not every supplier in the collection |

## Summary Table
| Supplier | Book HTTP | Book voidCapability | Retrieve HTTP | Retrieve voidCapability | Result | PNR |
|---|---|---|---|---|---|---|
| EgyptAir | 200 | FullVoidOnlyAllowed | 200 | None | **MISMATCH** | X7Z9SD |
| AirCairo | 200 | FullVoidOnlyAllowed | 200 | None | **MISMATCH** | 73UH74 |
| Amadeus | 200 | None | 200 | None | **Consistent** | 73UNAD |
| AmadeusNDC | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed | **Consistent** | 73VFLC |
| TKConnect | 200 | None | 200 | FullVoidOnlyAllowed | **MISMATCH** | SGWLMN |
| TravelportNDC | 409 | n/a | - | n/a | **Book failed** | - |

Same suppliers on STG 1 (earlier today): TravelportNDC None/None (Hold, Retrieve), TKConnect None/None, Amadeus None/None, AmadeusNDC Full/Full, EgyptAir Full/None, AirCairo Full/None. (Full = FullVoidOnlyAllowed.)

## Findings
1. **EgyptAir and AirCairo: Book "FullVoidOnlyAllowed", Retrieve "None"** — same on STG 2 as on STG 1, repeated (EgyptAir has now shown it three times across both environments, AirCairo twice).
2. **TKConnect on STG 2: the mismatch goes the other way** — Book "None", Retrieve "FullVoidOnlyAllowed". On STG 1 TKConnect returned None/None, so TKConnect differs between STG 1 and STG 2. Not explained; may be a different build on STG 2 or supplier-side data.
3. **Amadeus: None/None** on both environments. **AmadeusNDC: Full/Full** on both.
4. **TravelportNDC: Book fails** on STG 2 with the same QR travel-document error as STG 1 (known problem, unrelated to void). The failed Book left an unpaid hold (gdsPNR JJ7NQC). No voidCapability comparison possible.
5. Which value is correct for any supplier is still unconfirmed (Void not called).

## Run notes and side effects
- First AmadeusNDC search on STG 2 returned 0 offers (transient); a rerun worked. I then ran AmadeusNDC twice more by mistake (dates 2026-12-29 and 2027-01-15), so three AmadeusNDC bookings exist on STG 2 from this round: PNRs 73V9PG and 73VFLC are the last two, the first attempt had no offers. Only the last run (2027-01-15, PNR 73VFLC) is kept in the log; both gave Full/Full.
- Bookings are Booked/ticketed on staging and were not voided or cancelled.
- Phone +90 5324817306 used (TKConnect rejects the template number).
- API key is not in this file or the logs (checked).

## Appendix: full Book and Retrieve JSON per supplier

## EgyptAir
Book HTTP 200 at 2026-12-01T12:11:24.352Z

### Book response
```json
{
  "supplier": "EgyptAir",
  "pnr": "X7Z9SD",
  "gdsPNR": "",
  "bookingToken": "X7Z9SD&k7ZUUEM2MDQzNjE1ODI2M0QxMTIyMDI2wNkkY2RmMDliZmUtN2YyNS00YmY0LWE2ZjUtNTY3MmMyYjJjNjJm",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T00:00:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "772453756416",
      "carrierCode": "MS"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "SEG1"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-29T02:30:00",
      "arrivalDateTime": "2026-12-29T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "BASIC": {
      "priceClassName": "ECONOMY BEST BUY",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "25%-50% (for international flights), 150-250 MILES (for domestic flights) AWARD_ACCRUAL",
        "not allowed AWARD_UPGRADE",
        "Charge will apply or not refundable CANCEL_AFTERDEPARTURE",
        "Charge will apply or not refundable CANCEL_BEFOREDEPARTURE",
        "Charge will apply or not refundable CANCEL_NOSHOWFIRST",
        "Charge will apply or not refundable CANCEL_NOSHOWSUBSEQUENT",
        "Charge will apply CHANGE_AFTERDEPARTURE",
        "Charge will apply CHANGE_BEFOREDEPARTURE",
        "Not included LOUNGEACCESS",
        "Not included PRIORITY_BOARDING",
        "Not included PRIORITY_CHECKIN",
        "Charge will apply SEATSELECTION",
        "Checked | 1 Piece(s) | CheckedBag BAGGAGEALLOWANCE_CHECKED"
      ]
    }
  },
  "baggageDetails": {
    "FBA1": {
      "carryOnBaggage": "Check with the airline.",
      "checkInBaggage": "Checked | 1 Piece(s)"
    }
  },
  "passengersList": {
    "PAX2": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CTCPAX2_1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": null,
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": null,
        "documentNumber": "P9143051",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": 36
    }
  },
  "contacts": {
    "CTCPAX2_1": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "MOBILE,MOBILE",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": null,
        "line2": null,
        "city": "",
        "countryCode": ""
      }
    }
  },
  "selectedOffer": {
    "offerId": "d622eb45-9dcb-4f02-bf10-4d601bb3a59d",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 8906,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 7248,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 1658,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 1776,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3286,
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
              "amount": 110,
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
              "amount": 1367,
              "currency": "EGP"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 109,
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
              "amount": 11,
              "currency": "EGP"
            }
          },
          {
            "code": "E3",
            "amount": {
              "amount": 117,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "BASIC",
            "baggageDetailsRefId": "FBA1",
            "cabinCode": "ECONOMY",
            "rbd": "T"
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
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 8906,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 7248,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 1658,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 1776,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3286,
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
            "amount": 110,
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
            "amount": 1367,
            "currency": "EGP"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 109,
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
            "amount": 11,
            "currency": "EGP"
          }
        },
        {
          "code": "E3",
          "amount": {
            "amount": 117,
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
  "emdTickets": null
}
```

### Retrieve response
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "EgyptAir",
  "pnr": "X7Z9SD",
  "gdsPNR": "",
  "bookingToken": "TPC60436158263D1122026",
  "voidCapability": "None",
  "creationDate": "2026-12-01T00:00:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "772453756416",
      "carrierCode": "MS"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "SEG1"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-29T02:30:00",
      "arrivalDateTime": "2026-12-29T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "BASIC": {
      "priceClassName": "ECONOMY BEST BUY",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "FBA1": {
      "carryOnBaggage": "Check with the airline.",
      "checkInBaggage": "Checked | 1 Piece(s)"
    }
  },
  "passengersList": {
    "PAX2": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CTCPAX2_1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": null,
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "0001-01-01T00:00:00",
        "documentNumber": "P9143051",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": 36
    }
  },
  "contacts": {
    "CTCPAX2_1": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "MOBILE,MOBILE",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": null,
        "line2": null,
        "city": "",
        "countryCode": ""
      }
    }
  },
  "selectedOffer": {
    "offerId": "fb505b32-bca2-4a2e-9b2c-e67e2e5a1ec6",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 8906,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 7248,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 1658,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 1776,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3286,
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
              "amount": 110,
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
              "amount": 1367,
              "currency": "EGP"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 109,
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
              "amount": 11,
              "currency": "EGP"
            }
          },
          {
            "code": "E3",
            "amount": {
              "amount": 117,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "BASIC",
            "baggageDetailsRefId": "FBA1",
            "cabinCode": "ECONOMY",
            "rbd": "T"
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
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 8906,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 7248,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 1658,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 1776,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3286,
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
            "amount": 110,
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
            "amount": 1367,
            "currency": "EGP"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 109,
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
            "amount": 11,
            "currency": "EGP"
          }
        },
        {
          "code": "E3",
          "amount": {
            "amount": 117,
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
  "diRemarks": []
}
```

## AirCairo
Book HTTP 200 at 2026-12-01T12:11:52.496Z

### Book response
```json
{
  "supplier": "AirCairo",
  "pnr": "73UH74",
  "gdsPNR": "",
  "bookingToken": "73UH74&k7ZUUEM2MDI5NzE1ODI2NEQxMTIyMDI2wNkkYjkzOGFmZTItMzRmZi00OWJhLTlmOTEtYWNkZDBhZmIwNmQx",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T00:00:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408218798",
      "carrierCode": "SM"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "SEG1"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-29T22:40:00",
      "arrivalDateTime": "2026-12-30T01:45:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 185,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "479",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "479",
      "equipment": "320"
    }
  },
  "priceClasses": {
    "PROMO": {
      "priceClassName": "PROMOTION",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "50 USD CANCEL_AFTERDEPARTURE",
        "50 USD CANCEL_BEFOREDEPARTURE",
        "40 USD CHANGE_BEFOREDEPARTURE",
        "60 USD CHANGE_NOSHOWFIRST",
        "FEES APPLY SEATSELECTION",
        "CarryOn | 1 HANDBAG 7Kg BAGGAGEALLOWANCE_CARRYON",
        "Checked | 30 Kilogram | CheckedBag BAGGAGEALLOWANCE_CHECKED"
      ]
    }
  },
  "baggageDetails": {
    "FBA1": {
      "carryOnBaggage": "CarryOn | 1 Piece(s) | 7 KG | HANDBAG",
      "checkInBaggage": "Checked | 30 Kilogram"
    }
  },
  "passengersList": {
    "PAX2": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CTCPAX2_1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": null,
        "expirationDate": null,
        "issuanceDate": null,
        "documentNumber": "P9125695",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": ""
      },
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": 36
    }
  },
  "contacts": {
    "CTCPAX2_1": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "MOBILE",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": null,
        "line2": null,
        "city": "",
        "countryCode": ""
      }
    }
  },
  "selectedOffer": {
    "offerId": "3a2a6ce6-b683-48f1-a22f-0c9f26ab4a97",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 8882.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 4582.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4300,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 126,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 2413,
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
              "amount": 101,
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
              "amount": 51,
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
              "amount": 1257,
              "currency": "EGP"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 100,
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
            "code": "E3",
            "amount": {
              "amount": 107,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "PROMO",
            "baggageDetailsRefId": "FBA1",
            "cabinCode": "ECONOMY",
            "rbd": "S"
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
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": ""
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 8882.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 4582.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4300,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 126,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 2413,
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
            "amount": 101,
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
            "amount": 51,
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
            "amount": 1257,
            "currency": "EGP"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 100,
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
          "code": "E3",
          "amount": {
            "amount": 107,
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
  "emdTickets": null
}
```

### Retrieve response
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "AirCairo",
  "pnr": "73UH74",
  "gdsPNR": "",
  "bookingToken": "TPC60297158264D1122026",
  "voidCapability": "None",
  "creationDate": "2026-12-01T00:00:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408218798",
      "carrierCode": "SM"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "SEG1"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-29T22:40:00",
      "arrivalDateTime": "2026-12-30T01:45:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 185,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "479",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "479",
      "equipment": "320"
    }
  },
  "priceClasses": {
    "PROMO": {
      "priceClassName": "PROMOTION",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "FBA1": {
      "carryOnBaggage": "CarryOn | 1 Piece(s) | 7 KG | HANDBAG",
      "checkInBaggage": "Checked | 30 Kilogram"
    }
  },
  "passengersList": {
    "PAX2": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CTCPAX2_1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": null,
        "expirationDate": null,
        "issuanceDate": null,
        "documentNumber": "P9125695",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": ""
      },
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": 36
    }
  },
  "contacts": {
    "CTCPAX2_1": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "MOBILE",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": null,
        "line2": null,
        "city": "",
        "countryCode": ""
      }
    }
  },
  "selectedOffer": {
    "offerId": "7af4d96c-12fc-45fb-b1b7-4bcb7dec48bb",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 8882.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 4582.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4300,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 126,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 2413,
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
              "amount": 101,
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
              "amount": 51,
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
              "amount": 1257,
              "currency": "EGP"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 100,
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
            "code": "E3",
            "amount": {
              "amount": 107,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "PROMO",
            "baggageDetailsRefId": "FBA1",
            "cabinCode": "ECONOMY",
            "rbd": "S"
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
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": ""
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 8882.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 4582.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4300,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 126,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 2413,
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
            "amount": 101,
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
            "amount": 51,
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
            "amount": 1257,
            "currency": "EGP"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 100,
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
          "code": "E3",
          "amount": {
            "amount": 107,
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
  "diRemarks": []
}
```

## Amadeus
Book HTTP 200 at 2026-12-01T12:13:01.462Z

### Book response
```json
{
  "supplier": "Amadeus",
  "pnr": "73UNAD",
  "gdsPNR": "73UNAD",
  "bookingToken": "73UNAD&yAInY9IAAALF+AaVga4xLSB1bml0cyhiYWdzKZKvMSAQABsgIAD2KZSjVVNEoJGYpzc4MTcuODCnNDUzOC4wMAGckpGiVkGRkqcxMDk0LjAwo0VHUJKRolRSkZKmMTUwEgAgR08SABcxEgAgREMSABcwEgB2U0+RkqUxNTUAaENBkZKlNREAVkKRkqQyIQAgRUJ7ADczNjcTAAJXABc5EgAQTWkACI0AIFRJaQA0MC44sAAgU0UjABQxRwDwEJeSkZOjUEVOo1dFQ6IxQZGuTk9OLVJFRlVOREFCTEUeADRMVEQeAPQIsSAtIERBVEUgT0YgT1JJR0lOkpGToTAfAPEh2TpGQVJFIEZBTUlMSUVTOiAgICAoRU5URVIgRlFGbiBGT1IgREVUQUlMUywgRlhZEQB5VVBTRUxMKUkAFrlIAOBZOkZDMToxOk5CQVNJQ5EABnAA+gm4VElDS0VUIFNUT0NLIFJFU1RSSUNUSU+WALmqQkcgQ1hSOiBTVmUA8RnZO1BSSUNFRCBXSVRIIFZBTElEQVRJTkcgQ0FSUklFUiBTViAtIFJFJgDwOyBJRiBESUZGRVJFTlQgVkORk5GUo1ZMT6VURUdCNMCjQURUkZWhMaEwwqFOwJGSwJGUoVbAwJGhTZGTolBBoTLDkZGRkZGSolNUJQDwIK1Ob3RSZWZ1bmRhYmxlkZSlQUxQSEGmVEVTVEVSqE1vaGFtbWVkokVH1v9rMvgA",
  "voidCapability": "None",
  "creationDate": "2026-12-01T12:12:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX-TESTER|P9199728": {
      "ticketStatus": "Booked",
      "ticketNumber": "0654831016625",
      "carrierCode": "SV"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "9542872a-e3d1-4a8e-b968-5320e808040b": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "CAI_JED_386_291226"
      ]
    }
  },
  "flightSegments": {
    "CAI_JED_386_291226": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-29T01:00:00",
      "arrivalDateTime": "2026-12-29T04:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "386",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "386",
      "equipment": "330"
    }
  },
  "priceClasses": {
    "VLOTEGB4-ADT": {
      "priceClassName": "VLOTEGB4",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "NON-REFUNDABLE",
        " - DATE OF ORIGIN",
        "FARE FAMILIES:    (ENTER FQFn FOR DETAILS, FXY FOR UPSELL)",
        "FARE FAMILY:FC1:1:NBASICE",
        "TICKET STOCK RESTRICTION",
        "BG CXR: SV",
        "PRICED WITH VALIDATING CARRIER SV - REPRICE IF DIFFERENT VC"
      ]
    }
  },
  "baggageDetails": {
    "1- units(bags)": {
      "carryOnBaggage": "1  units(bags) ",
      "checkInBaggage": "1- units(bags)"
    }
  },
  "passengersList": {
    "PAX-TESTER|P9199728": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "2",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42",
        "documentNumber": "P9199728",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 36
    }
  },
  "contacts": {
    "2": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "PERSONAL",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": "AL MAJAZ, SHARJAH",
        "line2": "BUILDING 3, APT 15",
        "city": "SHARJAH",
        "countryCode": "AE"
      }
    }
  },
  "selectedOffer": {
    "offerId": "bf0d7d07-3273-4085-965d-f75e583b0141",
    "offerJourneys": [
      "9542872a-e3d1-4a8e-b968-5320e808040b"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX-TESTER|P9199728",
        "paxTotalAmount": {
          "amount": 7817.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 3279.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4538,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "VA",
            "amount": {
              "amount": 1094,
              "currency": "EGP"
            }
          },
          {
            "code": "TR",
            "amount": {
              "amount": 150,
              "currency": "EGP"
            }
          },
          {
            "code": "GO",
            "amount": {
              "amount": 110,
              "currency": "EGP"
            }
          },
          {
            "code": "DC",
            "amount": {
              "amount": 100,
              "currency": "EGP"
            }
          },
          {
            "code": "SO",
            "amount": {
              "amount": 15,
              "currency": "EGP"
            }
          },
          {
            "code": "CA",
            "amount": {
              "amount": 55,
              "currency": "EGP"
            }
          },
          {
            "code": "CB",
            "amount": {
              "amount": 2,
              "currency": "EGP"
            }
          },
          {
            "code": "EB",
            "amount": {
              "amount": 1367,
              "currency": "EGP"
            }
          },
          {
            "code": "EC",
            "amount": {
              "amount": 109,
              "currency": "EGP"
            }
          },
          {
            "code": "EM",
            "amount": {
              "amount": 150,
              "currency": "EGP"
            }
          },
          {
            "code": "TI",
            "amount": {
              "amount": 10.8,
              "currency": "EGP"
            }
          },
          {
            "code": "SE",
            "amount": {
              "amount": 117,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI_JED_386_291226",
            "priceClassRefId": "VLOTEGB4-ADT",
            "baggageDetailsRefId": "1- units(bags)",
            "cabinCode": "Economy",
            "rbd": "V"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAncillariesAmount": {
        "amount": 0,
        "currency": null
      },
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 7817.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 3279.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4538,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "VA",
          "amount": {
            "amount": 1094,
            "currency": "EGP"
          }
        },
        {
          "code": "TR",
          "amount": {
            "amount": 150,
            "currency": "EGP"
          }
        },
        {
          "code": "GO",
          "amount": {
            "amount": 110,
            "currency": "EGP"
          }
        },
        {
          "code": "DC",
          "amount": {
            "amount": 100,
            "currency": "EGP"
          }
        },
        {
          "code": "SO",
          "amount": {
            "amount": 15,
            "currency": "EGP"
          }
        },
        {
          "code": "CA",
          "amount": {
            "amount": 55,
            "currency": "EGP"
          }
        },
        {
          "code": "CB",
          "amount": {
            "amount": 2,
            "currency": "EGP"
          }
        },
        {
          "code": "EB",
          "amount": {
            "amount": 1367,
            "currency": "EGP"
          }
        },
        {
          "code": "EC",
          "amount": {
            "amount": 109,
            "currency": "EGP"
          }
        },
        {
          "code": "EM",
          "amount": {
            "amount": 150,
            "currency": "EGP"
          }
        },
        {
          "code": "TI",
          "amount": {
            "amount": 10.8,
            "currency": "EGP"
          }
        },
        {
          "code": "SE",
          "amount": {
            "amount": 117,
            "currency": "EGP"
          }
        }
      ],
      "discount": [
        {
          "code": "715",
          "amount": {
            "amount": 0,
            "currency": "EGP"
          }
        }
      ]
    },
    "refundability": "NotRefundable",
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": ""
  },
  "isBspCommissionApplied": false,
  "diRemarks": [],
  "emdTickets": {}
}
```

### Retrieve response
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "CAIEG28WT",
  "supplier": "Amadeus",
  "pnr": "73UNAD",
  "gdsPNR": "73UNAD",
  "bookingToken": "73UNAD&yAInY9IAAALF+AaVga4xLSB1bml0cyhiYWdzKZKvMSAQABsgIAD2KZSjVVNEoJGYpzc4MTcuODCnNDUzOC4wMAGckpGiVkGRkqcxMDk0LjAwo0VHUJKRolRSkZKmMTUwEgAgR08SABcxEgAgREMSABcwEgB2U0+RkqUxNTUAaENBkZKlNREAVkKRkqQyIQAgRUJ7ADczNjcTAAJXABc5EgAQTWkACI0AIFRJaQA0MC44sAAgU0UjABQxRwDwEJeSkZOjUEVOo1dFQ6IxQZGuTk9OLVJFRlVOREFCTEUeADRMVEQeAPQIsSAtIERBVEUgT0YgT1JJR0lOkpGToTAfAPEh2TpGQVJFIEZBTUlMSUVTOiAgICAoRU5URVIgRlFGbiBGT1IgREVUQUlMUywgRlhZEQB5VVBTRUxMKUkAFrlIAOBZOkZDMToxOk5CQVNJQ5EABnAA+gm4VElDS0VUIFNUT0NLIFJFU1RSSUNUSU+WALmqQkcgQ1hSOiBTVmUA8RnZO1BSSUNFRCBXSVRIIFZBTElEQVRJTkcgQ0FSUklFUiBTViAtIFJFJgDwOyBJRiBESUZGRVJFTlQgVkORk5GUo1ZMT6VURUdCNMCjQURUkZWhMaEwwqFOwJGSwJGUoVbAwJGhTZGTolBBoTLDkZGRkZGSolNUJQDwIK1Ob3RSZWZ1bmRhYmxlkZSlQUxQSEGmVEVTVEVSqE1vaGFtbWVkokVH1v9rMvgA",
  "voidCapability": "None",
  "creationDate": "2026-12-01T12:12:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX-TESTER|P9199728": {
      "ticketStatus": "Booked",
      "ticketNumber": "0654831016625",
      "carrierCode": "SV"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "98dc989e-43fb-4f5c-86c6-62a8d3f5ca12": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "CAI_JED_386_291226"
      ]
    }
  },
  "flightSegments": {
    "CAI_JED_386_291226": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-29T01:00:00",
      "arrivalDateTime": "2026-12-29T04:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "386",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "386",
      "equipment": "330"
    }
  },
  "priceClasses": {
    "VLOTEGB4-ADT": {
      "priceClassName": "VLOTEGB4",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "NON-REFUNDABLE",
        " - DATE OF ORIGIN",
        "FARE FAMILIES:    (ENTER FQFn FOR DETAILS, FXY FOR UPSELL)",
        "FARE FAMILY:FC1:1:NBASICE",
        "TICKET STOCK RESTRICTION",
        "BG CXR: SV",
        "PRICED WITH VALIDATING CARRIER SV - REPRICE IF DIFFERENT VC"
      ]
    }
  },
  "baggageDetails": {
    "1- units(bags)": {
      "carryOnBaggage": "1  units(bags) ",
      "checkInBaggage": "1- units(bags)"
    }
  },
  "passengersList": {
    "PAX-TESTER|P9199728": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "2",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42",
        "documentNumber": "P9199728",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 36
    }
  },
  "contacts": {
    "2": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "PERSONAL",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": "AL MAJAZ, SHARJAH",
        "line2": "BUILDING 3, APT 15",
        "city": "SHARJAH",
        "countryCode": "AE"
      }
    }
  },
  "selectedOffer": {
    "offerId": "b6db862f-2977-466d-a79b-93836f79519a",
    "offerJourneys": [
      "98dc989e-43fb-4f5c-86c6-62a8d3f5ca12"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX-TESTER|P9199728",
        "paxTotalAmount": {
          "amount": 7817.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 3279.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4538,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "VA",
            "amount": {
              "amount": 1094,
              "currency": "EGP"
            }
          },
          {
            "code": "TR",
            "amount": {
              "amount": 150,
              "currency": "EGP"
            }
          },
          {
            "code": "GO",
            "amount": {
              "amount": 110,
              "currency": "EGP"
            }
          },
          {
            "code": "DC",
            "amount": {
              "amount": 100,
              "currency": "EGP"
            }
          },
          {
            "code": "SO",
            "amount": {
              "amount": 15,
              "currency": "EGP"
            }
          },
          {
            "code": "CA",
            "amount": {
              "amount": 55,
              "currency": "EGP"
            }
          },
          {
            "code": "CB",
            "amount": {
              "amount": 2,
              "currency": "EGP"
            }
          },
          {
            "code": "EB",
            "amount": {
              "amount": 1367,
              "currency": "EGP"
            }
          },
          {
            "code": "EC",
            "amount": {
              "amount": 109,
              "currency": "EGP"
            }
          },
          {
            "code": "EM",
            "amount": {
              "amount": 150,
              "currency": "EGP"
            }
          },
          {
            "code": "TI",
            "amount": {
              "amount": 10.8,
              "currency": "EGP"
            }
          },
          {
            "code": "SE",
            "amount": {
              "amount": 117,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI_JED_386_291226",
            "priceClassRefId": "VLOTEGB4-ADT",
            "baggageDetailsRefId": "1- units(bags)",
            "cabinCode": "Economy",
            "rbd": "V"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAncillariesAmount": {
        "amount": 0,
        "currency": null
      },
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 7817.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 3279.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4538,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "VA",
          "amount": {
            "amount": 1094,
            "currency": "EGP"
          }
        },
        {
          "code": "TR",
          "amount": {
            "amount": 150,
            "currency": "EGP"
          }
        },
        {
          "code": "GO",
          "amount": {
            "amount": 110,
            "currency": "EGP"
          }
        },
        {
          "code": "DC",
          "amount": {
            "amount": 100,
            "currency": "EGP"
          }
        },
        {
          "code": "SO",
          "amount": {
            "amount": 15,
            "currency": "EGP"
          }
        },
        {
          "code": "CA",
          "amount": {
            "amount": 55,
            "currency": "EGP"
          }
        },
        {
          "code": "CB",
          "amount": {
            "amount": 2,
            "currency": "EGP"
          }
        },
        {
          "code": "EB",
          "amount": {
            "amount": 1367,
            "currency": "EGP"
          }
        },
        {
          "code": "EC",
          "amount": {
            "amount": 109,
            "currency": "EGP"
          }
        },
        {
          "code": "EM",
          "amount": {
            "amount": 150,
            "currency": "EGP"
          }
        },
        {
          "code": "TI",
          "amount": {
            "amount": 10.8,
            "currency": "EGP"
          }
        },
        {
          "code": "SE",
          "amount": {
            "amount": 117,
            "currency": "EGP"
          }
        }
      ],
      "discount": [
        {
          "code": "715",
          "amount": {
            "amount": 0,
            "currency": "EGP"
          }
        }
      ]
    },
    "refundability": "NotRefundable",
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": ""
  },
  "emdTickets": {},
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## AmadeusNDC
Book HTTP 200 at 2026-12-01T12:15:44.463Z; this is the last of 3 runs (log overwritten), see note

### Book response
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "73VFLC",
  "gdsPNR": "73WHYE",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTQzODYxmKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPB1cSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEBwpGUpzEwOTM5LjitU00zSADwDFZGTEMwMKJTTaNFR1CjRUdZ1//BIr4waw66bA==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T12:15:40.8100699Z",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408222259",
      "carrierCode": "SM"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "SEG1"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2027-01-15T06:05:00",
      "arrivalDateTime": "2027-01-15T09:10:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "475",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "475",
      "equipment": "320"
    }
  },
  "priceClasses": {
    "PROMO": {
      "priceClassName": "PROMOTION",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "FC-CAI SM JED78.91NUC78.91END ROE54.486",
        "FE-FEES FOR CHNG//NO SHOW BAGGAGE ALLOWNCE 30KG ON ONE BAG ANY EXTRA KILO WILL BE CHARGABLE INTERNATIONAL FLIGHTS WILL BE FROM"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "30 - Kilogram"
    }
  },
  "passengersList": {
    "PAX2": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9143861",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 36
    }
  },
  "contacts": {
    "1": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "Personal",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": "Al Majaz, Sharjah",
        "line2": "Building 3, Apt 15",
        "city": "Sharjah",
        "countryCode": "AE"
      }
    }
  },
  "selectedOffer": {
    "offerId": "83b4cbb3-3c72-4529-8c12-7b7e4f4a8ee3",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 10939.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 6639.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4300,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 25,
              "currency": "EGP"
            }
          },
          {
            "code": "YQ",
            "amount": {
              "amount": 164,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3991,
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
              "amount": 110,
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
              "amount": 1641,
              "currency": "EGP"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 109,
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
            "code": "E3",
            "amount": {
              "amount": 117,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "PROMO",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "S"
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
      "totalPassengersAncillaries": null,
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalAmount": {
        "amount": 10939.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6639.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4300,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 189,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3991,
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
            "amount": 110,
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
            "amount": 1641,
            "currency": "EGP"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 109,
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
          "code": "E3",
          "amount": {
            "amount": 117,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "PartiallyRefundable",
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

### Retrieve response
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "AmadeusNDC",
  "pnr": "73VFLC",
  "gdsPNR": "73WHYE",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTQzODYxmKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPB1cSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEBwpGUpzEwOTM5LjitU00zSADwDFZGTEMwMKJTTaNFR1CjRUdZ1//BIr4waw66bA==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T12:15:40.8100699Z",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408222259",
      "carrierCode": "SM"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "SEG1"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2027-01-15T06:05:00",
      "arrivalDateTime": "2027-01-15T09:10:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "475",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "475",
      "equipment": "320"
    }
  },
  "priceClasses": {
    "PROMO": {
      "priceClassName": "PROMO",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Carry on baggage - 1 HANDBAG 7Kg",
        "CHECKED BAGGAGE - 1 PC",
        "CANCEL AFTER DEPARTURE - 50 USD",
        "CANCEL BEFORE DEPARTURE - 50 USD",
        "CHANGE - 40 USD",
        "NO SHOW - 60 USD",
        "SEAT SELECTION - FEES APPLY",
        "CAI SM JED78.91NUC78.91END ROE54.486",
        "FEES FOR CHNG//NO SHOW BAGGAGE ALLOWNCE 30KG ON ONE BAG ANY EXTRA KILO WILL BE CHARGABLE INTERNATIONAL FLIGHTS WILL BE FROM"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "30 - Kilogram"
    }
  },
  "passengersList": {
    "PAX2": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9143861",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EGY"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 36
    }
  },
  "contacts": {
    "1": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "Personal",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": "Al Majaz, Sharjah",
        "line2": "Building 3, Apt 15",
        "city": "Sharjah",
        "countryCode": "AE"
      }
    }
  },
  "selectedOffer": {
    "offerId": "2b189c69-e1a7-48de-b1a9-7e3735f13fc4",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 10939.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 6639.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4300,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 25,
              "currency": "EGP"
            }
          },
          {
            "code": "YQ",
            "amount": {
              "amount": 164,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3991,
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
              "amount": 110,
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
              "amount": 1641,
              "currency": "EGP"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 109,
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
            "code": "E3",
            "amount": {
              "amount": 117,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "PROMO",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "S"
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
      "totalPassengersAncillaries": null,
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalAmount": {
        "amount": 10939.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6639.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4300,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 189,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3991,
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
            "amount": 110,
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
            "amount": 1641,
            "currency": "EGP"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 109,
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
          "code": "E3",
          "amount": {
            "amount": 117,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "PartiallyRefundable",
    "isDealCodeApplied": null,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": ""
  },
  "emdTickets": {},
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## TKConnect
Book HTTP 200 at 2026-12-01T12:13:45.724Z; first Retrieve without SurName returned 409 "Surname must be provided", the value below is from the retry with SurName

### Book response
```json
{
  "supplier": "TKConnect",
  "pnr": "SGWLMN",
  "gdsPNR": "SGWLMN",
  "bookingToken": "SGWLMN",
  "voidCapability": "None",
  "creationDate": "2026-12-01T12:13:40Z",
  "ticketingDate": "2026-12-01T14:13:00+02:00",
  "tickets": {
    "PAX_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "2352533363437",
      "carrierCode": "TK"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "PJ_1": {
      "origin": "CAI",
      "destination": "IST",
      "numberOfStops": 0,
      "segmentRefIds": [
        "SEG_M_1"
      ]
    }
  },
  "flightSegments": {
    "SEG_M_1": {
      "origin": "CAI",
      "destination": "IST",
      "departureDateTime": "2026-12-29T02:20:00",
      "arrivalDateTime": "2026-12-29T05:45:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 145,
      "operatingCarrierCode": "TK",
      "operatingFlightNumber": "687",
      "marketingCarrierCode": "TK",
      "marketingFlightNumber": "687",
      "equipment": "A321"
    }
  },
  "priceClasses": {
    "PC_1": {
      "priceClassName": "Eco Fly",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "FBA1_CAB1_SEG_1_PAX_1": {
      "carryOnBaggage": "Type: CarryOn | Weight: 8 KGM | Description: No description available | Pieces: 1 Piece(s)",
      "checkInBaggage": "Type: Checked | Weight: 0 | Description: No description available | Pieces: 0 Pieces"
    }
  },
  "passengersList": {
    "PAX_1": {
      "title": "MR",
      "name": {
        "first": "Alpha",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00Z",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "7438c968-7b94-41e9-b175-8c9e09ff6d51",
      "travelDocument": {
        "name": {
          "first": "Alpha",
          "middle": "Mohammed",
          "last": "Tester"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:46:42.56Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9152881",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1990-05-10T00:00:00Z",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": null,
      "age": 36
    }
  },
  "contacts": {
    "7438c968-7b94-41e9-b175-8c9e09ff6d51": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "M",
        "countryDialingCode": "+90",
        "phoneNumber": "5324817306"
      },
      "address": {
        "line1": "Building 3, Apt 15",
        "line2": null,
        "city": "Sharjah",
        "countryCode": "AE"
      }
    }
  },
  "selectedOffer": {
    "offerId": "SGWLMN",
    "offerJourneys": [
      "PJ_1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX_1",
        "paxTotalAmount": {
          "amount": 11691.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 5950.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 5741,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "O2",
            "amount": {
              "amount": 15,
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
            "code": "EQ",
            "amount": {
              "amount": 110,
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
            "code": "S4",
            "amount": {
              "amount": 109,
              "currency": "EGP"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 1367,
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
            "code": "O9",
            "amount": {
              "amount": 55,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3882,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG_M_1",
            "priceClassRefId": "PC_1",
            "baggageDetailsRefId": "FBA1_CAB1_SEG_1_PAX_1",
            "cabinCode": "ECONOMY",
            "rbd": "V"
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
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 11691.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 5950.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 5741,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "O2",
          "amount": {
            "amount": 15,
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
          "code": "EQ",
          "amount": {
            "amount": 110,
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
          "code": "S4",
          "amount": {
            "amount": 109,
            "currency": "EGP"
          }
        },
        {
          "code": "QH",
          "amount": {
            "amount": 1367,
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
          "code": "O9",
          "amount": {
            "amount": 55,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3882,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "NotRefundable",
    "isDealCodeApplied": null,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": ""
  },
  "isBspCommissionApplied": false,
  "diRemarks": [],
  "emdTickets": null
}
```

### Retrieve response
```json
{
  "fareType": "None",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "TKConnect",
  "pnr": "SGWLMN",
  "gdsPNR": "SGWLMN",
  "bookingToken": "SGWLMN",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T12:13:40Z",
  "ticketingDate": "2026-12-01T14:13:00+02:00",
  "tickets": {
    "PAX_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "2352533363437",
      "carrierCode": "TK"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "PJ_1": {
      "origin": "CAI",
      "destination": "IST",
      "numberOfStops": 0,
      "segmentRefIds": [
        "SEG_M_1"
      ]
    }
  },
  "flightSegments": {
    "SEG_M_1": {
      "origin": "CAI",
      "destination": "IST",
      "departureDateTime": "2026-12-29T02:20:00",
      "arrivalDateTime": "2026-12-29T05:45:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 145,
      "operatingCarrierCode": "TK",
      "operatingFlightNumber": "687",
      "marketingCarrierCode": "TK",
      "marketingFlightNumber": "687",
      "equipment": "A321"
    }
  },
  "priceClasses": {
    "PC_1": {
      "priceClassName": "Eco Fly",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "FBA1_CAB1_SEG_1_PAX_1": {
      "carryOnBaggage": "Type: CarryOn | Weight: 8 KGM | Description: No description available | Pieces: 1 Piece(s)",
      "checkInBaggage": "Type: Checked | Weight: 0 | Description: No description available | Pieces: 0 Pieces"
    }
  },
  "passengersList": {
    "PAX_1": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": "",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "PAX1_CNT",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "0001-01-01T00:00:00",
        "issuanceDate": "0001-01-01T00:00:00",
        "documentNumber": "P9152881",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": 36
    }
  },
  "contacts": {
    "PAX1_CNT": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "M",
        "countryDialingCode": "",
        "phoneNumber": "905324817306"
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
    "offerId": "SGWLMN",
    "offerJourneys": [
      "PJ_1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX_1",
        "paxTotalAmount": {
          "amount": 11691.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 5950.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 5741,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "O2",
            "amount": {
              "amount": 15,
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
            "code": "EQ",
            "amount": {
              "amount": 110,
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
            "code": "S4",
            "amount": {
              "amount": 109,
              "currency": "EGP"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 1367,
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
            "code": "O9",
            "amount": {
              "amount": 55,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3882,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG_M_1",
            "priceClassRefId": "PC_1",
            "baggageDetailsRefId": "FBA1_CAB1_SEG_1_PAX_1",
            "cabinCode": "ECONOMY",
            "rbd": "V"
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
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 11691.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 5950.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 5741,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "O2",
          "amount": {
            "amount": 15,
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
          "code": "EQ",
          "amount": {
            "amount": 110,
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
          "code": "S4",
          "amount": {
            "amount": 109,
            "currency": "EGP"
          }
        },
        {
          "code": "QH",
          "amount": {
            "amount": 1367,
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
          "code": "O9",
          "amount": {
            "amount": 55,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3882,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "NotRefundable",
    "isDealCodeApplied": null,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": ""
  },
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## TravelportNDC
Book HTTP 409 at 2026-12-01T12:14:14.768Z; OriginalSupplierRequest XML omitted from this copy

### Book response
```json
{
  "Status": 409,
  "TransactionId": "762a72d3-39dc-443e-9a9c-68793c8f6500",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "VALIDATION",
      "Value": "NDC integration error:Booking is still in the hold stage. No ticket has been issued yet. PNR: N/A. GDS PNR: JJ7NQC., TRAVEL DOCUMENT IS MISSING OR INVALID. AUTHORIZATION HAS NOT BEEN REVERSED. (AIRLINE QR), TRAVEL DOCUMENT REQUIRES CURRENT PASSPORT OR NAME, DATE OF BIRTH, AND GENDER (AIRLINE QR)"
    }
  ],
  "OriginalSupplierResponse": "{\"ReservationResponse\":{\"@type\":\"ReservationResponse\",\"Reservation\":{\"@type\":\"Reservation\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"3ac3b9bb-d99e-46f5-9841-2199d82af5cf\"},\"Offer\":[{\"@type\":\"Offer\",\"id\":\"o0\",\"Identifier\":{\"authority\":\"QR\",\"value\":\"MUgyUVJaX1hXWU8wWTVNNDVDRENNUTlUNVlBSU5XWjdLRVp8UlZIN0tLUDg2MThZMCM5OEJRQk9LIyNWVDF8MjAyNi0xMi0wMVQxMjo0Mzo1NFp8QURUOjFIMlFSWl9YV1lPMFk1TTQ1Q0RDTVE5VDVZQUlOV1o3S0VaLTF8UVJ8cDBfczEtU0VHNCxzMi1TRUc1fEFEVDpQQVgx\"},\"ContentSource\":\"NDC\",\"Product\":[{\"@type\":\"ProductAir\",\"totalDuration\":\"PT5H50M\",\"id\":\"p0\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"d2f29a76-7ba3-4075-81d3-ce6f3425bac3\"},\"FlightSegment\":[{\"@type\":\"FlightSegment\",\"id\":\"s1\",\"sequence\":1,\"connectionDuration\":\"PT1H25M\",\"Flight\":{\"@type\":\"Flight\",\"stops\":0,\"duration\":\"PT3H5M\",\"carrier\":\"QR\",\"number\":\"1304\",\"operatingCarrier\":\"QR\",\"operatingCarrierName\":\"QATAR AIRWAYS\",\"equipment\":\"77W\",\"id\":\"f1\",\"Identifier\":{\"value\":\"SEG4\"},\"Departure\":{\"@type\":\"DepartureDetail\",\"terminal\":\"2\",\"location\":\"CAI\",\"date\":\"2026-12-29\",\"time\":\"13:05:00\"},\"Arrival\":{\"@type\":\"ArrivalDetail\",\"location\":\"DOH\",\"date\":\"2026-12-29\",\"time\":\"17:10:00\"}}},{\"@type\":\"FlightSegment\",\"id\":\"s2\",\"sequence\":2,\"Flight\":{\"@type\":\"Flight\",\"stops\":0,\"duration\":\"PT1H20M\",\"carrier\":\"QR\",\"number\":\"1014\",\"operatingCarrier\":\"QR\",\"operatingCarrierName\":\"QATAR AIRWAYS\",\"equipment\":\"359\",\"id\":\"f2\",\"Identifier\":{\"value\":\"SEG5\"},\"Departure\":{\"@type\":\"DepartureDetail\",\"location\":\"DOH\",\"date\":\"2026-12-29\",\"time\":\"18:35:00\"},\"Arrival\":{\"@type\":\"ArrivalDetail\",\"terminal\":\"1\",\"location\":\"DXB\",\"date\":\"2026-12-29\",\"time\":\"20:55:00\"}}}],\"PassengerFlight\":[{\"@type\":\"PassengerFlight\",\"passengerQuantity\":1,\"passengerTypeCode\":\"ADT\",\"requestedPassengerTypeCodes\":[\"ADT\"],\"FlightProduct\":[{\"@type\":\"FlightProduct\",\"segmentSequence\":[1,2],\"classOfService\":\"N\",\"cabin\":\"Economy\",\"fareBasisCode\":\"NLR0R1RI\",\"fareType\":\"PublicFare\",\"Brand\":{\"@type\":\"Brand\"}}]}]}],\"Price\":{\"@type\":\"PriceDetail\",\"CurrencyCode\":{\"decimalPlace\":2,\"value\":\"EGP\"},\"Base\":2570.00,\"TotalTaxes\":10849.80,\"TotalFees\":0.00,\"TotalPrice\":13419.80,\"PriceBreakdown\":[{\"@type\":\"PriceBreakdownAir\",\"quantity\":1,\"requestedPassengerType\":\"ADT\",\"Amount\":{\"@type\":\"Amount\",\"CurrencyCode\":{\"value\":\"EGP\"},\"Base\":2570.00,\"Taxes\":{\"@type\":\"TaxesDetail\",\"TotalTaxes\":10849.80,\"Tax\":[{\"taxCode\":\"YQ\",\"value\":5467.00},{\"taxCode\":\"YR\",\"value\":1204.00},{\"taxCode\":\"EG\",\"value\":150.00},{\"taxCode\":\"EQ\",\"value\":110.00},{\"taxCode\":\"JK\",\"value\":100.00},{\"taxCode\":\"O2\",\"value\":15.00},{\"taxCode\":\"O9\",\"value\":55.00},{\"taxCode\":\"Q7\",\"value\":2.00},{\"taxCode\":\"QH\",\"value\":1367.00},{\"taxCode\":\"S4\",\"value\":109.00},{\"taxCode\":\"XK\",\"value\":150.00},{\"taxCode\":\"XL\",\"value\":10.80},{\"taxCode\":\"G4\",\"value\":901.00},{\"taxCode\":\"PZ\",\"value\":82.00},{\"taxCode\":\"QA\",\"value\":901.00},{\"taxCode\":\"R9\",\"value\":151.00},{\"taxCode\":\"ZR\",\"value\":75.00}]},\"Fees\":{\"@type\":\"FeesDetail\",\"TotalFees\":0},\"Total\":13419.80},\"TravelerIdentifierRef\":{\"ages\":[30]}}]},\"TermsAndConditionsFull\":[{\"@type\":\"TermsAndConditionsFullAir\",\"secureFlightPassengerDataRequiredInd\":true,\"ExpiryDate\":\"2026-12-01T12:43:54Z\",\"BaggageAllowance\":[{\"@type\":\"BaggageAllowanceDetail\",\"passengerTypeCodes\":[\"ADT\"],\"baggageType\":\"FirstCheckedBag\",\"ProductRef\":[\"p0\"],\"BaggageItem\":[{\"@type\":\"BaggageItem\",\"quantity\":1,\"includedInOfferPrice\":\"Yes\",\"soldByPieceInd\":true,\"Text\":\"weight concept routes: 25kg\\npiece concept routes: 2 pieces, 23kg each\"}],\"SegmentSequenceList\":[1,2],\"Text\":[\"2PC\"]},{\"@type\":\"BaggageAllowanceDetail\",\"passengerTypeCodes\":[\"ADT\"],\"baggageType\":\"SecondCheckedBag\",\"ProductRef\":[\"p0\"],\"BaggageItem\":[{\"@type\":\"BaggageItem\",\"quantity\":1,\"includedInOfferPrice\":\"Yes\",\"soldByPieceInd\":true,\"Text\":\"weight concept routes: 25kg\\npiece concept routes: 2 pieces, 23kg each\"}],\"SegmentSequenceList\":[1,2],\"Text\":[\"2PC\"]}],\"FareRuleInfo\":[{\"@type\":\"FareRuleInfoText\",\"flightsRefs\":[\"s1\"],\"TextFareRule\":[{\"name\":\"Earn Avios\",\"value\":\"ADT:50% Avios accumulation\"},{\"name\":\"Award and upgrade\",\"value\":\"ADT:Upgrade with Avios\"},{\"name\":\"Hand baggage\",\"value\":\"ADT:1 piece, 7kg total\"},{\"name\":\"Checked Baggage\",\"value\":\"ADT:Weight concept routes: 25kg\\nPiece concept routes: 2 pieces, 23kg each\"},{\"name\":\"Refund Fees\",\"value\":\"ADT:Charges will apply\"},{\"name\":\"Change Fees\",\"value\":\"ADT:Charges will apply\"},{\"name\":\"Lounge Access\",\"value\":\"ADT:Charges will apply\"},{\"name\":\"Combination of Fares\",\"value\":\"ADT:When a ticket is booked with a combination of fares, the most restrictive cancellation rule will apply.\"},{\"name\":\"Seat selection\",\"value\":\"ADT:Standard Seat :Charges will apply\\nPreferred Seat :Charges will apply\"}]},{\"@type\":\"FareRuleInfoText\",\"flightsRefs\":[\"s2\"],\"TextFareRule\":[{\"name\":\"Earn Avios\",\"value\":\"ADT:50% Avios accumulation\"},{\"name\":\"Award and upgrade\",\"value\":\"ADT:Upgrade with Avios\"},{\"name\":\"Hand baggage\",\"value\":\"ADT:1 piece, 7kg total\"},{\"name\":\"Checked Baggage\",\"value\":\"ADT:Weight concept routes: 25kg\\nPiece concept routes: 2 pieces, 23kg each\"},{\"name\":\"Refund Fees\",\"value\":\"ADT:Charges will apply\"},{\"name\":\"Change Fees\",\"value\":\"ADT:Charges will apply\"},{\"name\":\"Lounge Access\",\"value\":\"ADT:Charges will apply\"},{\"name\":\"Combination of Fares\",\"value\":\"ADT:When a ticket is booked with a combination of fares, the most restrictive cancellation rule will apply.\"},{\"name\":\"Seat selection\",\"value\":\"ADT:Standard Seat :Charges will apply\\nPreferred Seat :Charges will apply\"}]}],\"PaymentTimeLimit\":\"2026-12-06T21:59:00Z\",\"Penalties\":[{\"@type\":\"Penalties\",\"Change\":[{\"@type\":\"ChangeNotPermitted\",\"penaltyTypes\":[\"BeforeDeparture\",\"NoShow\",\"AfterDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2]},{\"@type\":\"ChangePermitted\",\"penaltyTypes\":[\"ExchangeRequired\",\"BeforeDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2],\"Penalty\":[{\"@type\":\"PenaltyAmount\",\"Amount\":{\"code\":\"EGP\",\"value\":4101.00}}]},{\"@type\":\"ChangePermitted\",\"penaltyTypes\":[\"ExchangeRequired\",\"NoShow\",\"BeforeDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2],\"Penalty\":[{\"@type\":\"PenaltyAmount\",\"Amount\":{\"code\":\"EGP\",\"value\":4101.00}}]},{\"@type\":\"ChangePermitted\",\"penaltyTypes\":[\"ExchangeRequired\",\"AfterDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2],\"Penalty\":[{\"@type\":\"PenaltyAmount\",\"Amount\":{\"code\":\"EGP\",\"value\":4101.00}}]},{\"@type\":\"ChangePermitted\",\"penaltyTypes\":[\"ExchangeRequired\",\"AfterDeparture\",\"NoShow\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2],\"Penalty\":[{\"@type\":\"PenaltyAmount\",\"Amount\":{\"code\":\"EGP\",\"value\":4101.00}}]}],\"Cancel\":[{\"@type\":\"CancelNotPermitted\",\"penaltyTypes\":[\"BeforeDeparture\",\"NoShow\",\"AfterDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2]}],\"PassengerTypeCodes\":[\"ADT\"]},{\"@type\":\"Penalties\",\"Change\":[{\"@type\":\"ChangeNotPermitted\",\"penaltyTypes\":[\"BeforeDeparture\",\"NoShow\",\"AfterDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2]},{\"@type\":\"ChangePermitted\",\"penaltyTypes\":[\"ExchangeRequired\",\"BeforeDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2],\"Penalty\":[{\"@type\":\"PenaltyAmount\",\"Amount\":{\"code\":\"EGP\",\"value\":4101.00}}]},{\"@type\":\"ChangePermitted\",\"penaltyTypes\":[\"ExchangeRequired\",\"NoShow\",\"BeforeDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2],\"Penalty\":[{\"@type\":\"PenaltyAmount\",\"Amount\":{\"code\":\"EGP\",\"value\":4101.00}}]},{\"@type\":\"ChangePermitted\",\"penaltyTypes\":[\"ExchangeRequired\",\"AfterDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2],\"Penalty\":[{\"@type\":\"PenaltyAmount\",\"Amount\":{\"code\":\"EGP\",\"value\":4101.00}}]},{\"@type\":\"ChangePermitted\",\"penaltyTypes\":[\"ExchangeRequired\",\"AfterDeparture\",\"NoShow\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2],\"Penalty\":[{\"@type\":\"PenaltyAmount\",\"Amount\":{\"code\":\"EGP\",\"value\":4101.00}}]}],\"Cancel\":[{\"@type\":\"CancelNotPermitted\",\"penaltyTypes\":[\"BeforeDeparture\",\"NoShow\",\"AfterDeparture\"],\"ProductRefs\":[\"p0\"],\"SegmentSequence\":[1,2]}],\"PassengerTypeCodes\":[\"ADT\"]}]}]}],\"Traveler\":[{\"@type\":\"Traveler\",\"passengerTypeCode\":\"ADT\",\"id\":\"travelerRefId_1\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"ef87d909-ae0a-43b4-9ac2-31e05ceb4002\"},\"PersonName\":{\"@type\":\"PersonName\",\"Given\":\"ALPHA MOHAMMED MR\",\"Surname\":\"TESTER\"},\"Telephone\":[{\"@type\":\"TelephoneDetail\",\"countryAccessCode\":\"90\",\"phoneNumber\":\"5324817306\",\"id\":\"telephone_1\",\"cityCode\":\"CAI\",\"role\":\"Mobile\"},{\"@type\":\"TelephoneDetail\",\"countryAccessCode\":\"20\",\"phoneNumber\":\"1022186699\",\"id\":\"telephone_2\",\"cityCode\":\"CAI\",\"role\":\"Other\"}],\"Email\":[{\"emailType\":\"FROM\",\"value\":\"Airline.Operations@wondertravel-eg.com\"},{\"emailType\":\"TO\",\"value\":\"ahmed.ali@uaemail.com\"}]}],\"FormOfPayment\":[{\"@type\":\"FormOfPaymentCash\",\"id\":\"formOfPayment_1\",\"FormOfPaymentRef\":\"formOfPayment_1\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"94251e53-3a18-437a-8d86-ae3f827a87a9\"}}],\"Payment\":[{\"@type\":\"Payment\",\"id\":\"payment_1\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"3853fb43-4126-4d27-bcf8-73918b2075f2\"},\"Amount\":{\"code\":\"EGP\",\"minorUnit\":2,\"currencySource\":\"Charged\",\"approximateInd\":true,\"value\":13419.8},\"FormOfPaymentIdentifier\":{\"FormOfPaymentRef\":\"formOfPayment_1\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"94251e53-3a18-437a-8d86-ae3f827a87a9\"}},\"OfferIdentifier\":[{\"offerRef\":\"o0\",\"Identifier\":{\"authority\":\"QR\",\"value\":\"MUgyUVJaX1hXWU8wWTVNNDVDRENNUTlUNVlBSU5XWjdLRVp8UlZIN0tLUDg2MThZMCM5OEJRQk9LIyNWVDF8MjAyNi0xMi0wMVQxMjo0Mzo1NFp8QURUOjFIMlFSWl9YV1lPMFk1TTQ1Q0RDTVE5VDVZQUlOV1o3S0VaLTF8UVJ8cDBfczEtU0VHNCxzMi1TRUc1fEFEVDpQQVgx\"}}]}],\"Receipt\":[{\"@type\":\"ReceiptConfirmation\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"d07928fc-138d-42c3-ab27-9abb7763b335\"},\"Confirmation\":{\"@type\":\"ConfirmationHold\",\"Locator\":{\"source\":\"1G\",\"creationDate\":\"2026-12-01\",\"value\":\"JJ7NQC\"}}},{\"@type\":\"ReceiptConfirmation\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"49a07d1a-4b39-4fb4-96ad-dee1180fff1d\"},\"Confirmation\":{\"@type\":\"ConfirmationHold\",\"Locator\":{\"source\":\"TripContainer\",\"creationDate\":\"2026-12-01\",\"value\":\"77E20DA7-2A5C-0E00-0202-612011213588\"}}}],\"TravelAgency\":{\"@type\":\"TravelAgencyDetail\",\"id\":\"travelagency_1\",\"Identifier\":{\"authority\":\"Travelport\",\"value\":\"399a38ab-15e5-4528-ae73-dfe087853851\"},\"Telephone\":[{\"@type\":\"TelephoneDetail\",\"countryAccessCode\":\"20\",\"phoneNumber\":\"1022186699\",\"id\":\"telephone_1\",\"cityCode\":\"CAI\"}],\"Email\":[{\"id\":\"email_1\",\"emailType\":\"From\",\"value\":\"Airline.Operations@wondertravel-eg.com\"}]},\"ReservationDisplaySequence\":{\"@type\":\"ReservationDisplaySequence\",\"DisplaySequence\":[{\"@type\":\"DisplaySequence\",\"displaySequence\":1,\"OfferRef\":\"o0\",\"ProductRef\":\"p0\",\"Sequence\":1},{\"@type\":\"DisplaySequence\",\"displaySequence\":2,\"OfferRef\":\"o0\",\"ProductRef\":\"p0\",\"Sequence\":2}]}},\"Result\":{\"@type\":\"Result\",\"Error\":[{\"@type\":\"ErrorDetail\",\"category\":\"VALIDATION\",\"StatusCode\":200,\"Message\":\"TRAVEL DOCUMENT IS MISSING OR INVALID. AUTHORIZATION HAS NOT BEEN REVERSED.\",\"SourceID\":\"QR\",\"SourceCode\":\"4344\"},{\"@type\":\"ErrorDetail\",\"category\":\"VALIDATION\",\"StatusCode\":200,\"Message\":\"TRAVEL DOCUMENT REQUIRES CURRENT PASSPORT OR NAME, DATE OF BIRTH, AND GENDER\",\"SourceID\":\"QR\",\"SourceCode\":\"4933\"}]}}}"
}
```

Retrieve not run (Book failed).
