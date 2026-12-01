# voidCapability Check – Work Item 64080 (EgyptAir)

| | |
|---|---|
| Supplier / selector | EgyptAir / EGY (selector assumed) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-JED, 2026-12-29, 1 ADT |
| Executed | 2026-12-01T11:00:56.015Z (direct HTTP calls from Node, not Newman; API key not written here) |
| Booking created | PNR X7PGUZ (gdsPNR empty in the Book response); tickets: {"PAX2":{"ticketStatus":"Booked","ticketNumber":"772453756403","carrierCode":"MS"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "None" |

**MISMATCH: Book and Retrieve return different values for the same booking.** Retrieve request used: {"supplier":"EgyptAir","credentialsSelector":"EGY","pnr":"X7PGUZ","gdsPNR":"","bookingToken":"X7PGUZ&k7ZUUEM2MDQzNjE1ODI0OEQxMTIyMDI2wNkkMTc1NjE5NzgtNDZiOS00MGM4LThlNGQtNjExZjc0MDdkYTdm"}.

Run notes: Retrieve sent with SurName "Tester"; phone +90 5324817306 used.

## User Story Alignment
This is a direct hit on AC 4 (consistent representation) and possibly AC 2: for EgyptAir the same booking reports "FullVoidOnlyAllowed" on Book and "None" on Retrieve. Not determined from this run: which value is right, whether Retrieve computes it from different data (e.g. ticket status, time since issue) or whether it is a mapping gap on the Retrieve path, and whether it changes over time. A second Retrieve and a Void call would help. Single run, one supplier.

## Full Book Response (JSON)
```json
{
  "supplier": "EgyptAir",
  "pnr": "X7PGUZ",
  "gdsPNR": "",
  "bookingToken": "X7PGUZ&k7ZUUEM2MDQzNjE1ODI0OEQxMTIyMDI2wNkkMTc1NjE5NzgtNDZiOS00MGM4LThlNGQtNjExZjc0MDdkYTdm",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T00:00:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "772453756403",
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
      "departureDateTime": "2026-12-29T02:30:00",
      "arrivalDateTime": "2026-12-29T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "BASIC": {
      "priceClassName": "ECONOMY BEST BUY",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "25%-50% (for international flights), 150-250 MILES (for domestic flights) AWARD_ACCRUAL",
        "not allowed AWARD_UPGRADE",
        "Charge will apply or not refundable CANCEL_AFTERDEPARTURE",
        "Charge will apply or not refundable CANCEL_BEFOREDEPARTURE",
        "Charge will apply or not refundable CANCEL_NOSHOWFIRST",
        "Charge will apply or not refundable CANCEL_NOSHOWSUBSEQUENT",
        "Charge will apply CHANGE_AFTERDEPARTURE",
        "Charge will apply CHANGE_BEFOREDEPARTURE",
        "Not included LOUNGEACCESS",
        "Not included PRIORITY_BOARDING",
        "Not included PRIORITY_CHECKIN",
        "Charge will apply SEATSELECTION",
        "Checked | 1 Piece(s) | CheckedBag BAGGAGEALLOWANCE_CHECKED"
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
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": null,
        "documentNumber": "P9156550",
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
    "offerId": "3f26ac6e-23c3-4c1c-b5c5-adf2914b1fd1",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 8906,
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
          "amount": 7248,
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
              "amount": 1776,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3286,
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
              "amount": 110,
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
              "amount": 55,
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
              "amount": 1367,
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
              "amount": 117,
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
        "amount": 8906,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 7248,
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
            "amount": 1776,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3286,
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
            "amount": 110,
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
            "amount": 55,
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
            "amount": 1367,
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
            "amount": 117,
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
  "supplier": "EgyptAir",
  "pnr": "X7PGUZ",
  "gdsPNR": "",
  "bookingToken": "TPC60436158248D1122026",
  "voidCapability": "None",
  "creationDate": "2026-12-01T00:00:00",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "772453756403",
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
      "departureDateTime": "2026-12-29T02:30:00",
      "arrivalDateTime": "2026-12-29T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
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
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "0001-01-01T00:00:00",
        "documentNumber": "P9156550",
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
    "offerId": "43c62348-d22c-4546-b0e5-91bb60ee2aa5",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 8906,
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
          "amount": 7248,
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
              "amount": 1776,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3286,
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
              "amount": 110,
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
              "amount": 55,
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
              "amount": 1367,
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
              "amount": 117,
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
        "amount": 8906,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 7248,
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
            "amount": 1776,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3286,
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
            "amount": 110,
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
            "amount": 55,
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
            "amount": 1367,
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
            "amount": 117,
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
