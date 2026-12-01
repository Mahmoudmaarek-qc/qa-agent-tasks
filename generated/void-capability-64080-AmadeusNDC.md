# voidCapability Check – Work Item 64080 (AmadeusNDC)

| | |
|---|---|
| Supplier / selector | AmadeusNDC / EGY (selector assumed) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-JED, 2026-12-29, 1 ADT |
| Executed | 2026-12-01T10:50:34.148Z (direct HTTP calls from Node, not Newman; API key not written here) |
| Booking created | PNR 73KMQM / gdsPNR 73L2SC; tickets: {"PAX2":{"ticketStatus":"Booked","ticketNumber":"3812408222257","carrierCode":"SM"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |

Run notes: Retrieve sent with SurName "Tester"; phone +90 5324817306 used.

## User Story Alignment
First supplier in this series with a value other than "None" (TravelportNDC, TKConnect and Amadeus returned "None"). Book and Retrieve agree. This shows the property is a string enum with at least two values ("None", "FullVoidOnlyAllowed"), same name and casing as on the other suppliers (AC 1, 4). Not checked: whether the flag matches actual Void behavior (the Void endpoint was not called), the full list of enum values, and regression (AC 5). Whether "None" is correct for the other suppliers still needs the supplier void-support list.

## Full Book Response (JSON)
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "73KMQM",
  "gdsPNR": "73L2SC",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTExNjA5mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPB1cSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEBwpGUpzEwNjY1LjitU00zSADwDEtNUU0wMKJTTaNFR1CjRUdZ1/8B/gQQaw6mdw==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T10:50:31.0083561Z",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408222257",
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
        "first": "ALPHA",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9111609",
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
    "offerId": "fcfd39df-ef1a-4a47-90c1-09e753fae337",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 10665.8,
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
          "amount": 6365.8,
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
              "amount": 164,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3991,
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
              "amount": 10.8,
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
        "amount": 10665.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6365.8,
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
            "amount": 189,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3991,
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
            "amount": 10.8,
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

## Full Retrieve Book Response (JSON)
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "AmadeusNDC",
  "pnr": "73KMQM",
  "gdsPNR": "73L2SC",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTExNjA5mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPB1cSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEBwpGUpzEwNjY1LjitU00zSADwDEtNUU0wMKJTTaNFR1CjRUdZ1/8B/gQQaw6mdw==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-01T10:50:31.0083561Z",
  "ticketingDate": "2026-12-01T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408222257",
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
        "CAI SM JED78.91NUC78.91END ROE54.486",
        "FEES FOR CHNG//NO SHOW BAGGAGE ALLOWNCE 30KG ON ONE BAG ANY EXTRA KILO WILL BE CHARGABLE INTERNATIONAL FLIGHTS WILL BE FROM"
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
        "first": "ALPHA",
        "middle": "Mohammed",
        "last": "TESTER"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "1",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "Mohammed",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:46:42.56Z",
        "documentNumber": "P9111609",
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
    "offerId": "39703516-3ea1-4d9e-b567-88240faa2787",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 10665.8,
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
          "amount": 6365.8,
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
              "amount": 164,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3991,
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
              "amount": 10.8,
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
        "amount": 10665.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6365.8,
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
            "amount": 189,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3991,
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
            "amount": 10.8,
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
