# Hold and BookAfterHold voidCapability evidence – Work Item 64080

| | |
|---|---|
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Selector | EGY (GulfAir: KSA) |
| Executed | 2026-12-03 (direct HTTP calls from Node; API key not written to any file) |
| Flow per supplier | Search, FareConfirm, (GetOfferBundles if the offer has bundles), AddPassengerDetails, **Hold**, **BookAfterHold** on the held PNR |
| Passenger | 1 ADT, random letters-only name, template data, phone +90 5324817306 |

## Result table
| Supplier | Route | Hold voidCapability | Hold HTTP | Hold PNR / gdsPNR | BookAfterHold voidCapability | BookAfterHold HTTP |
|---|---|---|---|---|---|---|
| AirCairo | CAI-JED | None | 200 (8240 ms) | 7FGHFN / - | FullVoidOnlyAllowed | 200 (17616 ms) |
| AirIndia | BOM-DEL | Not supported: Hold returned HTTP 409 "AirIndia does not exists" (all 93 offers have canBeHeld=false) | 409 (82 ms) | - | - | - |
| Amadeus | CAI-JED | None | 200 (8187 ms) | 7FH5E3 / 7FH5E3 | None | 200 (13648 ms) |
| AmadeusNDC | CAI-JED | None | 200 (9846 ms) | 7FGSQX / 7FGY5U | FullVoidOnlyAllowed | 200 (15801 ms) |
| EgyptAir | CAI-JED | None | 200 (11797 ms) | XJNWCR / - | FullVoidOnlyAllowed | 200 (19798 ms) |
| FlyNas | CAI-JED | Not supported: Hold returned HTTP 409 "FlyNas does not exists" (all 7 offers have canBeHeld=false) | 409 (86 ms) | - | - | - |
| Flyadeal | - | No result: search returned 0 offers | - | - | - | - |
| GulfAir | CAI-BAH | None | 200 (15350 ms) | TXFCBF / - | VoidNotAllowed | 200 (22404 ms) |
| SpiceJet | BOM-DEL | None | 200 (3889 ms) | NGB7WH / - | VoidNotAllowed | 200 (2679 ms) |
| TKConnect | CAI-IST | None | 200 (23982 ms) | U4Q2LZ / U4Q2LZ | None | 200 (89866 ms) |
| TravelportNDC | CAI-JED | None | 200 (25669 ms) | 7FICVH / JJ87VC | FullVoidOnlyAllowed | 200 (30319 ms) |

## What the data shows
1. **Hold returns "None" for every supplier that can hold** (AirCairo, Amadeus, AmadeusNDC, EgyptAir, GulfAir, SpiceJet, TKConnect, TravelportNDC). That is valid: a held (unticketed) booking has nothing to void, so `None` is expected on Hold and is not a bug (confirmed by the requester).
2. **BookAfterHold returns the same value Book returned for a ticketed booking** on the same supplier: AirCairo, AmadeusNDC, EgyptAir and TravelportNDC give FullVoidOnlyAllowed; GulfAir and SpiceJet give VoidNotAllowed; Amadeus and TKConnect give None. So the value changes from Hold to BookAfterHold on 6 of the 8 suppliers tested (not on Amadeus and TKConnect, where both are None).
3. **Hold is not available for AirIndia and FlyNas**: all their offers have canBeHeld=false, and a forced Hold returns HTTP 409 "<supplier> does not exists". Flyadeal produced no offers on any route tried.
4. **TravelportNDC BookAfterHold works now** (HTTP 200, ticketed). It failed on 2026-11-29 with the QR travel-document error, as did Book then; both now succeed on CAI-JED (cause of the earlier failure still unknown).
5. Not part of this evidence: whether any value is correct (Void was not called) and Retrieve after Hold (not run in this round).

## Caveats
- One offer per supplier (first holdable offer that worked); route and date picked by the tester. Values for other fares or carriers may differ.
- GulfAir's first attempt failed with "Connection reset by peer" then "booking has already been created (609)": the first Hold may have created a booking on the supplier side that I did not retrieve. Not investigated.
- Staging holds and tickets created by these runs were not cancelled or voided.

## AirCairo
- Route searched: CAI-JED; holdable offers (canBeHeld): 52/52
- Evidence log: `void-64080/hb/hb-AirCairo.json`

