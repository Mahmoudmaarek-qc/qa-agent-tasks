# voidCapability Check – Work Item 64080 (FlyNas, STG 1)

| | |
|---|---|
| Supplier / selector | FlyNas / EGY (as given) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-JED (from the collection), 2026-12-29, 1 ADT, carrier XY |
| Executed | 2026-12-03T12:34:32.855Z (direct HTTP calls from Node; API key not written here) |
| Booking created | PNR CGIJSX; the Book and Retrieve responses carry no `tickets` field for FlyNas; Retrieve shows bookingStatus "Booked" (not voided or cancelled). A first successful booking with the same flow, PNR DF39QN, also exists (its Book JSON was overwritten, Retrieve value VoidNotAllowed). |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "VoidNotAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "VoidNotAllowed" |

Consistent: VoidNotAllowed on both, on both bookings.

## Test-data notes for FlyNas (needed to get a booking)
- Passenger keys must be numeric and sequential ("0", "1"), not "PAX0" (400 otherwise).
- Book needs selectedBundles for every journey (offers have haveBundles = true): call api/bundles/GetOfferBundles after FareConfirm, then send [{journeyKey, selectedBundleCode}]. The journeyKey that worked is the part of the GetOfferBundles journey key before "&" (the full key and the part after "&" were rejected as "incorrect combination"). Bundle used: first one (PCAI, Plus). Sent: [{"journeyKey":"XY~ 566~ ~~CAI~12/29/2026 08:20~JED~12/29/2026 11:30~~","selectedBundleCode":"PCAI"}].
- A second booking with the same passenger name returns 409 "duplicate of an existing booking", so use a different name per run (this run used "Bravo Tester").
- Offers 0-2 were tried; the supplier is Navitaire-style (SOAP request seen in errors).

## User Story Alignment
Book and Retrieve agree (AC 4 holds for FlyNas). VoidNotAllowed at issue time is plausible for a low-cost-carrier bundle fare, but that is a guess; correctness is unconfirmed (Void not called). The value could still change with time, as seen on other suppliers (not re-read).

