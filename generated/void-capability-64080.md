# voidCapability Check – Work Item 64080 (TKConnect)

| | |
|---|---|
| Supplier / selector | TKConnect / EGY |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-IST, 2026-12-29, 1 ADT |
| Executed | 2026-12-01T10:07:41.649Z (direct HTTP calls from Node, not Newman; API key from collection variable Head1, not written to this file) |
| Booking created | PNR TWJF3C (ticket status "Booked" on staging; not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book (api/V2/FlightBooking/Book) | 200 | Yes (top-level) | "None" |
| Retrieve Book (api/V2/FlightBooking/Retrieve) | 200 | Yes (top-level) | "None" |

Notes on the run: the first Book attempts returned 409 "*ERC* PLEASE ENTER VALID MOBILE NUMBER" for the template phone and for two other numbers (a 3-digit area + sequential digits); a non-sequential Turkish mobile (+90) was accepted. The first Retrieve (without SurName) returned 409 "Surname must be provided."; the retry with SurName "Tester" returned 200. Failed attempts are in log.json.

## User Story Alignment
Story 64080 asks for one consistent Void Capability property across suppliers. For TKConnect, both Book and Retrieve return a top-level `voidCapability` string with the same value ("None"), so the property exists and is consistent between the two calls. Limits: only one supplier was checked, so cross-supplier consistency (AC 1, 4) is not shown; "None" for a freshly booked TK ticket cannot be judged correct without knowing whether TKConnect supports Void (AC 3, unknown); regression (AC 5) needs a baseline. Same value "None" was seen earlier on TravelportNDC.

## Full Book Response (JSON)
```json
{
  "supplier": "TKConnect",
  "pnr": "TWJF3C",
  "gdsPNR": "TWJF3C",
  "bookingToken": "TWJF3C",
  "voidCapability": "None",
  "creationDate": "2026-12-01T10:07:37Z",
  "ticketingDate": "2026-12-01T12:07:00+02:00",
  "tickets": {
    "PAX_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "2352533363436",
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
      "contactRefId": "ac28287c-a34a-4129-b540-fb72b24f5b25",
      "travelDocument": {
        "name": {
          "first": "Alpha",
          "middle": "Mohammed",
          "last": "Tester"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:46:42.56Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9133413",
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
    "ac28287c-a34a-4129-b540-fb72b24f5b25": {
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
    "offerId": "TWJF3C",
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

## Full Retrieve Book Response (JSON)
```json
{
  "fareType": "None",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "TKConnect",
  "pnr": "TWJF3C",
  "gdsPNR": "TWJF3C",
  "bookingToken": "TWJF3C",
  "voidCapability": "None",
  "creationDate": "2026-12-01T10:07:37Z",
  "ticketingDate": "2026-12-01T12:07:00+02:00",
  "tickets": {
    "PAX_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "2352533363436",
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
        "documentNumber": "P9133413",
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
    "offerId": "TWJF3C",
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
