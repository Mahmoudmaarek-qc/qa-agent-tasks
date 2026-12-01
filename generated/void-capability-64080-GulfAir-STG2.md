# voidCapability Check – Work Item 64080 (GulfAir, STG 2)

| | |
|---|---|
| Supplier / selector | GulfAir / KSA (as given) |
| Environment | STG 2 https://ndc-integration-stg-ne-2.azurewebsites.net/ |
| Route / date | CAI-JED, 2026-12-29, 1 ADT (route chosen by the tester; selector KSA was accepted) |
| Executed | 2026-12-01T12:39:21.142Z (direct HTTP calls from Node, not Newman; API key not written here) |
| Booking created | PNR TOLNOC (gdsPNR empty); tickets: {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137043663","carrierCode":"GF"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "None" |

**MISMATCH between Book and Retrieve**, the same pattern as EgyptAir and AirCairo (Book "FullVoidOnlyAllowed", Retrieve "None", empty gdsPNR on Book). The Retrieve request here was sent without SurName and still returned 200.

## User Story Alignment
Fails AC 4 (consistent representation): one booking, two values. Third supplier with this pattern. Which value is correct is unconfirmed (Void not called).

## Full Book Response (JSON)
```json
{
  "supplier": "GulfAir",
  "pnr": "TOLNOC",
  "gdsPNR": "",
  "bookingToken": "TOLNOC&k7ZUUEM2MDUxNzE1ODI3N0QxMTIyMDI2wNkkOTA5NjAzODItZDNhOC00Yzg2LWJmYjAtNzgzMjAyYjMzYjAz",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T00:00:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX1": {
      "ticketStatus": "Booked",
      "ticketNumber": "722137043663",
      "carrierCode": "GF"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "GF-GF80-GF171-1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "GF-GF80-GF80-2026122904-2026122908-O",
        "GF-GF171-GF171-2026122910-2026122912-I"
      ]
    }
  },
  "flightSegments": {
    "GF-GF80-GF80-2026122904-2026122908-O": {
      "origin": "CAI",
      "destination": "BAH",
      "departureDateTime": "2026-12-29T04:20:00",
      "arrivalDateTime": "2026-12-29T08:20:00",
      "departureTerminal": "TERMINAL 2",
      "arrivalTerminal": null,
      "flightTime": 240,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "80",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "80",
      "equipment": "32Q"
    },
    "GF-GF171-GF171-2026122910-2026122912-I": {
      "origin": "BAH",
      "destination": "JED",
      "departureDateTime": "2026-12-29T10:05:00",
      "arrivalDateTime": "2026-12-29T12:40:00",
      "departureTerminal": null,
      "arrivalTerminal": "TERMINAL 1",
      "flightTime": 155,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "171",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "171",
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
        "documentNumber": "P9166206",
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
    "offerId": "75055ca0-6827-4e85-902e-129da8c8a036",
    "offerJourneys": [
      "GF-GF80-GF171-1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX1",
        "paxTotalAmount": {
          "amount": 883,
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
          "amount": 458,
          "currency": "SAR"
        },
        "paxBaseAmount": {
          "amount": 425,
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
            "code": "E3",
            "amount": {
              "amount": 8,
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
              "amount": 94,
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
            "code": "S4",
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
            "code": "O9",
            "amount": {
              "amount": 4,
              "currency": "SAR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "GF-GF80-GF80-2026122904-2026122908-O",
            "priceClassRefId": "ECONOMY LIGHT",
            "baggageDetailsRefId": "35KG,6KG",
            "cabinCode": "ECONOMY",
            "rbd": "W"
          },
          {
            "segmentRefId": "GF-GF171-GF171-2026122910-2026122912-I",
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
        "amount": 883,
        "currency": "SAR"
      },
      "totalTaxAmount": {
        "amount": 458,
        "currency": "SAR"
      },
      "totalBaseAmount": {
        "amount": 425,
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
          "code": "E3",
          "amount": {
            "amount": 8,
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
            "amount": 94,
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
          "code": "S4",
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
  "pnr": "TOLNOC",
  "gdsPNR": "",
  "bookingToken": "TPC60517158277D1122026",
  "voidCapability": "None",
  "creationDate": "2026-12-01T00:00:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX1": {
      "ticketStatus": "Booked",
      "ticketNumber": "722137043663",
      "carrierCode": "GF"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "GF-GF80-GF171-1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "GF-GF80-GF80-2026122904-2026122908-O",
        "GF-GF171-GF171-2026122910-2026122912-I"
      ]
    }
  },
  "flightSegments": {
    "GF-GF80-GF80-2026122904-2026122908-O": {
      "origin": "CAI",
      "destination": "BAH",
      "departureDateTime": "2026-12-29T04:20:00",
      "arrivalDateTime": "2026-12-29T08:20:00",
      "departureTerminal": "TERMINAL 2",
      "arrivalTerminal": null,
      "flightTime": 240,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "0080",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "0080",
      "equipment": "32Q"
    },
    "GF-GF171-GF171-2026122910-2026122912-I": {
      "origin": "BAH",
      "destination": "JED",
      "departureDateTime": "2026-12-29T10:05:00",
      "arrivalDateTime": "2026-12-29T12:40:00",
      "departureTerminal": null,
      "arrivalTerminal": "TERMINAL 1",
      "flightTime": 155,
      "operatingCarrierCode": "GF",
      "operatingFlightNumber": "0171",
      "marketingCarrierCode": "GF",
      "marketingFlightNumber": "0171",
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
        "documentNumber": "P9166206",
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
    "offerId": "9acaa4da-8eee-42a4-9a36-ea9b39371ad2",
    "offerJourneys": [
      "GF-GF80-GF171-1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX1",
        "paxTotalAmount": {
          "amount": 883,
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
          "amount": 458,
          "currency": "SAR"
        },
        "paxBaseAmount": {
          "amount": 425,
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
            "code": "E3",
            "amount": {
              "amount": 8,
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
              "amount": 94,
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
            "segmentRefId": "GF-GF80-GF80-2026122904-2026122908-O",
            "priceClassRefId": "ECONOMY LIGHT",
            "baggageDetailsRefId": "35KG,6KG",
            "cabinCode": "ECONOMY",
            "rbd": "W"
          },
          {
            "segmentRefId": "GF-GF171-GF171-2026122910-2026122912-I",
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
        "amount": 883,
        "currency": "SAR"
      },
      "totalTaxAmount": {
        "amount": 458,
        "currency": "SAR"
      },
      "totalBaseAmount": {
        "amount": 425,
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
          "code": "E3",
          "amount": {
            "amount": 8,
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
            "amount": 94,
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
