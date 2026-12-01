# voidCapability Check – Work Item 64080 (Amadeus)

| | |
|---|---|
| Supplier / selector | Amadeus / EGY (selector assumed; "Amadeus" used as typed, not "AmadeusNDC") |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-JED, 2026-12-29, 1 ADT |
| Executed | 2026-12-01T10:47:34.671Z (direct HTTP calls from Node, not Newman; API key not written here) |
| Booking created | PNR 73JQBQ; tickets: {"PAX-TESTER|P9116235":{"ticketStatus":"Booked","ticketNumber":"0654831016624","carrierCode":"SV"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "None" |
| Retrieve Book | 200 | Yes (top-level) | "None" |

Run notes: Retrieve sent with SurName "Tester" (required by the collection template). Phone +90 5324817306 used because TKConnect rejected the template number.

## User Story Alignment
Both calls return a top-level `voidCapability` with the same value as TKConnect and TravelportNDC ("None"). Same property name, type and casing across three suppliers supports AC 1 and 4 for those. Whether "None" is correct for Amadeus is unknown (AC 3), and nothing here tests regression (AC 5). Seeing "None" on every supplier could also mean the field is not yet populated; a supplier known to support Void is needed for contrast.

## Full Book Response (JSON)
```json
{
  "supplier": "Amadeus",
  "pnr": "73JQBQ",
  "gdsPNR": "73JQBQ",
  "bookingToken": "73JQBQ&yAInY9IAAALF+AaVga4xLSB1bml0cyhiYWdzKZKvMSAQABsgIAD2KZSjVVNEoJGYpzc4MTcuODCnNDUzOC4wMAGckpGiVkGRkqcxMDk0LjAwo0VHUJKRolRSkZKmMTUwEgAgR08SABcxEgAgREMSABcwEgB2U0+RkqUxNTUAaENBkZKlNREAVkKRkqQyIQAgRUJ7ADczNjcTAAJXABc5EgAQTWkACI0AIFRJaQA0MC44sAAgU0UjABQxRwDwEJeSkZOjUEVOo1dFQ6IxQZGuTk9OLVJFRlVOREFCTEUeADRMVEQeAPQIsSAtIERBVEUgT0YgT1JJR0lOkpGToTAfAPEh2TpGQVJFIEZBTUlMSUVTOiAgICAoRU5URVIgRlFGbiBGT1IgREVUQUlMUywgRlhZEQB5VVBTRUxMKUkAFrlIAOBZOkZDMToxOk5CQVNJQ5EABnAA+gm4VElDS0VUIFNUT0NLIFJFU1RSSUNUSU+WALmqQkcgQ1hSOiBTVmUA8RnZO1BSSUNFRCBXSVRIIFZBTElEQVRJTkcgQ0FSUklFUiBTViAtIFJFJgDwOyBJRiBESUZGRVJFTlQgVkORk5GUo1ZMT6VURUdCNMCjQURUkZWhMaEwwqFOwJGSwJGUoVbAwJGhTZGTolBBoTLDkZGRkZGSolNUJQDwIK1Ob3RSZWZ1bmRhYmxlkZSlQUxQSEGmVEVTVEVSqE1vaGFtbWVkokVH1v9rMvgA",
  "voidCapability": "None",
  "creationDate": "2026-12-01T10:47:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX-TESTER|P9116235": {
      "ticketStatus": "Booked",
      "ticketNumber": "0654831016624",
      "carrierCode": "SV"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "e31d15a2-e556-45cf-ab2b-4302db805cfa": {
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
    "PAX-TESTER|P9116235": {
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
        "documentNumber": "P9116235",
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
    "offerId": "ffb19f5b-df39-4056-9ea7-736d275739bb",
    "offerJourneys": [
      "e31d15a2-e556-45cf-ab2b-4302db805cfa"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX-TESTER|P9116235",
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

## Full Retrieve Book Response (JSON)
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "CAIEG28WT",
  "supplier": "Amadeus",
  "pnr": "73JQBQ",
  "gdsPNR": "73JQBQ",
  "bookingToken": "73JQBQ&yAInY9IAAALF+AaVga4xLSB1bml0cyhiYWdzKZKvMSAQABsgIAD2KZSjVVNEoJGYpzc4MTcuODCnNDUzOC4wMAGckpGiVkGRkqcxMDk0LjAwo0VHUJKRolRSkZKmMTUwEgAgR08SABcxEgAgREMSABcwEgB2U0+RkqUxNTUAaENBkZKlNREAVkKRkqQyIQAgRUJ7ADczNjcTAAJXABc5EgAQTWkACI0AIFRJaQA0MC44sAAgU0UjABQxRwDwEJeSkZOjUEVOo1dFQ6IxQZGuTk9OLVJFRlVOREFCTEUeADRMVEQeAPQIsSAtIERBVEUgT0YgT1JJR0lOkpGToTAfAPEh2TpGQVJFIEZBTUlMSUVTOiAgICAoRU5URVIgRlFGbiBGT1IgREVUQUlMUywgRlhZEQB5VVBTRUxMKUkAFrlIAOBZOkZDMToxOk5CQVNJQ5EABnAA+gm4VElDS0VUIFNUT0NLIFJFU1RSSUNUSU+WALmqQkcgQ1hSOiBTVmUA8RnZO1BSSUNFRCBXSVRIIFZBTElEQVRJTkcgQ0FSUklFUiBTViAtIFJFJgDwOyBJRiBESUZGRVJFTlQgVkORk5GUo1ZMT6VURUdCNMCjQURUkZWhMaEwwqFOwJGSwJGUoVbAwJGhTZGTolBBoTLDkZGRkZGSolNUJQDwIK1Ob3RSZWZ1bmRhYmxlkZSlQUxQSEGmVEVTVEVSqE1vaGFtbWVkokVH1v9rMvgA",
  "voidCapability": "None",
  "creationDate": "2026-12-01T10:47:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX-TESTER|P9116235": {
      "ticketStatus": "Booked",
      "ticketNumber": "0654831016624",
      "carrierCode": "SV"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "7b05f22b-e69d-432f-9824-1786e7e0fa3d": {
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
    "PAX-TESTER|P9116235": {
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
        "documentNumber": "P9116235",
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
    "offerId": "30d117fe-16c8-4c4c-8a20-580bde80f193",
    "offerJourneys": [
      "7b05f22b-e69d-432f-9824-1786e7e0fa3d"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX-TESTER|P9116235",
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