### Hold request
```json
{
  "fareConfirmResponseId": "10920cfb-a121-426d-aca9-5c89d7522b2a",
  "SelectedOfferId": "1H2SMZ_EL0951AVEG4QH85NR132NTTDIFRI&yAJsY9IAAAMJ/xzcABTZIzFIMlNNWl9FTDA5NTFBVkVHNFFIODVOUjEzMk5UVERJRlJJolNNKAASP4HZKU4AEPBFLTFfQURUkaRQQVgxpzg4ODIuODCjRUdQ2SQyYjZmZDM4Ni03MTYwLTRkNjctODllNi0yYTUwMGVhYjU1NzaBpVNFRzEwnaNDQUmjSkVE1v9rSqBABgD6LMucoVOhTsy5olNNwKJTTaM0NzmjMzIwpEZMVDCXvDUwIFVTRCBDQU5DRUxfQUZURVJERVBBUlRVUkW9HQBmQkVGT1JFHgATNDsAXEhBTkdFHgApuTYeAPA7Tk9TSE9XRklSU1S4RkVFUyBBUFBMWSBTRUFUU0VMRUNUSU9O2TBDYXJyeU9uIHwgMSBIQU5EQkFHIDdLZyBCQUdHQUdFQUxMT1epAPMTX0NBUlJZT07ZO0NoZWNrZWQgfCAzMCBLaWxvZ3JhbSB8IBgAL0JhPQABwEhFQ0tFRAEAAJKRnW8BEDAFAP8oMaNBRFTW/yZIrwChNMCiTVKTp1JFWUVTQ1WoTW9oYW1tZWSmVGVzdGVypE1hbGWiRUeiRUfAmiYABtKiRUfX/4WDsABxKavyCgD0B14NPXKoUDkyMjAyNjWoUGFzc3BvcnRPAAJ8APFZokVHkZihNKRDVEMxtWFobWVkLmFsaUB1YWVtYWlsLmNvbcDAk8CjKzkwqjUzMjQ4MTczMDbAlLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRcD/ASCRlCsCADMCgaZDQUlKRUSRFwCQo0VDT6FToU3A",
  "supplier": "AirCairo",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 200, 8240 ms, 2026-12-03T13:05:33.635Z)
```json
{
  "supplier": "AirCairo",
  "pnr": "7FGHFN",
  "gdsPNR": "",
  "bookingToken": "7FGHFN&k7ZUUEM2MDI5NzE1ODYyN0QzMTIyMDI2wNkkMmI2ZmQzODYtNzE2MC00ZDY3LTg5ZTYtMmE1MDBlYWI1NTc2",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-06T13:00:00+02:00",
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
      "departureDateTime": "2027-01-15T22:40:00",
      "arrivalDateTime": "2027-01-16T01:45:00",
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
        "first": "REYESCU",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CTCPAX2_1",
      "travelDocument": {
        "name": {
          "first": "REYESCU",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": null,
        "expirationDate": null,
        "issuanceDate": null,
        "documentNumber": "P9220265",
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
    "offerId": "0628b372-a74d-4619-a328-ae2ac70da794",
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
  "emdTickets": {}
}
```

### BookAfterHold request
```json
{
  "supplier": "AirCairo",
  "credentialsSelector": "EGY",
  "pnr": "7FGHFN",
  "gdsPNR": "",
  "bookingToken": "7FGHFN&k7ZUUEM2MDI5NzE1ODYyN0QzMTIyMDI2wNkkMmI2ZmQzODYtNzE2MC00ZDY3LTg5ZTYtMmE1MDBlYWI1NTc2"
}
```
### BookAfterHold response (HTTP 200, 17616 ms, 2026-12-03T13:05:51.251Z)
```json
{
  "supplier": "AirCairo",
  "pnr": "7FGHFN",
  "gdsPNR": "",
  "bookingToken": "TPC60297158627D3122026",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408218970",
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
      "departureDateTime": "2027-01-15T22:40:00",
      "arrivalDateTime": "2027-01-16T01:45:00",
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
        "first": "REYESCU",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CTCPAX2_1",
      "travelDocument": {
        "name": {
          "first": "REYESCU",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": null,
        "expirationDate": null,
        "issuanceDate": null,
        "documentNumber": "P9220265",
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
    "offerId": "d33cd452-388c-46e8-8217-624afac4daae",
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
  "emdTickets": null,
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## AirIndia
- Route searched: BOM-DEL; holdable offers (canBeHeld): 0/93
- Evidence log: `void-64080/hb/hb-AirIndia-forced.json`
- Note: Hold forced once on offer 0 despite canBeHeld=false

### Hold request
```json
{
  "fareConfirmResponseId": "95944255-0d1e-4097-b426-cd6aee3137e1",
  "SelectedOfferId": "c06d98fb-ec07-4995-b363-b017580ddd3a&yAneY9IAAEM4/iaTmZGW2UhTVmhfTnpBek9YNGdmbjVDVDAxX01ERXZNVFV2TWpBeU55QXhORG8wTlg1RVJVeBwA/1V6b3dNSDVf2ShNSDVZZm41Sk5YNVlUbEpCTURFMWZrNVNNREJfZmpCX00zNV9XQ0V3wKNCT02jREVMwJfZJDgxYjhkZWExLWY5N2ItNDIwYi04ZTU2LTdiOWIzOWM0NWJkYhOBpwA3FJR9APQFAJHZPE5qTTVNelUyTWpFeE1EQXcEAP8WSVVsWUlUY3dNemtoSUNGQ1QwMGhSRVZNSVRreE9ESTVORFUtgT8AKxSciABg1v9rSjDsBgD0AVCQoTKhMcyHoklYpDcwMzkIAI+kN004RoHZMGABEv8GQS0tfkJPTX5ERUyTokVDAJHaHkBfAQAy/wggSW50ZXJuYXRpb25hbCBGbGlnaHRzIFwAMv8TXyBYcHJlc3MgTGl0ZSAoUHJvZHVjdCBDbGFzcyAtIExUKWgANfYTSGFuZCBCYWdnYWdlOiA3IEtnIEluZmFudCBDaGVjay1Jbh4AP05pbBYABPEQUmVzY2hlZHVsZTogSU5SIDQwMDAKLy0gQ2FuY2VsbCQB8QMgRmVlczogSW5kaWEgUWF0YXIrAEM1NTAwFQAxVUFFEwAlNjATAHJCYWhyYWluFwAGKgA8S1NBEwA9T21hJwCcU2luZ2Fwb3JlLQBhS3V3YWl0FgAWN1YAoUJhbmdsYWRlc2gaAADFAAOaAFxOZXBhbBUAUFRoYWlsPwEA8gAQNkcA+ghTZWF0IDogQ2hhcmdlYWJsZSBNZWFscxMAA9oBT1ZhbHXbAQD+B0VDKSBGcmllbmRzIGFuZCBGYW1pbHkDAu9GTSkgUmV0dXJuIEZhckkAAB9OJAJjIDEwQwIMPAIiICj3AfQEdG8gT3RoZXIgQ291bnRyaWVzKRICNy0tPrABETJHAAI1AAAaAAAbAgwUAAAFAgwUAAEGAgwVAAPuAQwXAARcAgwYAAKcAgwWAAcdAhsznQACHgIMMQAFHwICGQAOEwELCgEyIHRvbgInKToJAQD9AAIHAQJHAAAJAQwUAATJAAwYAAP4AAYXAAK5AAEkAQwVAAL1AAwWAABjAQwUAAcmAwwbAAIJAQwWAAUJAQYZAALMAA8eBNwPJQUFDzYEGU5GbGV4DQQvT0YQBmIP7AP///8XP05JTOQDGj5CaXrjAy9WVuMDqRs0MgcAxgYMFAAAbAYMFAABqwYMFQAD1wYMFwAEBgcMGAAC2gYMFgAHxgYMGwACxgYMFgAFxgYCGQAPzwcuAkcAAAkBBhcHAhQABMkADBgAA/gADBcAASQBDBUAAvUADBYAAGMBDBQABwkBDBsAAgkBDBYABQkBDBkAD88H+zZGcmX/CwENAJ9Db3Jwb3JhdGXGBwQvRlPjA6kCXAoCqwoAGgIA2gIMFAAAgAIMFAABvwIMFQAD6wIMFwAEGgMMGAAC7gIMFgAH2gIMGwAC2gICFgAPygMuAkcAAPAAAPgAAgIBAhQABLAADBgAA98ADBcAAQsBDBUAAtwADBYAAEoBDBQAD5kLMQK4AA/KAxAVOBwPAPkAAAIPBhIABPcAChYAALMAChIAAfAAChMABgIOChgAAzIBChUAB/EAChkAAt8BChQABbcEBBcACI8LB6MHtDUwCiUgb2ZmIG9uhRFyUHJpbWUgJsYD9QNmb3Igc3RhbmRhcmQgc2VhdHPlDwEgAAbmAw/iDwQvU03nA/9jApgDADQDBQoCA+0CC+gSD5kPHgJHAAAHAwBeAAJoAAIUAAQJAwwYAAPOAgwXAAEQAwwVAA8ABIQQMvASAuwAAPoAAFUDBxMABPkACxcABAMEByoAAfQACycACgUEBy0AAzgBCy8ACwcEBzAABggEBxUABf8BBUcACAoEEDHYAA6uCw/9Aw8H9RMfXwEAMp8gRG9tZXN0aWNbFrgMbAcCVBYPcRYLD0MWAAdiFgi8AQDRARMzehYOwwEPixUiX1NhbGVzYhUEn0VQKSBQcm9tbyAABL9CVCkgRGVmZW5jZSIABC9ERu0Vkg62ASIxNVMFDykYCQ+4AU8PRwsDDw0TSw8MATkiMzUmGQjEAgeKCAdSBA+8AgcPLRBgDgMBHzIPAk0BWgkEBQEBDQAGZwkPBgIDD00NSw4DAQ8SAycPBQIDBsMED5EKBgJ9Cg+aBg8LMAEPlwpiDzEBOQCjBwBdHDAoVXA0GbAxIGRheSBwcmlvcg8AkGRlcGFydHVyZSAbCpYcA2oBAzgAqDIgaG91cnMgb2Y0AA84BhEPfx849gGSqzcgS2lsb2dyYW1zrDE1DQD/GZbZJGM5NDg3MDI3LTBiODQtNGFmOS05MDQzLWNlM2VjNWNiNTZhM5GMADfxDZGWo0FEVJKmMTYzNi4wo0lOUpKpMTAwMS4wMDAPAKOYkqJZUZKlODUwHwCTpENVVEWSpDc1EACEo1JDU5KlMTAgAIOiSU6SpTIwNx8AZaJQMpKlMl0AZKJQTpKkNmsAk6RDR1NUkqQ1MS0AKaRTEAAvkZVgICsPLyAfD1kBN/UDp0VDT05PTVmhWJCYkqkyNjM3UwEPbgEOMaM4NXwBA2wBMaI3NZkBAWoBIqMxmAEBaAFBozIwNxsAAGYBQ6MyMzYNAEJOkqI2DAACYgExojUxGgACYAEDDgD1BJDCwMIAw4GoTUNGQlJGUS3cACoMABXAAQAgkMAhAvAAwJDA3AATAAAAAMAAxwz/CQDwCf////GIbgkAwMDAAADAwsDAAcDAkJABkBAAEcARAAECABDCEAAPgSH///////////////////////////////////////9PQMtApJp4HvAjAAEAANm4ZXlKaGJHY2lPaUpJVXpJMU5pSXNJblI1Y0NJNklrcFhWQ0o5LmV5SnpkV0klAPAxUFZFRWlMQ0pxZEdraU9pSTNaRGt5TXpOaFppMWxObU13TFdZeU5UZ3RZVEZrTWkxaFlUQXpOREExWWpZek1ESTwAQHBjM01MAPJka2IzUlNSVm9nUVZCSkluMC5iaUg2b3BWQ0xxc0NnLURTTF9WdnJMUzU5RnpJOHlNMWhLem1HUTAtQ1dngaRQQVgwmgGTp1FUWlpYTkyoTW9oYW1tZWSmVGVzdGVy1v8mSK8AAQGgmsCg1/+Fg7AAcSmr8goA+wFeDT1yqFA5MjU3NDE3AQCgih/wKKJFR8CiRUeggaE0k7VhaG1lZC5hbGlAdWFlbWFpbC5jb22Toys5MKo1MzI0ODE3MzA2qFBlcnPKQPAilLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRQ==",
  "supplier": "AirIndia",
  "credentialsSelector": "EGY",
  "selectedBundles": [
    {
      "journeyKey": "SVh_NzAzOX4gfn5CT01_MDEvMTUvMjAyNyAxNDo0NX5ERUx_MDEvMTUvMjAyNyAxNzowMH5_",
      "selectedBundleCode": "DEL"
    }
  ],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 409, 82 ms, 2026-12-03T13:18:52.866Z)
```json
{
  "Status": 409,
  "TransactionId": "82093a76-5fdb-41a7-9add-9c9bb8bbebc9",
  "ErrorCode": "OperationNotSupported",
  "ErrorMessage": "This action is not currently supported by the selected supplier.",
  "Context": [
    {
      "Name": "OperationNotSupported",
      "Value": "AirIndia does not exists"
    }
  ]
}
```

## Amadeus
- Route searched: CAI-JED; holdable offers (canBeHeld): 66/66
- Evidence log: `void-64080/hb/hb-Amadeus.json`

### Hold request
```json
{
  "fareConfirmResponseId": "e5a4d419-ae73-46a7-ba02-4cdda939fb34",
  "SelectedOfferId": "e62ea743-b440-4274-ac3b-c70e37916eef&lMCBpFBBWDCaAZOnUlhRS05RWqhNb2hhbW1lZKZUZXN0ZXLW/yZIrwABAaE0mpOnUlhRS05RWqhNb2hhbW1lZKZUZXN0ZXKiRUfX/4WDsABxKavy1/+Fg7AAXg09cqhQOTI3MTE4NQEBokVH1v8mSK8AokVHwKJFR6JFR4GhNJO1YWhtZWQuYWxpQHVhZW1haWwuY29tk6MrOTCqNTMyNDgxNzMwNqhQZXJzb25hbJSxQWwgTWFqYXosIFNoYXJqYWiyQnVpbGRpbmcgMywgQXB0IDE1p1NoYXJqYWiiQUWfgaExkZmUpjE1MDEyN6QwMTA1pjE1MDEyN6QwNDE1kaNDQUmRo0pFRJKiTVOiTVOSozY3M6FUkaExoTHAwAEAAMDAksDAgbJDQUktSkVELTY3My0xNTAxMjfMgoGuMS0gdW5pdHMoYmFncymvMSAgdW5pdHMoYmFncykgAMCRolJBrU5vdFJlZnVuZGFibGWBskNBSS1KRUQtNjczLTE1MDEyN6ZNUy82NzPA",
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 200, 8187 ms, 2026-12-03T13:06:22.812Z)
```json
{
  "supplier": "Amadeus",
  "pnr": "7FH5E3",
  "gdsPNR": "7FH5E3",
  "bookingToken": "7FH5E3&yAJOY9IAAAL6+AaXga4xLSB1bml0cyhiYWdzKZKvMSAQABsgIADwGZSjRUdQoJGYpzk1MjMuMDCnMjA3Mi4wMAGfkpGiQUORkqY2MDAuMDAnAAASAHBEkZKnMTE2KwADEwCWVkGRkqczMjQ1JgBXVkKRkqQQAHdUUpGSpjE1SAAgR08SACYwOTQAEERsABgxbABnU0+RkqUxRwB2Q0GRkqU1NDQAEENoAACuAAOLACBFQp4AETbJAAQTAAJXABY4NQAgRU17AAiNACBUSWkAFjEjACBTRSMAIzE2EgDwEJeSkZOjUEVOo1dFQ6IxQZGuTk9OLVJFRlVOREFCTEUeADRMVEQeAPQJsiAtIFNFRSBTQUxFUyBSU1ROU5KRk6EwIADwHdk4QkFHL1NFQVQvU0VSVklDRVMgQVQgQSBDSEFSR0UgTUFZIEJFIEFWQUlMXwCpLUVOVEVSIEZYS0cA+ge2Q0FUMzUgTkVHT1RJQVRFRCBGQVJFawD5CrhUSUNLRVQgU1RPQ0sgUkVTVFJJQ1RJT05KAKqqQkcgQ1hSOiBNPgDxGdk7UFJJQ0VEIFdJVEggVkFMSURBVElORyBDQVJSSUVSIE1TIC0gUkUmAPA7IElGIERJRkZFUkVOVCBWQ5GTkZSjVFJJo0VHT6JQVqNBRFSRlaExoTDCoU7AkZLAkZShVMDAkaFNkZOiUEGhMsORkZGRkZKiU1QlAPAkrU5vdFJlZnVuZGFibGWRlKdSWFFLTlFaplRFU1RFUqhNb2hhbW1lZKJFR9b/a0lhgMDA",
  "voidCapability": "None",
  "holdExpirationDate": "2027-01-15T00:00:00+02:00",
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "08da649a-bfd8-4e47-98e5-ab26745c59e0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "CAI-JED-673-150127"
      ]
    }
  },
  "flightSegments": {
    "CAI-JED-673-150127": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2027-01-15T01:05:00",
      "arrivalDateTime": "2027-01-15T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "TRIEGO-ADT": {
      "priceClassName": "TRIEGO",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "NON-REFUNDABLE",
        " - SEE SALES RSTNS",
        "BAG/SEAT/SERVICES AT A CHARGE MAY BE AVAILABLE-ENTER FXK",
        "CAT35 NEGOTIATED FARES",
        "TICKET STOCK RESTRICTION",
        "BG CXR: MS",
        "PRICED WITH VALIDATING CARRIER MS - REPRICE IF DIFFERENT VC"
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
    "2-ADT": {
      "title": "MR",
      "name": {
        "first": "RXQKNQZ",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "2",
      "travelDocument": {
        "name": {
          "first": "RXQKNQZ",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9271185",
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
    "offerId": "c9cc5d6a-011b-4582-8cdc-c69ac4d623e3",
    "offerJourneys": [
      "08da649a-bfd8-4e47-98e5-ab26745c59e0"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "2-ADT",
        "paxTotalAmount": {
          "amount": 9523,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 7451,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 2072,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "AC",
            "amount": {
              "amount": 600,
              "currency": "EGP"
            }
          },
          {
            "code": "AD",
            "amount": {
              "amount": 1163,
              "currency": "EGP"
            }
          },
          {
            "code": "VA",
            "amount": {
              "amount": 3245,
              "currency": "EGP"
            }
          },
          {
            "code": "VB",
            "amount": {
              "amount": 5,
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
              "amount": 109,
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
              "amount": 54,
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
              "amount": 1623,
              "currency": "EGP"
            }
          },
          {
            "code": "EC",
            "amount": {
              "amount": 108,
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
              "amount": 11,
              "currency": "EGP"
            }
          },
          {
            "code": "SE",
            "amount": {
              "amount": 116,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI-JED-673-150127",
            "priceClassRefId": "TRIEGO-ADT",
            "baggageDetailsRefId": "1- units(bags)",
            "cabinCode": "Economy",
            "rbd": "T"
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
        "amount": 9523,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 7451,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 2072,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "AC",
          "amount": {
            "amount": 600,
            "currency": "EGP"
          }
        },
        {
          "code": "AD",
          "amount": {
            "amount": 1163,
            "currency": "EGP"
          }
        },
        {
          "code": "VA",
          "amount": {
            "amount": 3245,
            "currency": "EGP"
          }
        },
        {
          "code": "VB",
          "amount": {
            "amount": 5,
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
            "amount": 109,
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
            "amount": 54,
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
            "amount": 1623,
            "currency": "EGP"
          }
        },
        {
          "code": "EC",
          "amount": {
            "amount": 108,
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
            "amount": 11,
            "currency": "EGP"
          }
        },
        {
          "code": "SE",
          "amount": {
            "amount": 116,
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
  "isBspCommissionApplied": true,
  "diRemarks": [],
  "emdTickets": {}
}
```

### BookAfterHold request
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "pnr": "7FH5E3",
  "gdsPNR": "7FH5E3",
  "bookingToken": "7FH5E3&yAJOY9IAAAL6+AaXga4xLSB1bml0cyhiYWdzKZKvMSAQABsgIADwGZSjRUdQoJGYpzk1MjMuMDCnMjA3Mi4wMAGfkpGiQUORkqY2MDAuMDAnAAASAHBEkZKnMTE2KwADEwCWVkGRkqczMjQ1JgBXVkKRkqQQAHdUUpGSpjE1SAAgR08SACYwOTQAEERsABgxbABnU0+RkqUxRwB2Q0GRkqU1NDQAEENoAACuAAOLACBFQp4AETbJAAQTAAJXABY4NQAgRU17AAiNACBUSWkAFjEjACBTRSMAIzE2EgDwEJeSkZOjUEVOo1dFQ6IxQZGuTk9OLVJFRlVOREFCTEUeADRMVEQeAPQJsiAtIFNFRSBTQUxFUyBSU1ROU5KRk6EwIADwHdk4QkFHL1NFQVQvU0VSVklDRVMgQVQgQSBDSEFSR0UgTUFZIEJFIEFWQUlMXwCpLUVOVEVSIEZYS0cA+ge2Q0FUMzUgTkVHT1RJQVRFRCBGQVJFawD5CrhUSUNLRVQgU1RPQ0sgUkVTVFJJQ1RJT05KAKqqQkcgQ1hSOiBNPgDxGdk7UFJJQ0VEIFdJVEggVkFMSURBVElORyBDQVJSSUVSIE1TIC0gUkUmAPA7IElGIERJRkZFUkVOVCBWQ5GTkZSjVFJJo0VHT6JQVqNBRFSRlaExoTDCoU7AkZLAkZShVMDAkaFNkZOiUEGhMsORkZGRkZKiU1QlAPAkrU5vdFJlZnVuZGFibGWRlKdSWFFLTlFaplRFU1RFUqhNb2hhbW1lZKJFR9b/a0lhgMDA"
}
```
### BookAfterHold response (HTTP 200, 13648 ms, 2026-12-03T13:06:36.460Z)
```json
{
  "supplier": "Amadeus",
  "pnr": "7FH5E3",
  "gdsPNR": "7FH5E3",
  "bookingToken": "7FH5E3&yAJOY9IAAAL6+AaXga4xLSB1bml0cyhiYWdzKZKvMSAQABsgIADwGZSjRUdQoJGYpzk1MjMuMDCnMjA3Mi4wMAGfkpGiQUORkqY2MDAuMDAnAAASAHBEkZKnMTE2KwADEwCWVkGRkqczMjQ1JgBXVkKRkqQQAHdUUpGSpjE1SAAgR08SACYwOTQAEERsABgxbABnU0+RkqUxRwB2Q0GRkqU1NDQAEENoAACuAAOLACBFQp4AETbJAAQTAAJXABY4NQAgRU17AAiNACBUSWkAFjEjACBTRSMAIzE2EgDwEJeSkZOjUEVOo1dFQ6IxQZGuTk9OLVJFRlVOREFCTEUeADRMVEQeAPQJsiAtIFNFRSBTQUxFUyBSU1ROU5KRk6EwIADwHdk4QkFHL1NFQVQvU0VSVklDRVMgQVQgQSBDSEFSR0UgTUFZIEJFIEFWQUlMXwCpLUVOVEVSIEZYS0cA+ge2Q0FUMzUgTkVHT1RJQVRFRCBGQVJFawD5CrhUSUNLRVQgU1RPQ0sgUkVTVFJJQ1RJT05KAKqqQkcgQ1hSOiBNPgDxGdk7UFJJQ0VEIFdJVEggVkFMSURBVElORyBDQVJSSUVSIE1TIC0gUkUmAPA7IElGIERJRkZFUkVOVCBWQ5GTkZSjVFJJo0VHT6JQVqNBRFSRlaExoTDCoU7AkZLAkZShVMDAkaFNkZOiUEGhMsORkZGRkZKiU1QlAPAkrU5vdFJlZnVuZGFibGWRlKdSWFFLTlFaplRFU1RFUqhNb2hhbW1lZKJFR9b/a0lhgMDA",
  "voidCapability": "None",
  "creationDate": "2026-12-03T13:06:00",
  "tickets": {
    "PAX-TESTER|P9271185": {
      "ticketStatus": "Booked",
      "ticketNumber": "0774831016628",
      "carrierCode": "MS"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "4555a272-735d-4bba-b3fe-844025a74d55": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "CAI_JED_673_150127"
      ]
    }
  },
  "flightSegments": {
    "CAI_JED_673_150127": {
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
    "TRIEGO-ADT": {
      "priceClassName": "TRIEGO",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        "NON-REFUNDABLE",
        " - SEE SALES RSTNS",
        "BAG/SEAT/SERVICES AT A CHARGE MAY BE AVAILABLE-ENTER FXK",
        "CAT35 NEGOTIATED FARES",
        "TICKET STOCK RESTRICTION",
        "BG CXR: MS",
        "PRICED WITH VALIDATING CARRIER MS - REPRICE IF DIFFERENT VC"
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
    "PAX-TESTER|P9271185": {
      "title": "MR",
      "name": {
        "first": "RXQKNQZ",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "2",
      "travelDocument": {
        "name": {
          "first": "RXQKNQZ",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42",
        "documentNumber": "P9271185",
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
    "offerId": "43fe0dfd-43a3-48ff-b3de-0e72f9c69a99",
    "offerJourneys": [
      "4555a272-735d-4bba-b3fe-844025a74d55"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX-TESTER|P9271185",
        "paxTotalAmount": {
          "amount": 9523,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 7451,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 2072,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "AC",
            "amount": {
              "amount": 600,
              "currency": "EGP"
            }
          },
          {
            "code": "AD",
            "amount": {
              "amount": 1163,
              "currency": "EGP"
            }
          },
          {
            "code": "VA",
            "amount": {
              "amount": 3245,
              "currency": "EGP"
            }
          },
          {
            "code": "VB",
            "amount": {
              "amount": 5,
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
              "amount": 109,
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
              "amount": 54,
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
              "amount": 1623,
              "currency": "EGP"
            }
          },
          {
            "code": "EC",
            "amount": {
              "amount": 108,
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
              "amount": 11,
              "currency": "EGP"
            }
          },
          {
            "code": "SE",
            "amount": {
              "amount": 116,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI_JED_673_150127",
            "priceClassRefId": "TRIEGO-ADT",
            "baggageDetailsRefId": "1- units(bags)",
            "cabinCode": "Economy",
            "rbd": "T"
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
        "amount": 9523,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 7451,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 2072,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "AC",
          "amount": {
            "amount": 600,
            "currency": "EGP"
          }
        },
        {
          "code": "AD",
          "amount": {
            "amount": 1163,
            "currency": "EGP"
          }
        },
        {
          "code": "VA",
          "amount": {
            "amount": 3245,
            "currency": "EGP"
          }
        },
        {
          "code": "VB",
          "amount": {
            "amount": 5,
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
            "amount": 109,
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
            "amount": 54,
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
            "amount": 1623,
            "currency": "EGP"
          }
        },
        {
          "code": "EC",
          "amount": {
            "amount": 108,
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
            "amount": 11,
            "currency": "EGP"
          }
        },
        {
          "code": "SE",
          "amount": {
            "amount": 116,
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
  "isBspCommissionApplied": true,
  "diRemarks": []
}
```

## AmadeusNDC
- Route searched: CAI-JED; holdable offers (canBeHeld): 32/32
- Evidence log: `void-64080/hb/hb-AmadeusNDC.json`

### Hold request
```json
{
  "fareConfirmResponseId": "9617ce9a-afa8-443d-9c53-4303813d1539",
  "SelectedOfferId": "TOxHMGk2xJQuebzFGOOud3VD.1_1A_24c1d1b7-1911-4cfd-abb4-11dd3b225373_1A_1A_TPID_CikIAhIjMUgyU01aX1JIMUdOSkhYN0JKTTBSTE9IOTgwNllWWUREUDkYAQ==&3AAQ2YpUT3hITUdrMnhKUXVlYnpGR09PdWQzVkQuMV8xQV8yNGMxZDFiNy0xOTExLTRjZmQtYWJiNC0xMWRkM2IyMjUzNzNfMUFfMUFfVFBJRF9DaWtJQWhJak1VZ3lVMDFhWDFKSU1VZE9Ta2hZTjBKS1RUQlNURTlJT1Rnd05sbFdXVVJFVURrWUFRPT2iU02oTk9UX1VTRUSRk9lAMUFfVFBJRF9DQUVTSlRGSU1sTk5XbDlTU0RGSFRrcElXRGRDU2swd1VreFBTRGs0TURaWlZsbEVSRkE1TFRFPZGhMQCRmaExo0FEVMDW/yZIrwCiRUeiRUeTkqhQZXJzb25hbLVhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZ2oUDkyMDc2MjeoUGFzc3BvcnSiRUeiRUeiTVKnSkNXTUVTTqhNb2hhbW1lZKZUZXN0ZXLHDP8AAAAA////8YhuCQCiRUekTWFsZdf/hYOwAF4NPXLX/4WDsABxKavylqJNUqdKQ1dNRVNOplRlc3Rlctb/JkivAKJFR6RNYWxlmMDAwMDAwsDCgaRTRUcznKNDQUmjSkVE1v9rMwvs1v9rMzdIoVOhTn2iU02jNDcxolNNozQ3MaMzMjABAADAgIABwNkkYjNjNzU4ZGYtZmZjYi00ZDdiLWFiNGItMGQwYjJiZGU0NWRm",
  "supplier": "AmadeusNDC",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 200, 9846 ms, 2026-12-03T13:06:54.314Z)
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "7FGSQX",
  "gdsPNR": "7FGY5U",
  "bookingToken": "SM3817FGSQX00&x9Vj0gAAANDyFpeBqFA5MjA3NjI3mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCWcSmr8qJFR6Exp0pDV01FU06BoTGTtWFobWVkLmFsaUB1YWVtYWlsLmNvbZOoUGVyc29uYWyjKzkwqjUzMjQ4MTczMDaUsUFsIE1hamF6LCBTaGFyamFoskJ1aWxkaW5nIDMsIEFwdCAxNadTaGFyamFookFFkQHCkZSnMTA2MDIuOK1TTTM4MTdGR1NRWDAwolNNo0VHUKNFR1nX/4hJ8pBrEWlt",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-05T13:00:00+00:00",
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
      "departureDateTime": "2026-12-29T01:25:00",
      "arrivalDateTime": "2026-12-29T04:30:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "471",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "471",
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
        "CAI SM JED78.91NUC78.91END ROE54.486"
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
        "first": "JCWMESN",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "1",
      "travelDocument": {
        "name": {
          "first": "JCWMESN",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9207627",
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
    "offerId": "ab5f7443-03da-4c35-8512-45b2488339c7",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 10602.8,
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
          "amount": 6302.8,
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
              "amount": 163,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3948,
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
              "amount": 1352,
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
        "amount": 10602.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6302.8,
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
            "amount": 188,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3948,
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
            "amount": 1352,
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
          "code": "E3",
          "amount": {
            "amount": 116,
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

### BookAfterHold request
```json
{
  "supplier": "AmadeusNDC",
  "credentialsSelector": "EGY",
  "pnr": "7FGSQX",
  "gdsPNR": "7FGY5U",
  "bookingToken": "SM3817FGSQX00&x9Vj0gAAANDyFpeBqFA5MjA3NjI3mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCWcSmr8qJFR6Exp0pDV01FU06BoTGTtWFobWVkLmFsaUB1YWVtYWlsLmNvbZOoUGVyc29uYWyjKzkwqjUzMjQ4MTczMDaUsUFsIE1hamF6LCBTaGFyamFoskJ1aWxkaW5nIDMsIEFwdCAxNadTaGFyamFookFFkQHCkZSnMTA2MDIuOK1TTTM4MTdGR1NRWDAwolNNo0VHUKNFR1nX/4hJ8pBrEWlt"
}
```
### BookAfterHold response (HTTP 200, 15801 ms, 2026-12-03T13:07:10.115Z)
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "7FGSQX",
  "gdsPNR": "7FGY5U",
  "bookingToken": "SM3817FGSQX00&x9Vj0gAAANDyFpeBqFA5MjA3NjI3mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCWcSmr8qJFR6Exp0pDV01FU06BoTGTtWFobWVkLmFsaUB1YWVtYWlsLmNvbZOoUGVyc29uYWyjKzkwqjUzMjQ4MTczMDaUsUFsIE1hamF6LCBTaGFyamFoskJ1aWxkaW5nIDMsIEFwdCAxNadTaGFyamFookFFkQHCkZSnMTA2MDIuOK1TTTM4MTdGR1NRWDAwolNNo0VHUKNFR1nX/4hJ8pBrEWlt",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T13:07:07.1330444Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408222263",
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
      "departureDateTime": "2026-12-29T01:25:00",
      "arrivalDateTime": "2026-12-29T04:30:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "471",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "471",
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
        "first": "JCWMESN",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "1",
      "travelDocument": {
        "name": {
          "first": "JCWMESN",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9207627",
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
    "offerId": "666a6de8-2f65-46b8-8c56-9f5eb9e70fc8",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 10602.8,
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
          "amount": 6302.8,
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
              "amount": 163,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3948,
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
              "amount": 1352,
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
        "amount": 10602.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6302.8,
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
            "amount": 188,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3948,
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
            "amount": 1352,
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
          "code": "E3",
          "amount": {
            "amount": 116,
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

## EgyptAir
- Route searched: CAI-JED; holdable offers (canBeHeld): 32/32
- Evidence log: `void-64080/hb/hb-EgyptAir-c.json`
- Note: First attempt (2027-01-15) returned 0 offers; rerun on 2027-01-20 worked.

### Hold request
```json
{
  "fareConfirmResponseId": "e68ffa9f-f207-434f-a23d-7c109f0a9bbb",
  "SelectedOfferId": "1H2MSZ_UYIZVKW3UXQQY7VEK7RN71GUB1B8&yAMnY9IAAAR1/xzcABTZIzFIMk1TWl9VWUlaVktXM1VYUVFZN1ZFSzdSTjcxR1VCMUI4ok1TKAASP4HZKU4AEPWqLTFfQURUkaRQQVgxpzkxMDkuMDCjRUdQ2SQ0NDAwZTQxOS01NmU1LTQzMzAtODRhZS0wYzk4Nzk1YmZiNTGBpFNFRzKdo0NBSaNKRUTW/2tQCDzW/2tQNMShU6ExzL6iTVOjNjczok1TozY3M6MzMzOkRkxUMZ3ZVzI1JS01MCUgKGZvciBpbnRlcm5hdGlvbmFsIGZsaWdodHMpLCAxNTAtMjUwIE1JTEVTIChmb3IgZG9tZXN0aWMmAPMLIEFXQVJEX0FDQ1JVQUy5bm90IGFsbG93ZWQaAPAPVVBHUkFERdk5Q2hhcmdlIHdpbGwgYXBwbHkgb3IgMAD/E3JlZnVuZGFibGUgQ0FOQ0VMX0FGVEVSREVQQVJUVVJF2To7ABhmQkVGT1JFPAAfNjwAGN9OT1NIT1dGSVJTVNk7OAAezlNVQlNFUVVFTlTZJz0AbENIQU5HRdoAHygpAAYLyAD5DLlOb3QgaW5jbHVkZWQgTE9VTkdFQUNDRVNTvhoA/wNQUklPUklUWV9CT0FSRElOR70fAAOOQ0hFQ0tJTr+AANBTRUFUU0VMRUNUSU9OewHzBmVja2VkIHwgMSBQaWVjZShzKSB8IBcA8AFCYWcgQkFHR0FHRUFMTE9XvwECXACARUQBAACSkZ3bAhAwBQD/KDGjQURU1v8mSK8AoTTAok1Sk6dDVFZRTVBGqE1vaGFtbWVkplRlc3RlcqRNYWxlokVHokVHwJomAAbSokVH1/+Fg7AAcSmr8goA9AdeDT1yqFA5MjI5MzM1qFBhc3Nwb3J0TwACfADwfqJFR5GYoTSkQ1RDMbVhaG1lZC5hbGlAdWFlbWFpbC5jb23AwJPAoys5MKo1MzI0ODE3MzA2wJSxQWwgTWFqYXosIFNoYXJqYWiyQnVpbGRpbmcgMywgQXB0IDE1p1NoYXJqYWiiQUXApEZMVDGRlKNKRUSjQ0FJpkNBSUpFRJGkRkxUMaNFQ0+hVKFNwA==",
  "supplier": "EgyptAir",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 200, 11797 ms, 2026-12-03T13:14:39.269Z)
```json
{
  "supplier": "EgyptAir",
  "pnr": "XJNWCR",
  "gdsPNR": "",
  "bookingToken": "XJNWCR&k7ZUUEM2MDQzNjE1ODYyOUQzMTIyMDI2wNkkNDQwMGU0MTktNTZlNS00MzMwLTg0YWUtMGM5ODc5NWJmYjUx",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-03T19:14:00+02:00",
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
      "departureDateTime": "2027-01-20T01:05:00",
      "arrivalDateTime": "2027-01-20T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "333"
    }
  },
  "priceClasses": {
    "BASIC": {
      "priceClassName": "ECONOMY BEST BUY",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "AWARD_ACCRUAL - 25%-50% (for international flights), 150-250 MILES (for domestic flights) ",
        "AWARD_UPGRADE - not allowed ",
        "BAGGAGEALLOWANCE_CHECKED - 1X23KG (for international flights), 1X23KG (for domestic flights) ",
        "CANCEL_AFTERDEPARTURE - Charge will apply or not refundable ",
        "CANCEL_BEFOREDEPARTURE - Charge will apply or not refundable ",
        "CANCEL_NOSHOWFIRST - Charge will apply or not refundable ",
        "CANCEL_NOSHOWSUBSEQUENT - Charge will apply or not refundable ",
        "CHANGE_AFTERDEPARTURE - Charge will apply ",
        "CHANGE_BEFOREDEPARTURE - Charge will apply ",
        "LOUNGEACCESS - Not included ",
        "PRIORITY_BOARDING - Not included ",
        "PRIORITY_CHECKIN - Not included ",
        "SEATSELECTION - Charge will apply "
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
        "first": "CTVQMPF",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CTCPAX2_1",
      "travelDocument": {
        "name": {
          "first": "CTVQMPF",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": null,
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": null,
        "documentNumber": "P9229335",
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
    "offerId": "92d126b8-651e-4336-aed1-df44e287afff",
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
  "emdTickets": {}
}
```

### BookAfterHold request
```json
{
  "supplier": "EgyptAir",
  "credentialsSelector": "EGY",
  "pnr": "XJNWCR",
  "gdsPNR": "",
  "bookingToken": "XJNWCR&k7ZUUEM2MDQzNjE1ODYyOUQzMTIyMDI2wNkkNDQwMGU0MTktNTZlNS00MzMwLTg0YWUtMGM5ODc5NWJmYjUx"
}
```
### BookAfterHold response (HTTP 200, 19798 ms, 2026-12-03T13:14:59.067Z)
```json
{
  "supplier": "EgyptAir",
  "pnr": "XJNWCR",
  "gdsPNR": "",
  "bookingToken": "TPC60436158629D3122026",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "772453756912",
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
      "departureDateTime": "2027-01-20T01:05:00",
      "arrivalDateTime": "2027-01-20T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "333"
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
        "first": "CTVQMPF",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CTCPAX2_1",
      "travelDocument": {
        "name": {
          "first": "CTVQMPF",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": null,
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "0001-01-01T00:00:00",
        "documentNumber": "P9229335",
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
    "offerId": "51bc9024-9624-4755-8104-916be6360ba6",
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
  "emdTickets": null,
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## FlyNas
- Route searched: CAI-JED; holdable offers (canBeHeld): 0/7
- Evidence log: `void-64080/hb/hb-FlyNas-forced.json`
- Note: Hold forced once on offer 0 despite canBeHeld=false

### Hold request
```json
{
  "fareConfirmResponseId": "e5d785dd-e04b-45ca-b603-642f4f49540b",
  "SelectedOfferId": "aac84912-1a81-4e38-ac32-ab11957193ef&yAQjY9IAAAUT+EGewNkkYWE2ZDNiNTEtODJjMS00ZmRiLWE0MWMtMjQ4ZjM0MTQ1ZWFkkZfA2TZYWX4gNTY2fiB+fkNBSX4xMi8yOS8yMDI2IDA4OjIwfkpFRBUAzzExOjMwfn7AkdwAGT4AJvAOuzB+SH5+WFl+SEZBUkV+MTAxMn5+MH4yNX5+WKSOAJCiWFnW/2szbTAGAPADmbijSkVEo0NBSaJFQ6FIoUikMQAxGQClPgC0wgCgoUigoACRmcAnAAI1AAAGAHFtMJTAolhZVADwDMDcACgAozMyMKNORU+hMcy0AMChM3jCwsIAwCsABDEA8wjAwAAAAMDAoMDCpjMyME1DMcLCwMPDwAEANMPDw2YA0ACRk8CjQURUAaDAwJcQAfNGEMAAwwAAw5GXwADDp0ZaTlJKWUuoTW9oYW1tZWSmVGVzdGVyok1SwJwAw6EwwwDDAMOiRUeiRUehMMOR3AARAMOhUKCiRUeoUDkyMDYyODPW/yZIrycAr9f/hYOwAHEpq/JgAA4FLgDDXg09csPCwwDDlQDDTAAAsAAABAD8hsPD2gIdMDExZTE5YjktYjBhMS00OTY3LWI3NTItOGI3YmQ5MjZjYmIyJm5zRFpKR0ZoTm1RellqVXhMVGd5WXpFdE5HWmtZaTFoTkRGakxUSTBPR1l6TkRFME5XVmhaSkdYd05rMldGbCtJRFUyTm40Z2ZuNURRVWwrTVRJdk1qa3ZNakF5TmlBd09Eb3lNSDVLUlVSHAD8NHhNVG96TUg1K3dKSGNBQm5BMlRaWVdYNGdOVFkyZmlCK2ZrTkJTWDR4TWk4eU9TOHlNREkySURBNE9qSXdma3BGUkgcAPAMRXhPak13Zm42N01INUlmbjVZV1g1SVJrRlNSSACwREV5Zm40d2ZqSTEcAPEEcENBMU5qYWlXRm5XLzJzemJURAgA9ihtYmlqU2tWRW8wTkJTYUpGUTZGSW9VaWtNVEF4TWhrQXBVaEdRVkpGd2dDZ29VaWdvQUNSbWNDNACQZGIvYXpPWnVOCACiTnRNSlRBb2xoWnAA9BViQTNBQW9BS016TWpDalRrVlBvVEhNdEFEQW9UTjR3c0xDQU2IABFqkADzFWJUREF3QUFBQU1EQW9NRENwak15TUUxRE1jTEN3TVBEd01EQQQARkR3OE+IANVRQ1JrOENqUVVSVUFhJAD/KENvVERE2SQ3M2Y2YTUzZi0xNWRmLTQyMjItOWZjNy1kZGU2MWNiYTEwN2WRnsCoUGVyc29uYWz4Ag3/FrVhaG1lZC5hbGlAdWFlbWFpbC5jb22uKys5MDUzMjQ4MTczMDYPAAvzGsDAsUFsIE1hamF6LCBTaGFyamFoskJ1aWxkaW5nIDMsIEFwdCAxNcCnHACgokFFwMDCwqEwww==",
  "supplier": "FlyNas",
  "credentialsSelector": "EGY",
  "selectedBundles": [
    {
      "journeyKey": "XY~ 566~ ~~CAI~12/29/2026 08:20~JED~12/29/2026 11:30~~",
      "selectedBundleCode": "PCAI"
    }
  ],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 409, 86 ms, 2026-12-03T13:18:56.992Z)
```json
{
  "Status": 409,
  "TransactionId": "dc67e34e-03ff-498e-b400-4df9abd004b3",
  "ErrorCode": "OperationNotSupported",
  "ErrorMessage": "This action is not currently supported by the selected supplier.",
  "Context": [
    {
      "Name": "OperationNotSupported",
      "Value": "FlyNas does not exists"
    }
  ]
}
```

## Flyadeal
- Route searched: -; holdable offers (canBeHeld): 0/0
- Evidence log: `void-64080/hb/hb-Flyadeal-d.json`
- Note: Searched RUH-JED (2027-01-15, 2026-12-20), RUH-DMM, JED-RUH, RUH-CAI, JED-DMM, CAI-JED: all 0 offers.

## GulfAir
- Route searched: CAI-BAH; holdable offers (canBeHeld): 10/10
- Evidence log: `void-64080/hb/hb-GulfAir-d.json`
- Note: First attempt (CAI-BAH 2027-01-15, 3 offers) failed on Hold: 'Connection reset by peer', then 'booking has already been created (609)'. Second attempt (2027-01-20) succeeded. CAI-KWI returned 0 offers on this run.

### Hold request
```json
{
  "fareConfirmResponseId": "962d9d04-5115-437d-b69c-9347ae9e7ca1",
  "SelectedOfferId": "GF-OFFER-2&yAGsY9IAAAIN9CrcABSqR0YtT0ZGRVItMqJHRtkkZDljNjE4N2ItNjU5ZS00YWZmLWE1Y2UtNTRlZTZjODQ5OWFkga41AP8ISVRFTS0xkaRQQVgxpjk3NS4wMKNTQVJHABSS2SRHRi1HRjgwBQCmMjAyNzAxMjAwNAsA8AM4LU+do0NBSaNCQUjW/2tQNfAGANJuMKEywMzwokdGojgwBgBUozMyUalPAIAxkAEAAJKRnZgAEDAFAP8oMaNBRFTW/yZIrwChNMCiTVKTp0pJTVJGV0GoTW9oYW1tZWSmVGVzdGVypE1hbGWiRUeiRUfAmiYABtKiRUfX/4WDsABxKavyCgD0B14NPXKoUDkyMDA4NjSoUGFzc3BvcnRPAAJ8APZZokVHkZihNKRDVEMxtWFobWVkLmFsaUB1YWVtYWlsLmNvbcDAk8CjKzkwqjUzMjQ4MTczMDbAlLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRcAJASCRlDoBAEIBpqhDQUlCQUgtMZEeANCnRUNPTk9NWaFXoVnA",
  "supplier": "GulfAir",
  "credentialsSelector": "KSA",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 200, 15350 ms, 2026-12-03T13:18:10.377Z)
```json
{
  "supplier": "GulfAir",
  "pnr": "TXFCBF",
  "gdsPNR": "",
  "bookingToken": "TXFCBF&k7ZUUEM2MDUxNzE1ODYzMEQzMTIyMDI2wNkkZDljNjE4N2ItNjU5ZS00YWZmLWE1Y2UtNTRlZTZjODQ5OWFk",
  "voidCapability": "None",
  "holdExpirationDate": null,
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "GF-GF80-1": {
      "origin": "CAI",
      "destination": "BAH",
      "numberOfStops": 0,
      "segmentRefIds": [
        "GF-GF80-GF80-2027012004-2027012008-O"
      ]
    }
  },
  "flightSegments": {
    "GF-GF80-GF80-2027012004-2027012008-O": {
      "origin": "CAI",
      "destination": "BAH",
      "departureDateTime": "2027-01-20T04:20:00",
      "arrivalDateTime": "2027-01-20T08:20:00",
      "departureTerminal": "TERMINAL 2",
      "arrivalTerminal": null,
      "flightTime": 240,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "80",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "80",
      "equipment": "32Q"
    }
  },
  "priceClasses": {
    "ECONOMY LIGHT": {
      "priceClassName": "ECONOMY LIGHT",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "35KG,6KG": {
      "carryOnBaggage": "6 KG",
      "checkInBaggage": "35 KG"
    }
  },
  "passengersList": {
    "PAX1": {
      "title": "MR",
      "name": {
        "first": "JIMRFWA",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CNCT-1",
      "travelDocument": {
        "name": {
          "first": "JIMRFWA",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": null,
        "documentNumber": "P9200864",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": null,
      "age": 36
    }
  },
  "contacts": {
    "CNCT-1": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "",
        "countryDialingCode": "90",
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
    "offerId": "03739d1f-4a27-4471-95a2-7e0ee5f1a907",
    "offerJourneys": [
      "GF-GF80-1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX1",
        "paxTotalAmount": {
          "amount": 975,
          "currency": "SAR"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "SAR"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "SAR"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 404,
          "currency": "SAR"
        },
        "paxBaseAmount": {
          "amount": 571,
          "currency": "SAR"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 241,
              "currency": "SAR"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 11,
              "currency": "SAR"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 11,
              "currency": "SAR"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 113,
              "currency": "SAR"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 7,
              "currency": "SAR"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 8,
              "currency": "SAR"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 1,
              "currency": "SAR"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 8,
              "currency": "SAR"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 4,
              "currency": "SAR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "GF-GF80-GF80-2027012004-2027012008-O",
            "priceClassRefId": "ECONOMY LIGHT",
            "baggageDetailsRefId": "35KG,6KG",
            "cabinCode": "ECONOMY",
            "rbd": "W"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAncillariesAmount": {
        "amount": 0,
        "currency": "SAR"
      },
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "SAR"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 975,
        "currency": "SAR"
      },
      "totalTaxAmount": {
        "amount": 404,
        "currency": "SAR"
      },
      "totalBaseAmount": {
        "amount": 571,
        "currency": "SAR"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 241,
            "currency": "SAR"
          }
        },
        {
          "code": "EG",
          "amount": {
            "amount": 11,
            "currency": "SAR"
          }
        },
        {
          "code": "XK",
          "amount": {
            "amount": 11,
            "currency": "SAR"
          }
        },
        {
          "code": "QH",
          "amount": {
            "amount": 113,
            "currency": "SAR"
          }
        },
        {
          "code": "JK",
          "amount": {
            "amount": 7,
            "currency": "SAR"
          }
        },
        {
          "code": "EQ",
          "amount": {
            "amount": 8,
            "currency": "SAR"
          }
        },
        {
          "code": "O2",
          "amount": {
            "amount": 1,
            "currency": "SAR"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 8,
            "currency": "SAR"
          }
        },
        {
          "code": "O9",
          "amount": {
            "amount": 4,
            "currency": "SAR"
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

### BookAfterHold request
```json
{
  "supplier": "GulfAir",
  "credentialsSelector": "KSA",
  "pnr": "TXFCBF",
  "gdsPNR": "",
  "bookingToken": "TXFCBF&k7ZUUEM2MDUxNzE1ODYzMEQzMTIyMDI2wNkkZDljNjE4N2ItNjU5ZS00YWZmLWE1Y2UtNTRlZTZjODQ5OWFk"
}
```
### BookAfterHold response (HTTP 200, 22404 ms, 2026-12-03T13:18:32.781Z)
```json
{
  "supplier": "GulfAir",
  "pnr": "TXFCBF",
  "gdsPNR": "",
  "bookingToken": "TPC60517158630D3122026",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX1": {
      "ticketStatus": "Booked",
      "ticketNumber": "722137045310",
      "carrierCode": "GF"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "GF-GF80-1": {
      "origin": "CAI",
      "destination": "BAH",
      "numberOfStops": 0,
      "segmentRefIds": [
        "GF-GF80-GF80-2027012004-2027012008-O"
      ]
    }
  },
  "flightSegments": {
    "GF-GF80-GF80-2027012004-2027012008-O": {
      "origin": "CAI",
      "destination": "BAH",
      "departureDateTime": "2027-01-20T04:20:00",
      "arrivalDateTime": "2027-01-20T08:20:00",
      "departureTerminal": "TERMINAL 2",
      "arrivalTerminal": null,
      "flightTime": 240,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "0080",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "0080",
      "equipment": "32Q"
    }
  },
  "priceClasses": {
    "ECONOMY LIGHT": {
      "priceClassName": "ECONOMY LIGHT",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "35KG,6KG": {
      "carryOnBaggage": "6.00 KG",
      "checkInBaggage": "35.00 KG"
    }
  },
  "passengersList": {
    "PAX1": {
      "title": "MR",
      "name": {
        "first": "JIMRFWA",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CNCT-1",
      "travelDocument": {
        "name": {
          "first": "JIMRFWA",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": null,
        "documentNumber": "P9200864",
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
    "CNCT-1": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "",
        "countryDialingCode": "90",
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
    "offerId": "3f2aa556-65df-41b9-841c-b216ea9137df",
    "offerJourneys": [
      "GF-GF80-1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX1",
        "paxTotalAmount": {
          "amount": 975,
          "currency": "SAR"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "SAR"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "SAR"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 404,
          "currency": "SAR"
        },
        "paxBaseAmount": {
          "amount": 571,
          "currency": "SAR"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 241,
              "currency": "SAR"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 11,
              "currency": "SAR"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 11,
              "currency": "SAR"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 113,
              "currency": "SAR"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 7,
              "currency": "SAR"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 8,
              "currency": "SAR"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 1,
              "currency": "SAR"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 8,
              "currency": "SAR"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 4,
              "currency": "SAR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "GF-GF80-GF80-2027012004-2027012008-O",
            "priceClassRefId": "ECONOMY LIGHT",
            "baggageDetailsRefId": "35KG,6KG",
            "cabinCode": "ECONOMY",
            "rbd": "W"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAncillariesAmount": {
        "amount": 0,
        "currency": "SAR"
      },
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "SAR"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 975,
        "currency": "SAR"
      },
      "totalTaxAmount": {
        "amount": 404,
        "currency": "SAR"
      },
      "totalBaseAmount": {
        "amount": 571,
        "currency": "SAR"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 241,
            "currency": "SAR"
          }
        },
        {
          "code": "EG",
          "amount": {
            "amount": 11,
            "currency": "SAR"
          }
        },
        {
          "code": "XK",
          "amount": {
            "amount": 11,
            "currency": "SAR"
          }
        },
        {
          "code": "QH",
          "amount": {
            "amount": 113,
            "currency": "SAR"
          }
        },
        {
          "code": "JK",
          "amount": {
            "amount": 7,
            "currency": "SAR"
          }
        },
        {
          "code": "EQ",
          "amount": {
            "amount": 8,
            "currency": "SAR"
          }
        },
        {
          "code": "O2",
          "amount": {
            "amount": 1,
            "currency": "SAR"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 8,
            "currency": "SAR"
          }
        },
        {
          "code": "O9",
          "amount": {
            "amount": 4,
            "currency": "SAR"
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
  "emdTickets": null,
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## SpiceJet
- Route searched: BOM-DEL; holdable offers (canBeHeld): 18/18
- Evidence log: `void-64080/hb/hb-SpiceJet-b.json`

### Hold request
```json
{
  "fareConfirmResponseId": "d986dcf6-b0e6-4952-abcd-e75d24beef23",
  "SelectedOfferId": "fd04a19a-5d14-47a5-8935-09b2a034dd46&yAQbY9IAAAUL+UGewNkkMmZkZjRlYjQtYjZkMS00ODg4LTg5ZGUtNDA1MTA2OGI4MTAzkZfA2TZTR34gMjUyfiB+fkJPTX4wMS8xNS8yMDI3IDA2OjI1fkRFTBUAvzg6NDV+fsCR3AAZPgAm8A26MH5WfiB+U0d+VkNQTn45OTk5fn4wfjF+flikjQCQolNH1v9rSbu8BgDwA9yMo0RFTKNCT02iREShVqFWpDAAMAEApDwAtMIAoKFWoKAAkZnAJgACNAAABgBxu7yUwKJTR1MA8BDA3AAoAKM3M0ijUVNCojFEzQFKAMChMc0BSsLCwgDALwAENQDzAsDAAAAAwMCgwMKgwsLAw8PAAQA0w8PDZADQAJGTwKNBRFQBoMDAlwwB80YQwADDAADDkZfAAMOnSUlKVUtRWqhNb2hhbW1lZKZUZXN0ZXKiTVLAnADDoTDDAMMAw6JFR6JFR6Eww5HcABEAw6FQoKJFR6hQOTI4MTIxOdb/JkivJwCv1/+Fg7AAcSmr8mAADgUuAMNeDT1yw8LDAMOVAMNMAACwAAAEAP2Gw8PaAhk1M2QyOTZjNC1iZmE4LTRlNWEtYjE1NC1mNWVhZWFjNDhmMmQmbnNEWkpESm1aR1kwWldJMExXSTJaREV0TkRnNE9DMDRPV1JsTFRRd05URXdOamhpT0RFd001R1h3TmsyVTBkK0lESTFNbjRnZm41Q1QwMStNREV2TVRVdk1qQXlOeUF3TmpveU5YNUVSVXgcAP0zT0RvME5YNSt3SkhjQUJuQTJUWlRSMzRnTWpVeWZpQitma0pQVFg0d01TOHhOUzh5TURJM0lEQTJPakkxZmtSRlRIHADQNE9qUTFmbjY2TUg1V0QA8Q1VMGQrVmtOUVRuNDVPVGs1Zm40d2ZqRitmbGlrvADQcUpUUjliL2EwbTd2TggA8QpuY2pLTkVSVXlqUWs5Tm9rUkVvVmFoVnFRQABBQVFDa1AA8RNzSUFvS0ZXb0tBQWtabkFvMFJGVEtOQ1QwM1cvMnRKM0l6CACxdTd5VXdLSlRSNlHYAPQad053QUtBQ2pOek5JbzFGVFFxSXhSTTBCU2dEQW9USE5BVXJDd3NJQXeMAAEIAGBtN3ZNREEBAPMEd01DZ3dNS2d3c0xBdzhQQXdNRAQARlBEdza4ANVBSkdUd0tOQlJGUUJvJAD/KUtoTU1BPdkkNmM5MjViNmYtMWY3Yy00NDBmLWFhYWYtOWEwYWVkZjk2MTYykZ7AqFBlcnNvbmFs9AIN/xa1YWhtZWQuYWxpQHVhZW1haWwuY29trisrOTA1MzI0ODE3MzA2DwAL8xrAwLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTXApxwAoKJBRcDAwsKhMMA=",
  "supplier": "SpiceJet",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 200, 3889 ms, 2026-12-03T13:10:44.375Z)
```json
{
  "supplier": "SpiceJet",
  "pnr": "NGB7WH",
  "gdsPNR": "",
  "bookingToken": "",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-03T19:10:43+02:00",
  "passengersSelectedAncillaries": {
    "0": {
      "segmentsSelectedAncillaries": null,
      "journyesSelectedAncillaries": {}
    }
  },
  "passengersSelectedSeats": {},
  "journeys": {
    "SG~ 252~ ~~BOM~01/15/2027 06:25~DEL~01/15/2027 08:45~~": {
      "origin": "BOM",
      "destination": "DEL",
      "numberOfStops": 0,
      "segmentRefIds": [
        "NA_BOM_20270115T062500_DEL_20270115T084500"
      ]
    }
  },
  "flightSegments": {
    "NA_BOM_20270115T062500_DEL_20270115T084500": {
      "origin": "BOM",
      "destination": "DEL",
      "departureDateTime": "2027-01-15T06:25:00",
      "arrivalDateTime": "2027-01-15T08:45:00",
      "departureTerminal": "1",
      "arrivalTerminal": "1D",
      "flightTime": 140,
      "operatingCarrierCode": "SG",
      "operatingFlightNumber": "252",
      "marketingCarrierCode": "SG",
      "marketingFlightNumber": "252",
      "equipment": "73HQSB"
    }
  },
  "priceClasses": {
    "DD": {
      "priceClassName": "[Retail] Coupon Fare",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "SG~ 252~ ~~BOM~01/15/2027 06:25~DEL~01/15/2027 08:45~~": {
      "carryOnBaggage": "1 piece up to 7 kg (including laptop bag/purse). Dimensions: 55 x 35 x 25 cm (total 115 cm).",
      "checkInBaggage": "1 piece up to 15 kg."
    }
  },
  "passengersList": {
    "0": {
      "title": "MR",
      "name": {
        "first": "IIJUKQZ",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "P",
      "travelDocument": {
        "name": {
          "first": "IIJUKQZ",
          "middle": "MOHAMMED",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9281219",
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
    "P": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "OTHER",
        "countryDialingCode": "++",
        "phoneNumber": "905324817306"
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
    "offerId": "81557b46-9704-4661-ab43-acbc2a69f0f2",
    "offerJourneys": [
      "SG~ 252~ ~~BOM~01/15/2027 06:25~DEL~01/15/2027 08:45~~"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "0",
        "paxTotalAmount": {
          "amount": 3073,
          "currency": "INR"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "INR"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "INR"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 1073,
          "currency": "INR"
        },
        "paxBaseAmount": {
          "amount": 2000,
          "currency": "INR"
        },
        "taxesAndFees": [
          {
            "code": "RCS",
            "amount": {
              "amount": 50,
              "currency": "INR"
            }
          },
          {
            "code": "TRF",
            "amount": {
              "amount": 80,
              "currency": "INR"
            }
          },
          {
            "code": "YQ",
            "amount": {
              "amount": 599,
              "currency": "INR"
            }
          },
          {
            "code": "DF1",
            "amount": {
              "amount": 142,
              "currency": "INR"
            }
          },
          {
            "code": "AAT",
            "amount": {
              "amount": 66,
              "currency": "INR"
            }
          },
          {
            "code": "CGST27",
            "amount": {
              "amount": 68,
              "currency": "INR"
            }
          },
          {
            "code": "SGST27",
            "amount": {
              "amount": 68,
              "currency": "INR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "NA_BOM_20270115T062500_DEL_20270115T084500",
            "priceClassRefId": "DD",
            "baggageDetailsRefId": "SG~ 252~ ~~BOM~01/15/2027 06:25~DEL~01/15/2027 08:45~~",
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
        "currency": "INR"
      },
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "INR"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 3073,
        "currency": "INR"
      },
      "totalTaxAmount": {
        "amount": 1073,
        "currency": "INR"
      },
      "totalBaseAmount": {
        "amount": 2000,
        "currency": "INR"
      },
      "taxesAndFees": [
        {
          "code": "RCS",
          "amount": {
            "amount": 50,
            "currency": "INR"
          }
        },
        {
          "code": "TRF",
          "amount": {
            "amount": 80,
            "currency": "INR"
          }
        },
        {
          "code": "YQ",
          "amount": {
            "amount": 599,
            "currency": "INR"
          }
        },
        {
          "code": "DF1",
          "amount": {
            "amount": 142,
            "currency": "INR"
          }
        },
        {
          "code": "AAT",
          "amount": {
            "amount": 66,
            "currency": "INR"
          }
        },
        {
          "code": "CGST27",
          "amount": {
            "amount": 68,
            "currency": "INR"
          }
        },
        {
          "code": "SGST27",
          "amount": {
            "amount": 68,
            "currency": "INR"
          }
        }
      ],
      "discount": []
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

### BookAfterHold request
```json
{
  "supplier": "SpiceJet",
  "credentialsSelector": "EGY",
  "pnr": "NGB7WH",
  "gdsPNR": "",
  "bookingToken": ""
}
```
### BookAfterHold response (HTTP 200, 2679 ms, 2026-12-03T13:10:47.054Z)
```json
{
  "supplier": "SpiceJet",
  "pnr": "NGB7WH",
  "gdsPNR": "NGB7WH",
  "bookingToken": "",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T13:10:43.423",
  "passengersSelectedAncillaries": {
    "0": {
      "segmentsSelectedAncillaries": null,
      "journyesSelectedAncillaries": {}
    }
  },
  "passengersSelectedSeats": {},
  "journeys": {
    "SG~ 252~ ~~BOM~01/15/2027 06:25~DEL~01/15/2027 08:45~~": {
      "origin": "BOM",
      "destination": "DEL",
      "numberOfStops": 0,
      "segmentRefIds": [
        "NA_BOM_20270115T062500_DEL_20270115T084500"
      ]
    }
  },
  "flightSegments": {
    "NA_BOM_20270115T062500_DEL_20270115T084500": {
      "origin": "BOM",
      "destination": "DEL",
      "departureDateTime": "2027-01-15T06:25:00",
      "arrivalDateTime": "2027-01-15T08:45:00",
      "departureTerminal": "1",
      "arrivalTerminal": "1D",
      "flightTime": 140,
      "operatingCarrierCode": "SG",
      "operatingFlightNumber": "252",
      "marketingCarrierCode": "SG",
      "marketingFlightNumber": "252",
      "equipment": "73HQSB"
    }
  },
  "priceClasses": {
    "DD": {
      "priceClassName": "[Retail] Coupon Fare",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "SG~ 252~ ~~BOM~01/15/2027 06:25~DEL~01/15/2027 08:45~~": {
      "carryOnBaggage": "1 piece up to 7 kg (including laptop bag/purse). Dimensions: 55 x 35 x 25 cm (total 115 cm).",
      "checkInBaggage": "1 piece up to 15 kg."
    }
  },
  "passengersList": {
    "0": {
      "title": "MR",
      "name": {
        "first": "IIJUKQZ",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "P",
      "travelDocument": {
        "name": {
          "first": "IIJUKQZ",
          "middle": "MOHAMMED",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9281219",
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
    "P": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "OTHER",
        "countryDialingCode": "++",
        "phoneNumber": "905324817306"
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
    "offerId": "b3c4cfe2-047c-4fb4-b495-d217da109574",
    "offerJourneys": [
      "SG~ 252~ ~~BOM~01/15/2027 06:25~DEL~01/15/2027 08:45~~"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "0",
        "paxTotalAmount": {
          "amount": 3073,
          "currency": "INR"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "INR"
        },
        "passengerAncillaries": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "INR"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 1073,
          "currency": "INR"
        },
        "paxBaseAmount": {
          "amount": 2000,
          "currency": "INR"
        },
        "taxesAndFees": [
          {
            "code": "RCS",
            "amount": {
              "amount": 50,
              "currency": "INR"
            }
          },
          {
            "code": "TRF",
            "amount": {
              "amount": 80,
              "currency": "INR"
            }
          },
          {
            "code": "YQ",
            "amount": {
              "amount": 599,
              "currency": "INR"
            }
          },
          {
            "code": "DF1",
            "amount": {
              "amount": 142,
              "currency": "INR"
            }
          },
          {
            "code": "AAT",
            "amount": {
              "amount": 66,
              "currency": "INR"
            }
          },
          {
            "code": "CGST27",
            "amount": {
              "amount": 68,
              "currency": "INR"
            }
          },
          {
            "code": "SGST27",
            "amount": {
              "amount": 68,
              "currency": "INR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "NA_BOM_20270115T062500_DEL_20270115T084500",
            "priceClassRefId": "DD",
            "baggageDetailsRefId": "SG~ 252~ ~~BOM~01/15/2027 06:25~DEL~01/15/2027 08:45~~",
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
        "currency": "INR"
      },
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "INR"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 3073,
        "currency": "INR"
      },
      "totalTaxAmount": {
        "amount": 1073,
        "currency": "INR"
      },
      "totalBaseAmount": {
        "amount": 2000,
        "currency": "INR"
      },
      "taxesAndFees": [
        {
          "code": "RCS",
          "amount": {
            "amount": 50,
            "currency": "INR"
          }
        },
        {
          "code": "TRF",
          "amount": {
            "amount": 80,
            "currency": "INR"
          }
        },
        {
          "code": "YQ",
          "amount": {
            "amount": 599,
            "currency": "INR"
          }
        },
        {
          "code": "DF1",
          "amount": {
            "amount": 142,
            "currency": "INR"
          }
        },
        {
          "code": "AAT",
          "amount": {
            "amount": 66,
            "currency": "INR"
          }
        },
        {
          "code": "CGST27",
          "amount": {
            "amount": 68,
            "currency": "INR"
          }
        },
        {
          "code": "SGST27",
          "amount": {
            "amount": 68,
            "currency": "INR"
          }
        }
      ],
      "discount": []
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

## TKConnect
- Route searched: CAI-IST; holdable offers (canBeHeld): 6/6
- Evidence log: `void-64080/hb/hb-TKConnect-b.json`

### Hold request
```json
{
  "fareConfirmResponseId": "1fec8311-6910-4d5a-a7c5-dc7e259b93c9",
  "SelectedOfferId": "MB8744AC9D62E4892B53FFF9802EBFD11-1&3AAX2SNNQjg3NDRBQzlENjJFNDg5MkI1M0ZGRjk4MDJFQkZEMTEtMaJUS4HZJU1CODc0NEFDOUQ2MkU0ODkyQjUzRkZGOTgwMkVCRkQxMS0xLTGRpVBBWF8xk6RGdWxsoTDX/15p7ABrEXFj2SQ1MjIwYmUzOS00MzdhLTQ5MzQtOGU2MS1kMTFlNjdiZTFiMznZJGExNGM3ZGQ1LWQxMGUtNDkwOC05NWIzLWFiNTgzOWQyMDRiNpGaxwz/AAAAAP////GIbgkAwMDAwKVQQVhfMcDAo0FEVMChMMDAgadTRUdfTV8xnKNDQUmjSVNU1v9rSYJQ1v9rSbJcoTPAzJGiVEujNjg3olRLozY4N6hBMzIxIE5FT4GoUEpfMF9GXzCUo0NBSaNJU1QAkadTRUdfTV8xkpGa1v8mSK8AokVH2SQzOTllZmVhMS01MzQ2LTRlYWEtYmJhOS0wODM3NWI3Zjc5NWaR3AARkZOnVFlQTEdFScAA1v8mSK8AwKJFR6JFR9f/hYOwAHEpq/IBkadUWVBMR0VJqFA5MjMxNDg21/+Fg7AAXg09cqJFR5GoTW9oYW1tZWTAwKZUZXN0ZXKiTVKiUFSawNb/JkivAMABkadUWVBMR0VJwJGoTW9oYW1tZWTAplRlc3RlcqJNUqVQQVhfMcDAo0FEVKJQVJGV2SQzOTllZmVhMS01MzQ2LTRlYWEtYmJhOS0wODM3NWI3Zjc5NWaRksC1YWhtZWQuYWxpQHVhZW1haWwuY29tkZWjNTMyoU2iOTDApzQ4MTczMDaRmbJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaMCiQUWiQUWiQUXAwJGxQWwgTWFqYXosIFNoYXJqYWiawMcM/wAAAAD////xiG4JAMAAkadUWVBMR0VJwMDAplRlc3RlcsDAgdklTUI4NzQ0QUM5RDYyRTQ4OTJCNTNGRkY5ODAyRUJGRDExLTEtMZGlU0VHXzHAwMCBp1NFR19NXzGRpVNFR18xwMDAwA==",
  "supplier": "TKConnect",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 200, 23982 ms, 2026-12-03T13:11:16.347Z)
```json
{
  "supplier": "TKConnect",
  "pnr": "U4Q2LZ",
  "gdsPNR": "U4Q2LZ",
  "bookingToken": "MB8744AC9D62E4892B53FFF9802EBFD11-1&3AAX2SNNQjg3NDRBQzlENjJFNDg5MkI1M0ZGRjk4MDJFQkZEMTEtMaJUS8DA2SQ1MjIwYmUzOS00MzdhLTQ5MzQtOGU2MS1kMTFlNjdiZTFiMznZJGExNGM3ZGQ1LWQxMGUtNDkwOC05NWIzLWFiNTgzOWQyMDRiNpGaxwz/AAAAAP////GIbgkAwMDAwKVQQVhfMcDAo0FEVMChMMDAgadTRUdfTV8xnKNDQUmjSVNU1v9rSYJQ1v9rSbJcoTPAzJGiVEujNjg3olRLozY4N6hBMzIxIE5FT4GoUEpfMF9GXzCUo0NBSaNJU1QAkadTRUdfTV8xkpGa1v8mSK8AokVH2SQzOTllZmVhMS01MzQ2LTRlYWEtYmJhOS0wODM3NWI3Zjc5NWaR3AARkZOnVFlQTEdFScAA1v8mSK8AwKJFR6JFR9f/hYOwAHEpq/IBkadUWVBMR0VJqFA5MjMxNDg21/+Fg7AAXg09cqJFR5GoTW9oYW1tZWTAwKZUZXN0ZXKiTVKiUFSawNb/JkivAMABkadUWVBMR0VJwJGoTW9oYW1tZWTAplRlc3RlcqJNUqVQQVhfMcDAo0FEVKJQVJGV2SQzOTllZmVhMS01MzQ2LTRlYWEtYmJhOS0wODM3NWI3Zjc5NWaRksC1YWhtZWQuYWxpQHVhZW1haWwuY29tkZWjNTMyoU2iOTDApzQ4MTczMDaRmbJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaMCiQUWiQUWiQUXAwJGxQWwgTWFqYXosIFNoYXJqYWiawMcM/wAAAAD////xiG4JAMAAkadUWVBMR0VJwMDAplRlc3RlcsDAwMDAwIGnU0VHX01fMZGlU0VHXzHAwMCYplU0UTJMWpGlRkxfUDGnOTY3NS44MKNFR1CRpVBBWF8xkadTRUdfTV8xkaVTRUdfMcI=",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-03T13:25:00+00:00",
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
      "departureDateTime": "2027-01-15T02:20:00",
      "arrivalDateTime": "2027-01-15T05:45:00",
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
        "first": "TYPLGEI",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00Z",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "399efea1-5346-4eaa-bba9-08375b7f795f",
      "travelDocument": {
        "name": {
          "first": "TYPLGEI",
          "middle": "Mohammed",
          "last": "Tester"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:46:42.56Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9231486",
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
    "399efea1-5346-4eaa-bba9-08375b7f795f": {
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
    "offerId": "U4Q2LZ",
    "offerJourneys": [
      "PJ_1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX_1",
        "paxTotalAmount": {
          "amount": 9675.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 6160.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 3515,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "JK",
            "amount": {
              "amount": 100,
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
            "code": "O2",
            "amount": {
              "amount": 15,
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
            "code": "YR",
            "amount": {
              "amount": 3839,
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
            "code": "EQ",
            "amount": {
              "amount": 109,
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
        "amount": 9675.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6160.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 3515,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "JK",
          "amount": {
            "amount": 100,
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
          "code": "O2",
          "amount": {
            "amount": 15,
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
          "code": "YR",
          "amount": {
            "amount": 3839,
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
          "code": "EQ",
          "amount": {
            "amount": 109,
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
  "emdTickets": {}
}
```

### BookAfterHold request
```json
{
  "supplier": "TKConnect",
  "credentialsSelector": "EGY",
  "pnr": "U4Q2LZ",
  "gdsPNR": "U4Q2LZ",
  "bookingToken": "MB8744AC9D62E4892B53FFF9802EBFD11-1&3AAX2SNNQjg3NDRBQzlENjJFNDg5MkI1M0ZGRjk4MDJFQkZEMTEtMaJUS8DA2SQ1MjIwYmUzOS00MzdhLTQ5MzQtOGU2MS1kMTFlNjdiZTFiMznZJGExNGM3ZGQ1LWQxMGUtNDkwOC05NWIzLWFiNTgzOWQyMDRiNpGaxwz/AAAAAP////GIbgkAwMDAwKVQQVhfMcDAo0FEVMChMMDAgadTRUdfTV8xnKNDQUmjSVNU1v9rSYJQ1v9rSbJcoTPAzJGiVEujNjg3olRLozY4N6hBMzIxIE5FT4GoUEpfMF9GXzCUo0NBSaNJU1QAkadTRUdfTV8xkpGa1v8mSK8AokVH2SQzOTllZmVhMS01MzQ2LTRlYWEtYmJhOS0wODM3NWI3Zjc5NWaR3AARkZOnVFlQTEdFScAA1v8mSK8AwKJFR6JFR9f/hYOwAHEpq/IBkadUWVBMR0VJqFA5MjMxNDg21/+Fg7AAXg09cqJFR5GoTW9oYW1tZWTAwKZUZXN0ZXKiTVKiUFSawNb/JkivAMABkadUWVBMR0VJwJGoTW9oYW1tZWTAplRlc3RlcqJNUqVQQVhfMcDAo0FEVKJQVJGV2SQzOTllZmVhMS01MzQ2LTRlYWEtYmJhOS0wODM3NWI3Zjc5NWaRksC1YWhtZWQuYWxpQHVhZW1haWwuY29tkZWjNTMyoU2iOTDApzQ4MTczMDaRmbJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaMCiQUWiQUWiQUXAwJGxQWwgTWFqYXosIFNoYXJqYWiawMcM/wAAAAD////xiG4JAMAAkadUWVBMR0VJwMDAplRlc3RlcsDAwMDAwIGnU0VHX01fMZGlU0VHXzHAwMCYplU0UTJMWpGlRkxfUDGnOTY3NS44MKNFR1CRpVBBWF8xkadTRUdfTV8xkaVTRUdfMcI=",
  "SurName": "Tester"
}
```
### BookAfterHold response (HTTP 200, 89866 ms, 2026-12-03T13:12:46.904Z)
```json
{
  "supplier": "TKConnect",
  "pnr": "U4Q2LZ",
  "gdsPNR": "U4Q2LZ",
  "bookingToken": "MB8744AC9D62E4892B53FFF9802EBFD11-1&3AAX2SNNQjg3NDRBQzlENjJFNDg5MkI1M0ZGRjk4MDJFQkZEMTEtMaJUS8DA2SQ1MjIwYmUzOS00MzdhLTQ5MzQtOGU2MS1kMTFlNjdiZTFiMznZJGExNGM3ZGQ1LWQxMGUtNDkwOC05NWIzLWFiNTgzOWQyMDRiNpGaxwz/AAAAAP////GIbgkAwMDAwKVQQVhfMcDAo0FEVMChMMDAgadTRUdfTV8xnKNDQUmjSVNU1v9rSYJQ1v9rSbJcoTPAzJGiVEujNjg3olRLozY4N6hBMzIxIE5FT4GoUEpfMF9GXzCUo0NBSaNJU1QAkadTRUdfTV8xkpGa1v8mSK8AokVH2SQzOTllZmVhMS01MzQ2LTRlYWEtYmJhOS0wODM3NWI3Zjc5NWaR3AARkZOnVFlQTEdFScAA1v8mSK8AwKJFR6JFR9f/hYOwAHEpq/IBkadUWVBMR0VJqFA5MjMxNDg21/+Fg7AAXg09cqJFR5GoTW9oYW1tZWTAwKZUZXN0ZXKiTVKiUFSawNb/JkivAMABkadUWVBMR0VJwJGoTW9oYW1tZWTAplRlc3RlcqJNUqVQQVhfMcDAo0FEVKJQVJGV2SQzOTllZmVhMS01MzQ2LTRlYWEtYmJhOS0wODM3NWI3Zjc5NWaRksC1YWhtZWQuYWxpQHVhZW1haWwuY29tkZWjNTMyoU2iOTDApzQ4MTczMDaRmbJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaMCiQUWiQUWiQUXAwJGxQWwgTWFqYXosIFNoYXJqYWiawMcM/wAAAAD////xiG4JAMAAkadUWVBMR0VJwMDAplRlc3RlcsDAwMDAwIGnU0VHX01fMZGlU0VHXzHAwMCYplU0UTJMWpGlRkxfUDGnOTY3NS44MKNFR1CRpVBBWF8xkadTRUdfTV8xkaVTRUdfMcI=",
  "voidCapability": "None",
  "creationDate": "2026-12-03T13:10:55Z",
  "ticketingDate": "2026-12-03T02:00:00+02:00",
  "tickets": {
    "PAX_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "2352533363440",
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
      "departureDateTime": "2027-01-15T02:20:00",
      "arrivalDateTime": "2027-01-15T05:45:00",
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
        "first": "TYPLGEI",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00Z",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "399efea1-5346-4eaa-bba9-08375b7f795f",
      "travelDocument": {
        "name": {
          "first": "TYPLGEI",
          "middle": "Mohammed",
          "last": "Tester"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:46:42.56Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9231486",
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
    "399efea1-5346-4eaa-bba9-08375b7f795f": {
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
    "offerId": "U4Q2LZ",
    "offerJourneys": [
      "PJ_1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX_1",
        "paxTotalAmount": {
          "amount": 9675.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 6160.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 3515,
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
              "amount": 109,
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
              "amount": 108,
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
            "code": "Q7",
            "amount": {
              "amount": 2,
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
            "code": "YR",
            "amount": {
              "amount": 3839,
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
        "amount": 9675.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6160.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 3515,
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
            "amount": 109,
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
            "amount": 108,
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
          "code": "Q7",
          "amount": {
            "amount": 2,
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
          "code": "YR",
          "amount": {
            "amount": 3839,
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
  "emdTickets": null,
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## TravelportNDC
- Route searched: CAI-JED; holdable offers (canBeHeld): 48/48
- Evidence log: `void-64080/hb/hb-TravelportNDC-b.json`

### Hold request
```json
{
  "fareConfirmResponseId": "f13773e4-c040-43cb-9ead-227b209e950e",
  "SelectedOfferId": "405154d0-dffe-48ec-a29f-166c29b88069&yAHcY9IAAAIQ8OKf2SQ3NDE1ZjdmNS05N2UyLTRlZGYtYmFiZi01Yzk5Mzc2YzY0ZTbZJDQwNTE1NGQwLWRmZmUtNDhlYy1hMjlmLTE2NmMyOWI4ODA2OZGSp1FSX0NQTzCRkaRRUnAwAQAAkZSvRUNPTk9NWSBDTEFTU0lDkpKnQ2FycnlPbqhJbmNsdWRlZJKuU2VhdEFzc2lnbm1lbnSqQ2hhcmdlYWJsZcCRlaJiMKhOTFIwUjFSSaFOp0Vjb25vbXmjQURUgqJmMZmjQ0FJo0RPSNb/a0oZfNb/a0pS6KJRUqQxMzA0olFSozc3V6ZQVDNINU2iZjKZKgCgo0pFRNb/a0pddAYAoYL0olFSpDExODguAP8IODmnUFQySDQwTZGRkqJmMaJmMpLA2ScAARH/K19QQ8CRkqJvMJGRonAwgaRQQVgwnAGTp0FYRFFVT1SoTW9oYW1tZWSmVGVzdGVy1v8mSK8AAQGhNJokAAbSokVH1/+Fg7AAcSmr8goA8gNeDT1yqFA5MjU3OTkxAQGiRUdJAPA2okVHwKJFR6JFRxrAgaE0k7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lKCgoKDA",
  "supplier": "TravelportNDC",
  "credentialsSelector": "EGY",
  "selectedBundles": [],
  "PassengersSelectedAncillaries": {}
}
```
### Hold response (HTTP 200, 25669 ms, 2026-12-03T13:13:21.670Z)
```json
{
  "supplier": "TravelportNdc",
  "pnr": "7FICVH",
  "gdsPNR": "JJ87VC",
  "bookingToken": "7415f7f5-97e2-4edf-babf-5c99376c64e6",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-08T21:59:00+00:00",
  "passengersSelectedAncillaries": null,
  "passengersSelectedSeats": {},
  "journeys": {
    "seg1?seg2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "seg1",
        "seg2"
      ]
    }
  },
  "flightSegments": {
    "seg1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T13:05:00",
      "arrivalDateTime": "2027-01-15T17:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1304",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "seg2": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2027-01-15T17:55:00",
      "arrivalDateTime": "2027-01-15T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1188",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "789"
    }
  },
  "priceClasses": {
    "ADTs1": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    },
    "ADTs2": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "product_11ADT": {
      "carryOnBaggage": "",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , weight concept routes: 25kg\npiece concept routes: 2 pieces, 23kg each , 2PC || SecondCheckedBag: 1 Piece , weight concept routes: 25kg\npiece concept routes: 2 pieces, 23kg each , 2PC"
    },
    "product_12ADT": {
      "carryOnBaggage": "",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , weight concept routes: 25kg\npiece concept routes: 2 pieces, 23kg each , 2PC || SecondCheckedBag: 1 Piece , weight concept routes: 25kg\npiece concept routes: 2 pieces, 23kg each , 2PC"
    }
  },
  "passengersList": {
    "travelerRefId_1": {
      "title": "MR",
      "name": {
        "first": "AXDQUOT MOHAMMED",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "0001-01-01T00:00:00",
      "gender": "None",
      "passengerTypeCode": "ADT",
      "contactRefId": "travelerRefId_1",
      "travelDocument": null,
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": null
    }
  },
  "contacts": {
    "travelerRefId_1": {
      "email": "Airline.Operations@wondertravel-eg.com",
      "phone": {
        "type": "Other",
        "countryDialingCode": "20",
        "phoneNumber": "1022186699"
      },
      "address": null
    }
  },
  "selectedOffer": {
    "offerId": "offer_1",
    "offerJourneys": [
      "seg1?seg2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "travelerRefId_1",
        "paxTotalAmount": {
          "amount": 13913.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 11047.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 2866,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 5407,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 1190,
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
              "amount": 10.8,
              "currency": "EGP"
            }
          },
          {
            "code": "G4",
            "amount": {
              "amount": 891,
              "currency": "EGP"
            }
          },
          {
            "code": "PZ",
            "amount": {
              "amount": 82,
              "currency": "EGP"
            }
          },
          {
            "code": "QA",
            "amount": {
              "amount": 891,
              "currency": "EGP"
            }
          },
          {
            "code": "R9",
            "amount": {
              "amount": 149,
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
            "segmentRefId": "seg1",
            "priceClassRefId": "ADTs1",
            "baggageDetailsRefId": "product_11ADT",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "seg2",
            "priceClassRefId": "ADTs2",
            "baggageDetailsRefId": "product_12ADT",
            "cabinCode": "Economy",
            "rbd": "N"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 13913.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11047.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 2866,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 5407,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 1190,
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
            "amount": 10.8,
            "currency": "EGP"
          }
        },
        {
          "code": "G4",
          "amount": {
            "amount": 891,
            "currency": "EGP"
          }
        },
        {
          "code": "PZ",
          "amount": {
            "amount": 82,
            "currency": "EGP"
          }
        },
        {
          "code": "QA",
          "amount": {
            "amount": 891,
            "currency": "EGP"
          }
        },
        {
          "code": "R9",
          "amount": {
            "amount": 149,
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
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": null
  },
  "isBspCommissionApplied": false,
  "diRemarks": [],
  "emdTickets": {}
}
```

### BookAfterHold request
```json
{
  "supplier": "TravelportNDC",
  "credentialsSelector": "EGY",
  "pnr": "7FICVH",
  "gdsPNR": "JJ87VC",
  "bookingToken": "7415f7f5-97e2-4edf-babf-5c99376c64e6"
}
```
### BookAfterHold response (HTTP 200, 30319 ms, 2026-12-03T13:13:51.989Z)
```json
{
  "supplier": "TravelportNdc",
  "pnr": "7FICVH",
  "gdsPNR": "JJ87VC",
  "bookingToken": "7415f7f5-97e2-4edf-babf-5c99376c64e6",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": null,
  "ticketingDate": "2026-12-03T13:13:42",
  "tickets": {
    "travelerRefId_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783109",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": null,
  "passengersSelectedSeats": {},
  "journeys": {
    "seg1?seg2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "seg1",
        "seg2"
      ]
    }
  },
  "flightSegments": {
    "seg1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T13:05:00",
      "arrivalDateTime": "2027-01-15T17:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1304",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "seg2": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2027-01-15T17:55:00",
      "arrivalDateTime": "2027-01-15T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1188",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "789"
    }
  },
  "priceClasses": {
    "ADTs1": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    },
    "ADTs2": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "product_11ADT": {
      "carryOnBaggage": "",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , 2PC || SecondCheckedBag: 1 Piece , 2PC"
    },
    "product_12ADT": {
      "carryOnBaggage": "",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , 2PC || SecondCheckedBag: 1 Piece , 2PC"
    }
  },
  "passengersList": {
    "travelerRefId_1": {
      "title": "MR",
      "name": {
        "first": "AXDQUOT MOHAMMED",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "0001-01-01T00:00:00",
      "gender": "None",
      "passengerTypeCode": "ADT",
      "contactRefId": "travelerRefId_1",
      "travelDocument": null,
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": null
    }
  },
  "contacts": {
    "travelerRefId_1": {
      "email": "Airline.Operations@wondertravel-eg.com",
      "phone": {
        "type": "Other",
        "countryDialingCode": "20",
        "phoneNumber": "1022186699"
      },
      "address": null
    }
  },
  "selectedOffer": {
    "offerId": "offer_1",
    "offerJourneys": [
      "seg1?seg2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "travelerRefId_1",
        "paxTotalAmount": {
          "amount": 13913.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 11047.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 2866,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 5407,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 1190,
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
              "amount": 10.8,
              "currency": "EGP"
            }
          },
          {
            "code": "G4",
            "amount": {
              "amount": 891,
              "currency": "EGP"
            }
          },
          {
            "code": "PZ",
            "amount": {
              "amount": 82,
              "currency": "EGP"
            }
          },
          {
            "code": "QA",
            "amount": {
              "amount": 891,
              "currency": "EGP"
            }
          },
          {
            "code": "R9",
            "amount": {
              "amount": 149,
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
            "segmentRefId": "seg1",
            "priceClassRefId": "ADTs1",
            "baggageDetailsRefId": "product_11ADT",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "seg2",
            "priceClassRefId": "ADTs2",
            "baggageDetailsRefId": "product_12ADT",
            "cabinCode": "Economy",
            "rbd": "N"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 13913.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11047.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 2866,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 5407,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 1190,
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
            "amount": 10.8,
            "currency": "EGP"
          }
        },
        {
          "code": "G4",
          "amount": {
            "amount": 891,
            "currency": "EGP"
          }
        },
        {
          "code": "PZ",
          "amount": {
            "amount": 82,
            "currency": "EGP"
          }
        },
        {
          "code": "QA",
          "amount": {
            "amount": 891,
            "currency": "EGP"
          }
        },
        {
          "code": "R9",
          "amount": {
            "amount": 149,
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
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": null
  },
  "emdTickets": {},
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```
