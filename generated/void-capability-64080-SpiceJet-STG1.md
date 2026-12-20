# voidCapability Check – Work Item 64080 (SpiceJet, STG 1)

| | |
|---|---|
| Supplier / selector | SpiceJet / EGY (as given) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | BOM-DEL (from the collection), 2027-01-15, 1 ADT |
| Executed | 2026-12-03T12:36:15.192Z (direct HTTP calls from Node; API key not written here) |
| Booking created | PNR J7WNQC; no `tickets` field in the responses; Retrieve bookingStatus "Booked" (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "VoidNotAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "VoidNotAllowed" |

Consistent. Test-data notes: GetOfferBundles returned 409 for SpiceJet (no bundles, so none selected); numeric passenger key "0" and a unique passenger name were used (as for FlyNas); the +90 phone was accepted.

## User Story Alignment
Book and Retrieve agree (AC 4 holds for SpiceJet). Correctness of VoidNotAllowed is unconfirmed (Void not called), and the value may change with time as seen on other suppliers (not re-read).

## Full Book Response (JSON)
```json
{
  "supplier": "SpiceJet",
  "pnr": "J7WNQC",
  "gdsPNR": "J7WNQC",
  "bookingToken": "",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T12:36:14.14",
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
        "first": "Charlie",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "P",
      "travelDocument": {
        "name": {
          "first": "CHARLIE",
          "middle": "MOHAMMED",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9122040",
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
    "offerId": "35f1055d-2a15-4bb0-ac47-55a4e70544d4",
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

## Full Retrieve Book Response (JSON)
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "SpiceJet",
  "pnr": "J7WNQC",
  "gdsPNR": "J7WNQC",
  "bookingToken": "",
  "voidCapability": "VoidNotAllowed",
  "creationDate": "2026-12-03T12:36:14.14",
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
        "first": "Charlie",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "P",
      "travelDocument": {
        "name": {
          "first": "CHARLIE",
          "middle": "MOHAMMED",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00Z",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9122040",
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
    "offerId": "584af899-5e24-4888-bff9-82100c379ecb",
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