## Full Book Response (JSON)
```json
{
  "supplier": "FlyNas",
  "pnr": "CGIJSX",
  "gdsPNR": "CGIJSX",
  "bookingToken": "",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T12:34:31.583",
  "passengersSelectedAncillaries": {
    "0": {
      "segmentsSelectedAncillaries": {},
      "journyesSelectedAncillaries": {}
    }
  },
  "passengersSelectedSeats": {},
  "journeys": {
    "XY~ 566~ ~~CAI~12/29/2026 08:20~JED~12/29/2026 11:30~~": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "NA_CAI_20261229T082000_JED_20261229T113000"
      ]
    }
  },
  "flightSegments": {
    "NA_CAI_20261229T082000_JED_20261229T113000": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-29T08:20:00",
      "arrivalDateTime": "2026-12-29T11:30:00",
      "departureTerminal": "3",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "XY",
      "operatingFlightNumber": "566",
      "marketingCarrierCode": "XY",
      "marketingFlightNumber": "566",
      "equipment": "320NEO"
    }
  },
  "priceClasses": {
    "PCAI": {
      "priceClassName": "PCAI",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "1x7KG carry-on baggage",
        "Hot Snack",
        "Seat selection: All seats",
        "Change: Free",
        "Cancellation fee: 200SAR",
        "Hot Snack - Only for CAI PCAI Bundle"
      ]
    }
  },
  "baggageDetails": {
    "PCAI": {
      "carryOnBaggage": "7 KG",
      "checkInBaggage": "40KG check-in baggage"
    }
  },
  "passengersList": {
    "0": {
      "title": "MR",
      "name": {
        "first": "Bravo",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "H",
      "travelDocument": {
        "name": {
          "first": "BRAVO",
          "middle": "MOHAMMED",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9195831",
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
    "H": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "HOME",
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
    "offerId": "0d6b2338-747d-4b4f-9a13-5ffc2bf4efa3",
    "offerJourneys": [
      "XY~ 566~ ~~CAI~12/29/2026 08:20~JED~12/29/2026 11:30~~"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "0",
        "paxTotalAmount": {
          "amount": 7733,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "paxTotalBundlesAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "paxSelectedBundles": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 3078,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4655,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 957,
              "currency": "EGP"
            }
          },
          {
            "code": "EGT",
            "amount": {
              "amount": 152,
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
              "amount": 109,
              "currency": "EGP"
            }
          },
          {
            "code": "O2T",
            "amount": {
              "amount": 27,
              "currency": "EGP"
            }
          },
          {
            "code": "O9T",
            "amount": {
              "amount": 55,
              "currency": "EGP"
            }
          },
          {
            "code": "Q7",
            "amount": {
              "amount": 3,
              "currency": "EGP"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 1285,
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
              "amount": 152,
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
              "amount": 109,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "NA_CAI_20261229T082000_JED_20261229T113000",
            "priceClassRefId": "PCAI",
            "baggageDetailsRefId": "PCAI",
            "cabinCode": "ECONOMY",
            "rbd": "H"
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
      "totalSelectedBundlesAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalSelectedBundles": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 7733,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 3078,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4655,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 957,
            "currency": "EGP"
          }
        },
        {
          "code": "EGT",
          "amount": {
            "amount": 152,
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
            "amount": 109,
            "currency": "EGP"
          }
        },
        {
          "code": "O2T",
          "amount": {
            "amount": 27,
            "currency": "EGP"
          }
        },
        {
          "code": "O9T",
          "amount": {
            "amount": 55,
            "currency": "EGP"
          }
        },
        {
          "code": "Q7",
          "amount": {
            "amount": 3,
            "currency": "EGP"
          }
        },
        {
          "code": "QH",
          "amount": {
            "amount": 1285,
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
            "amount": 152,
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
            "amount": 109,
            "currency": "EGP"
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

## Full Retrieve Book Response (JSON)
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "FlyNas",
  "pnr": "CGIJSX",
  "gdsPNR": "CGIJSX",
  "bookingToken": "",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T12:34:31.583",
  "passengersSelectedAncillaries": {
    "0": {
      "segmentsSelectedAncillaries": {},
      "journyesSelectedAncillaries": {}
    }
  },
  "passengersSelectedSeats": {},
  "journeys": {
    "XY~ 566~ ~~CAI~12/29/2026 08:20~JED~12/29/2026 11:30~~": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "NA_CAI_20261229T082000_JED_20261229T113000"
      ]
    }
  },
  "flightSegments": {
    "NA_CAI_20261229T082000_JED_20261229T113000": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-29T08:20:00",
      "arrivalDateTime": "2026-12-29T11:30:00",
      "departureTerminal": "3",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "XY",
      "operatingFlightNumber": "566",
      "marketingCarrierCode": "XY",
      "marketingFlightNumber": "566",
      "equipment": "320NEO"
    }
  },
  "priceClasses": {
    "PCAI": {
      "priceClassName": "PCAI",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "1x7KG carry-on baggage",
        "Hot Snack",
        "Seat selection: All seats",
        "Change: Free",
        "Cancellation fee: 200SAR",
        "Hot Snack - Only for CAI PCAI Bundle"
      ]
    }
  },
  "baggageDetails": {
    "PCAI": {
      "carryOnBaggage": "7 KG",
      "checkInBaggage": "40KG check-in baggage"
    }
  },
  "passengersList": {
    "0": {
      "title": "MR",
      "name": {
        "first": "Bravo",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "H",
      "travelDocument": {
        "name": {
          "first": "BRAVO",
          "middle": "MOHAMMED",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9195831",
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
    "H": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "HOME",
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
    "offerId": "1a1a174b-212a-49e4-93e5-867bd7dacf27",
    "offerJourneys": [
      "XY~ 566~ ~~CAI~12/29/2026 08:20~JED~12/29/2026 11:30~~"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "0",
        "paxTotalAmount": {
          "amount": 7733,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerAncillaries": [],
        "paxTotalBundlesAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "paxSelectedBundles": [],
        "paxTotalSeatAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerSeats": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 3078,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4655,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 957,
              "currency": "EGP"
            }
          },
          {
            "code": "EGT",
            "amount": {
              "amount": 152,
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
              "amount": 109,
              "currency": "EGP"
            }
          },
          {
            "code": "O2T",
            "amount": {
              "amount": 27,
              "currency": "EGP"
            }
          },
          {
            "code": "O9T",
            "amount": {
              "amount": 55,
              "currency": "EGP"
            }
          },
          {
            "code": "Q7",
            "amount": {
              "amount": 3,
              "currency": "EGP"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 1285,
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
              "amount": 152,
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
              "amount": 109,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "NA_CAI_20261229T082000_JED_20261229T113000",
            "priceClassRefId": "PCAI",
            "baggageDetailsRefId": "PCAI",
            "cabinCode": "ECONOMY",
            "rbd": "H"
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
      "totalSelectedBundlesAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalSelectedBundles": [],
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalSelectedSeats": [],
      "totalAmount": {
        "amount": 7733,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 3078,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4655,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 957,
            "currency": "EGP"
          }
        },
        {
          "code": "EGT",
          "amount": {
            "amount": 152,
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
            "amount": 109,
            "currency": "EGP"
          }
        },
        {
          "code": "O2T",
          "amount": {
            "amount": 27,
            "currency": "EGP"
          }
        },
        {
          "code": "O9T",
          "amount": {
            "amount": 55,
            "currency": "EGP"
          }
        },
        {
          "code": "Q7",
          "amount": {
            "amount": 3,
            "currency": "EGP"
          }
        },
        {
          "code": "QH",
          "amount": {
            "amount": 1285,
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
            "amount": 152,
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
            "amount": 109,
            "currency": "EGP"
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
