# voidCapability Check – Work Item 64080 (AirCairo, STG 1, rerun 2026-12-03)

| | |
|---|---|
| Supplier / selector | AirCairo / EGY (as given) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-JED, 2026-12-29, 1 ADT (same route and date as the 2026-12-01 run) |
| Executed | 2026-12-03T11:32:18.118Z (direct HTTP calls from Node; API key not written here) |
| Booking created | PNR 7F3RHA (gdsPNR empty); tickets: {"PAX2":{"ticketStatus":"Booked","ticketNumber":"3812408218966","carrierCode":"SM"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |

**The 2026-12-01 mismatch (Book Full / Retrieve None) was not reproduced**, although route, date, supplier and selector are identical. So travel date is not the explanation for AirCairo (it was a candidate for EgyptAir).

## Re-check of the older booking (read-only Retrieve)
| Booking | Retrieve then (2026-12-01) | Retrieve now (2026-12-03T11:32:31.716Z) |
|---|---|---|
| 73UF59 (issued 2026-12-01) | None | **VoidNotAllowed** (booking status Booked) |

Same pattern as the old EgyptAir booking: "None" has turned into "VoidNotAllowed" with no action from me.

## Observations (inferences, not confirmed)
- Retrieve evaluates the flag at read time; an older ticket moves to VoidNotAllowed.
- Remaining explanations for the 12-01 mismatch: a deployment between 12-01 and 12-03, or behaviour tied to the time of day or to how soon after issue Retrieve is called (both calls were seconds apart on both days, so the latter is unlikely). A developer or deployment history would settle it.

## User Story Alignment
Book and Retrieve agree for this booking (AC 4 holds in this run). The value set seen so far: None, FullVoidOnlyAllowed, VoidNotAllowed. Correctness is unconfirmed (Void not called).

## Full Book Response (JSON)
```json
{
  "supplier": "AirCairo",
  "pnr": "7F3RHA",
  "gdsPNR": "",
  "bookingToken": "7F3RHA&k7ZUUEM2MDI5NzE1ODYxM0QzMTIyMDI2wNkkM2EzNjk2OTAtYTA0NC00OWQ1LTkxN2ItNTE0OTI2NmVhN2Iz",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408218966",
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
        "documentNumber": "P9181850",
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
    "offerId": "01fcdb75-8bf4-46d9-aaf5-9731dc9c7cc6",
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

## Full Retrieve Book Response (JSON)
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "AirCairo",
  "pnr": "7F3RHA",
  "gdsPNR": "",
  "bookingToken": "TPC60297158613D3122026",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408218966",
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
        "documentNumber": "P9181850",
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
    "offerId": "a7b038da-050e-4e1b-bf6f-a3c78c9f2b7b",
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
