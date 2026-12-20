# voidCapability Check – Work Item 64080 (EgyptAir, STG 1, rerun 2026-12-03)

| | |
|---|---|
| Supplier / selector | EgyptAir / EGY (as given) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-JED, **2027-01-15**, 1 ADT (searches for 2026-12-29 returned 0 offers twice today, so a later date was used) |
| Executed | 2026-12-03T11:08:51.715Z (direct HTTP calls from Node, not Newman; API key not written here) |
| Booking created | PNR XJ72WE (gdsPNR empty); tickets: {"PAX2":{"ticketStatus":"Booked","ticketNumber":"772453756908","carrierCode":"MS"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |

**This run did NOT reproduce the Book/Retrieve mismatch** seen for EgyptAir on 2026-12-01 (Book Full, Retrieve None, on STG 1 and STG 2).

## Re-check of the older booking (read-only Retrieve, 2026-12-03)
| Booking | Retrieve voidCapability then (2026-12-01) | Retrieve voidCapability now (2026-12-03T11:09:36.781Z) |
|---|---|---|
| X7PGUZ (travel 2026-12-29, issued 2026-12-01) | None | **VoidNotAllowed** |
| XJ72WE (travel 2027-01-15, issued minutes ago) | n/a | FullVoidOnlyAllowed |

## Observations (inferences, not confirmed)
1. **A new value appeared: "VoidNotAllowed"**, so the enum has at least None, FullVoidOnlyAllowed and VoidNotAllowed.
2. **The old booking changed on its own** from "None" to "VoidNotAllowed" with no action from me, so Retrieve seems to evaluate the flag at read time (probably from issue time/void window) rather than store it. Book gives a value at issue time.
3. **Why the earlier mismatch did not show today is unknown.** Candidates: the travel date (2027-01-15 vs 2026-12-29), a deployment between 12-01 and 12-03, or the time of day. One run cannot separate these. A rerun on 2026-12-29 (when offers return) and a Retrieve on the new booking later in the void window would help.
4. "None" vs "VoidNotAllowed" for the same old booking suggests the earlier "None" on Retrieve may have meant "not evaluated/unknown" rather than "not allowed". Needs a developer to confirm.

## User Story Alignment
Today Book and Retrieve agree for this booking (AC 4 holds in this run). The flag is time-dependent on Retrieve, and the value set is larger than I knew, so AC 1 and 4 need the documented list of values and rules (the story does not define them). Which value is correct is still unconfirmed (Void not called).

## Full Book Response (JSON)
```json
{
  "supplier": "EgyptAir",
  "pnr": "XJ72WE",
  "gdsPNR": "",
  "bookingToken": "XJ72WE&k7ZUUEM2MDQzNjE1ODYwN0QzMTIyMDI2wNkkNmM5MWU1NTAtMzY3Zi00ODg4LTkxMDItNTc3MThlZTQ0MTAx",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "772453756908",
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
      "departureDateTime": "2027-01-15T01:05:00",
      "arrivalDateTime": "2027-01-15T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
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
        "documentNumber": "P9143658",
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
    "offerId": "275f76e7-1b07-4c7e-bf9b-58c4203bafda",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 9109,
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
          "amount": 7451,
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
              "amount": 1763,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3250,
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
              "amount": 54,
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
              "amount": 1623,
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
              "amount": 11,
              "currency": "EGP"
            }
          },
          {
            "code": "E3",
            "amount": {
              "amount": 116,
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
        "amount": 9109,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 7451,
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
            "amount": 1763,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3250,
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
            "amount": 54,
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
            "amount": 1623,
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
            "amount": 11,
            "currency": "EGP"
          }
        },
        {
          "code": "E3",
          "amount": {
            "amount": 116,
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

## Full Retrieve Book Response (JSON)
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "EgyptAir",
  "pnr": "XJ72WE",
  "gdsPNR": "",
  "bookingToken": "TPC60436158607D3122026",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "772453756908",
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
      "departureDateTime": "2027-01-15T01:05:00",
      "arrivalDateTime": "2027-01-15T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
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
        "documentNumber": "P9143658",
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
    "offerId": "d35bafc5-ae44-4b6f-a273-6ff10cc73290",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 9109,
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
          "amount": 7451,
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
              "amount": 1763,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3250,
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
              "amount": 54,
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
              "amount": 1623,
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
              "amount": 11,
              "currency": "EGP"
            }
          },
          {
            "code": "E3",
            "amount": {
              "amount": 116,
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
        "amount": 9109,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 7451,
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
            "amount": 1763,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3250,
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
            "amount": 54,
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
            "amount": 1623,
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
            "amount": 11,
            "currency": "EGP"
          }
        },
        {
          "code": "E3",
          "amount": {
            "amount": 116,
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
