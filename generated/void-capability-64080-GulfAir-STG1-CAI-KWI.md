# voidCapability Check – Work Item 64080 (GulfAir, STG 1, route CAI-KWI)

| | |
|---|---|
| Supplier / selector | GulfAir / KSA |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | **CAI-KWI**, 2027-01-15, 1 ADT (CAI-DXB returned 0 offers; CAI-KWI returned 60) |
| Executed | 2026-12-03T11:39:30.891Z (direct HTTP calls from Node; API key not written here) |
| Booking created | PNR ODFZSO (gdsPNR empty); tickets: {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137045306","carrierCode":"GF"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "VoidNotAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "VoidNotAllowed" |

Consistent, and the same value as GulfAir CAI-BAH on STG 1 (VoidNotAllowed). Two routes is a small sample: it suggests (not proves) that GulfAir on STG 1 returns VoidNotAllowed regardless of route, while STG 2 on 2026-12-01 returned FullVoidOnlyAllowed on Book. That would point at an environment or time difference, not the route. Void not called; correctness unconfirmed.

## User Story Alignment
Book and Retrieve agree (AC 4 holds for this booking). Whether VoidNotAllowed is the right capability for GulfAir is unknown and needs the supplier void rules.

## Full Book Response (JSON)
```json
{
  "supplier": "GulfAir",
  "pnr": "ODFZSO",
  "gdsPNR": "",
  "bookingToken": "ODFZSO&k7ZUUEM2MDUxNzE1ODYxNUQzMTIyMDI2wNkkZWQ5OWIyOWItZmEzZS00M2ZhLWI5OTAtMGRjMGQ5NzQ5NWJh",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX1": {
      "ticketStatus": "Booked",
      "ticketNumber": "722137045306",
      "carrierCode": "GF"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "GF-GF70-GF219-1": {
      "origin": "CAI",
      "destination": "KWI",
      "numberOfStops": 1,
      "segmentRefIds": [
        "GF-GF70-GF70-2027011516-2027011520-O",
        "GF-GF219-GF219-2027011520-2027011522-I"
      ]
    }
  },
  "flightSegments": {
    "GF-GF70-GF70-2027011516-2027011520-O": {
      "origin": "CAI",
      "destination": "BAH",
      "departureDateTime": "2027-01-15T16:00:00",
      "arrivalDateTime": "2027-01-15T20:00:00",
      "departureTerminal": "TERMINAL 2",
      "arrivalTerminal": null,
      "flightTime": 240,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "70",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "70",
      "equipment": "32Q"
    },
    "GF-GF219-GF219-2027011520-2027011522-I": {
      "origin": "BAH",
      "destination": "KWI",
      "departureDateTime": "2027-01-15T20:55:00",
      "arrivalDateTime": "2027-01-15T22:10:00",
      "departureTerminal": null,
      "arrivalTerminal": "TERMINAL 4",
      "flightTime": 75,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "219",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "219",
      "equipment": "32N"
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
        "documentNumber": "P9128446",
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
    "offerId": "88c35fc5-1d94-4d6e-9d7f-ed1d7c613a15",
    "offerJourneys": [
      "GF-GF70-GF219-1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX1",
        "paxTotalAmount": {
          "amount": 986,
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
          "amount": 501,
          "currency": "SAR"
        },
        "paxBaseAmount": {
          "amount": 485,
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
            "code": "BH",
            "amount": {
              "amount": 60,
              "currency": "SAR"
            }
          },
          {
            "code": "HM",
            "amount": {
              "amount": 5,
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
          },
          {
            "code": "W6",
            "amount": {
              "amount": 24,
              "currency": "SAR"
            }
          },
          {
            "code": "Y3",
            "amount": {
              "amount": 8,
              "currency": "SAR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "GF-GF70-GF70-2027011516-2027011520-O",
            "priceClassRefId": "ECONOMY LIGHT",
            "baggageDetailsRefId": "35KG,6KG",
            "cabinCode": "ECONOMY",
            "rbd": "S"
          },
          {
            "segmentRefId": "GF-GF219-GF219-2027011520-2027011522-I",
            "priceClassRefId": "ECONOMY LIGHT",
            "baggageDetailsRefId": "35KG,6KG",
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
        "currency": "SAR"
      },
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "SAR"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 986,
        "currency": "SAR"
      },
      "totalTaxAmount": {
        "amount": 501,
        "currency": "SAR"
      },
      "totalBaseAmount": {
        "amount": 485,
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
          "code": "BH",
          "amount": {
            "amount": 60,
            "currency": "SAR"
          }
        },
        {
          "code": "HM",
          "amount": {
            "amount": 5,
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
        },
        {
          "code": "W6",
          "amount": {
            "amount": 24,
            "currency": "SAR"
          }
        },
        {
          "code": "Y3",
          "amount": {
            "amount": 8,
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
  "pnr": "ODFZSO",
  "gdsPNR": "",
  "bookingToken": "TPC60517158615D3122026",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T00:00:00",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX1": {
      "ticketStatus": "Booked",
      "ticketNumber": "722137045306",
      "carrierCode": "GF"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "GF-GF70-GF219-1": {
      "origin": "CAI",
      "destination": "KWI",
      "numberOfStops": 1,
      "segmentRefIds": [
        "GF-GF70-GF70-2027011516-2027011520-O",
        "GF-GF219-GF219-2027011520-2027011522-I"
      ]
    }
  },
  "flightSegments": {
    "GF-GF70-GF70-2027011516-2027011520-O": {
      "origin": "CAI",
      "destination": "BAH",
      "departureDateTime": "2027-01-15T16:00:00",
      "arrivalDateTime": "2027-01-15T20:00:00",
      "departureTerminal": "TERMINAL 2",
      "arrivalTerminal": null,
      "flightTime": 240,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "0070",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "0070",
      "equipment": "32Q"
    },
    "GF-GF219-GF219-2027011520-2027011522-I": {
      "origin": "BAH",
      "destination": "KWI",
      "departureDateTime": "2027-01-15T20:55:00",
      "arrivalDateTime": "2027-01-15T22:10:00",
      "departureTerminal": null,
      "arrivalTerminal": "TERMINAL 4",
      "flightTime": 75,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "0219",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "0219",
      "equipment": "32N"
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
        "documentNumber": "P9128446",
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
    "offerId": "2f230f14-1bdc-4375-8814-210752132b0d",
    "offerJourneys": [
      "GF-GF70-GF219-1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX1",
        "paxTotalAmount": {
          "amount": 986,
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
          "amount": 501,
          "currency": "SAR"
        },
        "paxBaseAmount": {
          "amount": 485,
          "currency": "SAR"
        },
        "taxesAndFees": [
          {
            "code": "BH",
            "amount": {
              "amount": 60,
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
            "code": "EQ",
            "amount": {
              "amount": 8,
              "currency": "SAR"
            }
          },
          {
            "code": "HM",
            "amount": {
              "amount": 5,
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
            "code": "W6",
            "amount": {
              "amount": 24,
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
            "code": "Y3",
            "amount": {
              "amount": 8,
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
            "segmentRefId": "GF-GF70-GF70-2027011516-2027011520-O",
            "priceClassRefId": "ECONOMY LIGHT",
            "baggageDetailsRefId": "35KG,6KG",
            "cabinCode": "ECONOMY",
            "rbd": "S"
          },
          {
            "segmentRefId": "GF-GF219-GF219-2027011520-2027011522-I",
            "priceClassRefId": "ECONOMY LIGHT",
            "baggageDetailsRefId": "35KG,6KG",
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
        "currency": "SAR"
      },
      "totalPassengersAncillaries": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "SAR"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 986,
        "currency": "SAR"
      },
      "totalTaxAmount": {
        "amount": 501,
        "currency": "SAR"
      },
      "totalBaseAmount": {
        "amount": 485,
        "currency": "SAR"
      },
      "taxesAndFees": [
        {
          "code": "BH",
          "amount": {
            "amount": 60,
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
          "code": "EQ",
          "amount": {
            "amount": 8,
            "currency": "SAR"
          }
        },
        {
          "code": "HM",
          "amount": {
            "amount": 5,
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
          "code": "W6",
          "amount": {
            "amount": 24,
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
          "code": "Y3",
          "amount": {
            "amount": 8,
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
