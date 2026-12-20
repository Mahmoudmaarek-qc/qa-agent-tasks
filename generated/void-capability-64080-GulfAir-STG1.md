# voidCapability Check – Work Item 64080 (GulfAir, STG 1)

| | |
|---|---|
| Supplier / selector | GulfAir / KSA (as given) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | **CAI-BAH**, 2027-01-15, 1 ADT. CAI-JED (2026-12-29 and 2027-01-15), CAI-RUH, RUH-JED and JED-RUH all returned 0 offers on STG 1; CAI-BAH returned 15. |
| Executed | 2026-12-03T11:35:49.612Z (direct HTTP calls from Node; API key not written here) |
| Booking created | PNR ODJIGB (gdsPNR empty); tickets: {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137045216","carrierCode":"GF"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "VoidNotAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "VoidNotAllowed" |

Consistent on this booking. Not comparable with the STG 2 GulfAir run (CAI-JED, 2026-12-01: Book FullVoidOnlyAllowed, Retrieve None) because the route differs. A read-only Retrieve of that STG 2 booking (TOLNOC) today returns "None".

## Observations (inferences, not confirmed)
- A fresh booking is already "VoidNotAllowed" on Book, so VoidNotAllowed is not only a result of an aged ticket (earlier inference for EgyptAir/AirCairo); it can be returned at issue. It may depend on fare, route or supplier rules for this carrier. Cannot tell without the rules.
- GulfAir values so far: FullVoidOnlyAllowed (STG 2, CAI-JED), None (STG 2 re-read), VoidNotAllowed (STG 1, CAI-BAH).

## User Story Alignment
Book and Retrieve agree here (AC 4 holds for this booking). The same supplier gives different values by route/environment/time, so a documented rule set is needed to say which is correct (AC 2, 3). Void not called; correctness unconfirmed.

## Full Book Response (JSON)
```json
{
  "supplier": "GulfAir",
  "pnr": "ODJIGB",
  "gdsPNR": "",
  "bookingToken": "ODJIGB&k7ZUUEM2MDUxNzE1ODYxNEQzMTIyMDI2wNkkNjg5OWRiZDItZjllOC00ZDM2LTk0ZjktMjI0OGZmN2Y4YzA2",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX1": {
      "ticketStatus": "Booked",
      "ticketNumber": "722137045216",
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
        "GF-GF80-GF80-2027011504-2027011508-O"
      ]
    }
  },
  "flightSegments": {
    "GF-GF80-GF80-2027011504-2027011508-O": {
      "origin": "CAI",
      "destination": "BAH",
      "departureDateTime": "2027-01-15T04:20:00",
      "arrivalDateTime": "2027-01-15T08:20:00",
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
      "carryOnBaggage": "6.00 KG",
      "checkInBaggage": "35.00 KG"
    }
  },
  "passengersList": {
    "PAX1": {
      "title": "MR",
      "name": {
        "first": "ALPHA",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CNCT-1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": null,
        "documentNumber": "P9170880",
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
    "offerId": "f8857ef1-5661-45bd-bbca-5bbbb8c864f6",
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
            "segmentRefId": "GF-GF80-GF80-2027011504-2027011508-O",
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
  "emdTickets": null
}
```

## Full Retrieve Book Response (JSON)
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "KSA",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "GulfAir",
  "pnr": "ODJIGB",
  "gdsPNR": "",
  "bookingToken": "TPC60517158614D3122026",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX1": {
      "ticketStatus": "Booked",
      "ticketNumber": "722137045216",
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
        "GF-GF80-GF80-2027011504-2027011508-O"
      ]
    }
  },
  "flightSegments": {
    "GF-GF80-GF80-2027011504-2027011508-O": {
      "origin": "CAI",
      "destination": "BAH",
      "departureDateTime": "2027-01-15T04:20:00",
      "arrivalDateTime": "2027-01-15T08:20:00",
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
        "first": "ALPHA",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CNCT-1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": null,
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": null,
        "documentNumber": "P9170880",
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
    "offerId": "2dae4f04-6bc7-4eb9-938f-e72f2e411317",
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
            "code": "EG",
            "amount": {
              "amount": 11,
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
            "code": "JK",
            "amount": {
              "amount": 7,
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
            "code": "O9",
            "amount": {
              "amount": 4,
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
            "code": "S4",
            "amount": {
              "amount": 8,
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
            "code": "YQ",
            "amount": {
              "amount": 241,
              "currency": "SAR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "GF-GF80-GF80-2027011504-2027011508-O",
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
          "code": "EG",
          "amount": {
            "amount": 11,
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
          "code": "JK",
          "amount": {
            "amount": 7,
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
          "code": "O9",
          "amount": {
            "amount": 4,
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
          "code": "S4",
          "amount": {
            "amount": 8,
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
          "code": "YQ",
          "amount": {
            "amount": 241,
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
  "diRemarks": []
}
```
