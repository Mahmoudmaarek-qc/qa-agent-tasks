# voidCapability Check – Work Item 64080 (AmadeusNDC, STG 1, rerun 2026-12-03)

| | |
|---|---|
| Supplier / selector | AmadeusNDC / EGY (as given) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-JED, 2026-12-29, 1 ADT (route taken from the collection, same as the 2026-12-01 run) |
| Executed | 2026-12-03T12:15:25.901Z (direct HTTP calls from Node; API key not written here) |
| Booking created | PNR 7FAQYI / gdsPNR 7F9YLM; tickets: {"PAX2":{"ticketStatus":"Booked","ticketNumber":"3812408222262","carrierCode":"SM"}} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |

Consistent, and identical to the 2026-12-01 AmadeusNDC run (Full/Full).

## Re-check of the older booking (read-only Retrieve)
| Booking | Retrieve on 2026-12-01 | Retrieve now (2026-12-03T12:15:50.188Z) |
|---|---|---|
| 73KMQM (issued 2026-12-01) | FullVoidOnlyAllowed | **VoidNotAllowed** |

Like the old EgyptAir and AirCairo bookings, the value changed with age.

## User Story Alignment
Book and Retrieve agree (AC 4 holds for this booking, now confirmed on two days). AmadeusNDC remains the only supplier that is consistent on every run so far. Correctness unconfirmed (Void not called).

## Full Book Response (JSON)
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "7FAQYI",
  "gdsPNR": "7F9YLM",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTU1MjQ1mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCUcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEBwpGUpzEwNjAyLjitU00zODE3RkFRWUkwMKJTTaNFR1CjRUdZ1/8iogWQaxFdWg==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:15:22.1452609Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408222262",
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
        "documentNumber": "P9155245",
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
    "offerId": "d6ffdf57-2c9e-4f30-9fab-9054bf8fea7a",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 10602.8,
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
          "amount": 6302.8,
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
              "amount": 163,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3948,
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
              "amount": 109,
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
              "amount": 54,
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
              "amount": 1352,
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
              "amount": 116,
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
        "amount": 10602.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6302.8,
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
            "amount": 188,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3948,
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
            "amount": 109,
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
            "amount": 54,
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
            "amount": 1352,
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
            "amount": 116,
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
  "pnr": "7FAQYI",
  "gdsPNR": "7F9YLM",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTU1MjQ1mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCUcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEBwpGUpzEwNjAyLjitU00zODE3RkFRWUkwMKJTTaNFR1CjRUdZ1/8iogWQaxFdWg==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:15:22.1452609Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "3812408222262",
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
        "documentNumber": "P9155245",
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
    "offerId": "bcf6adfe-07bb-4fec-943b-cc1574f4b76b",
    "offerJourneys": [
      "FLT1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 10602.8,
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
          "amount": 6302.8,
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
              "amount": 163,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 3948,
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
              "amount": 109,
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
              "amount": 54,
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
              "amount": 1352,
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
              "amount": 116,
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
        "amount": 10602.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 6302.8,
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
            "amount": 188,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3948,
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
            "amount": 109,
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
            "amount": 54,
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
            "amount": 1352,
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
            "amount": 116,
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
