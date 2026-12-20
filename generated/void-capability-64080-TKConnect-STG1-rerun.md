# voidCapability Check – Work Item 64080 (TKConnect, STG 1, rerun)

| | |
|---|---|
| Supplier / selector | TKConnect / EGY (as given) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-IST, 2026-12-29, 1 ADT |
| Executed | 2026-12-03T11:06:09.567Z (direct HTTP calls from Node, not Newman; API key not written here) |
| Booking created | PNR RT3S47; tickets: {"PAX_1":{"ticketStatus":"Booked","ticketNumber":"2352533363439","carrierCode":"TK"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "None" |
| Retrieve Book | 200 | Yes (top-level) | "None" |

Consistent on STG 1, and identical to the first TKConnect STG 1 run (2026-11-30/12-01: None/None). On STG 2 (2026-12-01) TKConnect returned Book "None", Retrieve "FullVoidOnlyAllowed", so STG 1 and STG 2 still differ for this supplier (not rechecked on STG 2 in this run).

## User Story Alignment
Same property, name and casing on both endpoints, consistent value (AC 4 holds for TKConnect on STG 1). Whether "None" is correct for TKConnect is unconfirmed (Void not called). Retrieve was sent with SurName "Tester" (required by TKConnect).

## Full Book Response (JSON)
```json
{
  "supplier": "TKConnect",
  "pnr": "RT3S47",
  "gdsPNR": "RT3S47",
  "bookingToken": "RT3S47",
  "voidCapability": "None",
  "creationDate": "2026-12-03T11:06:04Z",
  "ticketingDate": "2026-12-03T13:06:00+02:00",
  "tickets": {
    "PAX_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "2352533363439",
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
      "contactRefId": "70037a14-b04d-4198-8afe-e6ebed5a04d8",
      "travelDocument": {
        "name": {
          "first": "Alpha",
          "middle": "Mohammed",
          "last": "Tester"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:46:42.56Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9100886",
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
    "70037a14-b04d-4198-8afe-e6ebed5a04d8": {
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
    "offerId": "RT3S47",
    "offerJourneys": [
      "PJ_1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX_1",
        "paxTotalAmount": {
          "amount": 11567.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 5889.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 5678,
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
              "amount": 1352,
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
        "amount": 11567.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 5889.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 5678,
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
            "amount": 1352,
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
  "pnr": "RT3S47",
  "gdsPNR": "RT3S47",
  "bookingToken": "RT3S47",
  "voidCapability": "None",
  "creationDate": "2026-12-03T11:06:04Z",
  "ticketingDate": "2026-12-03T13:06:00+02:00",
  "tickets": {
    "PAX_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "2352533363439",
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
        "documentNumber": "P9100886",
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
    "offerId": "RT3S47",
    "offerJourneys": [
      "PJ_1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX_1",
        "paxTotalAmount": {
          "amount": 11567.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 5889.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 5678,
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
              "amount": 1352,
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
        "amount": 11567.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 5889.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 5678,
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
            "amount": 1352,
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
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```
