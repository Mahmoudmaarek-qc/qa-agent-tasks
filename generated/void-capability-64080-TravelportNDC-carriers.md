# voidCapability Check – Work Item 64080: TravelportNDC with different carriers (STG 1)

| | |
|---|---|
| Supplier / selector | TravelportNDC / EGY |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Travel date | 2027-01-15, 1 ADT, from Cairo |
| Executed | 2026-12-03 (direct HTTP calls from Node; API key not written here) |

## Summary Table
| Carrier | Route | PNR / gdsPNR | Ticket | Book HTTP | Book voidCapability | Retrieve HTTP | Retrieve voidCapability |
|---|---|---|---|---|---|---|---|
| QR | CAI-JED | 7FD3P7 / JJ87K8 | QR 1572141783108 | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed |
| EK | CAI-IST | BKKYDS / JJ87LR | EK 1765768113806 | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed |
| BA | CAI-LHR | XJKA5Q / JJ87M4 | BA 1252116731674 | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed |

**Result: Book and Retrieve agree for QR, EK and BA, all "FullVoidOnlyAllowed" (3 distinct carriers booked).** The value did not differ by carrier at issue time. Offers were picked by the carrier prefix of the journey references (QRs…, EKs…, BAs…).

## Carrier that could not be booked: AF
CAI-CDG AF offers: 5 Book attempts, all 409. Error ("TRAVELER DATE OF BIRTH IS MISSING OR INVALID (AIRLINE AF)" on all except the first, which only reports the hold stage). Same cause as finding F4 of the 66327 report: the passenger date of birth sent in AddPassengerDetails is not reaching the supplier for carriers that demand it (earlier QR failures on CAI-DXB showed the same pattern). Each failed Book left an unpaid hold on staging (gdsPNRs: JJ87MB, JJ87MS, JJ87MZ, JJ87N6, JJ87N9). The loop tried every AF offer instead of stopping after the first failures; that was my mistake in the script.

## What is not shown
- Whether FullVoidOnlyAllowed is correct for each carrier (Void not called).
- Behaviour over time (value may age to VoidNotAllowed as on other suppliers; not re-read).
- AF behaviour.

## User Story Alignment
AC 4 (consistency between Book and Retrieve) holds for TravelportNDC on the three carriers tested; the value does not vary by carrier at issue time (inference: mapped at supplier level). The AF failure is a booking-data problem, not a voidCapability one.

## Full Book and Retrieve responses (supplier request/response XML/JSON fields omitted)

## QR (CAI-JED)
### Book
```json
{
  "supplier": "TravelportNdc",
  "pnr": "7FD3P7",
  "gdsPNR": "JJ87K8",
  "bookingToken": "2a081245-0c0c-4ee3-8522-de352c2010a8",
  "voidCapability": "FullVoidOnlyAllowed",
  "ticketingDate": "2026-12-03T12:42:27",
  "tickets": {
    "travelerRefId_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783108",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": null,
  "passengersSelectedSeats": {},
  "journeys": {
    "seg1?seg2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "seg1",
        "seg2"
      ]
    }
  },
  "flightSegments": {
    "seg1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T13:05:00",
      "arrivalDateTime": "2027-01-15T17:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1304",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "seg2": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2027-01-15T17:55:00",
      "arrivalDateTime": "2027-01-15T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1188",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "789"
    }
  },
  "priceClasses": {
    "ADTs1": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    },
    "ADTs2": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "product_11ADT": {
      "carryOnBaggage": "",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , weight concept routes: 25kg\npiece concept routes: 2 pieces, 23kg each , 2PC || SecondCheckedBag: 1 Piece , weight concept routes: 25kg\npiece concept routes: 2 pieces, 23kg each , 2PC"
    },
    "product_12ADT": {
      "carryOnBaggage": "",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , weight concept routes: 25kg\npiece concept routes: 2 pieces, 23kg each , 2PC || SecondCheckedBag: 1 Piece , weight concept routes: 25kg\npiece concept routes: 2 pieces, 23kg each , 2PC"
    }
  },
  "passengersList": {
    "travelerRefId_1": {
      "title": "MR",
      "name": {
        "first": "ALPHA MOHAMMED",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "0001-01-01T00:00:00",
      "gender": "None",
      "passengerTypeCode": "ADT",
      "contactRefId": "travelerRefId_1",
      "travelDocument": null,
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": null
    }
  },
  "contacts": {
    "travelerRefId_1": {
      "email": "Airline.Operations@wondertravel-eg.com",
      "phone": {
        "type": "Other",
        "countryDialingCode": "20",
        "phoneNumber": "1022186699"
      },
      "address": null
    }
  },
  "selectedOffer": {
    "offerId": "offer_1",
    "offerJourneys": [
      "seg1?seg2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "travelerRefId_1",
        "paxTotalAmount": {
          "amount": 13913.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 11047.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 2866,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 5407,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 1190,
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
              "amount": 1623,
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
            "code": "G4",
            "amount": {
              "amount": 891,
              "currency": "EGP"
            }
          },
          {
            "code": "PZ",
            "amount": {
              "amount": 82,
              "currency": "EGP"
            }
          },
          {
            "code": "QA",
            "amount": {
              "amount": 891,
              "currency": "EGP"
            }
          },
          {
            "code": "R9",
            "amount": {
              "amount": 149,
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
            "segmentRefId": "seg1",
            "priceClassRefId": "ADTs1",
            "baggageDetailsRefId": "product_11ADT",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "seg2",
            "priceClassRefId": "ADTs2",
            "baggageDetailsRefId": "product_12ADT",
            "cabinCode": "Economy",
            "rbd": "N"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 13913.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11047.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 2866,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 5407,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 1190,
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
            "amount": 1623,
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
          "code": "G4",
          "amount": {
            "amount": 891,
            "currency": "EGP"
          }
        },
        {
          "code": "PZ",
          "amount": {
            "amount": 82,
            "currency": "EGP"
          }
        },
        {
          "code": "QA",
          "amount": {
            "amount": 891,
            "currency": "EGP"
          }
        },
        {
          "code": "R9",
          "amount": {
            "amount": 149,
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
    "refundability": "UnKnown",
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": null
  },
  "isBspCommissionApplied": false,
  "diRemarks": [],
  "emdTickets": {}
}
```
### Retrieve
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "TravelportNdc",
  "pnr": "7FD3P7",
  "gdsPNR": "JJ87K8",
  "bookingToken": "2a081245-0c0c-4ee3-8522-de352c2010a8",
  "voidCapability": "FullVoidOnlyAllowed",
  "ticketingDate": "2026-12-03T12:42:00",
  "tickets": {
    "travelerRefId_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783108",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": null,
  "passengersSelectedSeats": {},
  "journeys": {
    "seg1?seg2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "seg1",
        "seg2"
      ]
    }
  },
  "flightSegments": {
    "seg1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T13:05:00",
      "arrivalDateTime": "2027-01-15T17:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1304",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "seg2": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2027-01-15T17:55:00",
      "arrivalDateTime": "2027-01-15T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1188",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "789"
    }
  },
  "priceClasses": {
    "ADTs1": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "FARE RULES ATC_EXCHANGE_ELIGIBILITY true",
        "FARE RULES ATC_REFUND_ELIGIBILITY true",
        "FARE RULES VOID_ELIGIBILITY true"
      ]
    },
    "ADTs2": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "FARE RULES ATC_EXCHANGE_ELIGIBILITY true",
        "FARE RULES ATC_REFUND_ELIGIBILITY true",
        "FARE RULES VOID_ELIGIBILITY true"
      ]
    }
  },
  "baggageDetails": {
    "product_11ADT": {
      "carryOnBaggage": "",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , Weight 25 Kilograms , weight concept routes: 25kg\npiece concept routes: 2 pieces, , 2PC || SecondCheckedBag: 1 Piece , Weight 25 Kilograms , weight concept routes: 25kg\npiece concept routes: 2 pieces, , 2PC"
    },
    "product_12ADT": {
      "carryOnBaggage": "",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , Weight 25 Kilograms , weight concept routes: 25kg\npiece concept routes: 2 pieces, , 2PC || SecondCheckedBag: 1 Piece , Weight 25 Kilograms , weight concept routes: 25kg\npiece concept routes: 2 pieces, , 2PC"
    }
  },
  "passengersList": {
    "travelerRefId_1": {
      "title": "MR",
      "name": {
        "first": "ALPHA MOHAMMED",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "0001-01-01T00:00:00",
      "gender": "None",
      "passengerTypeCode": "ADT",
      "contactRefId": "travelerRefId_1",
      "travelDocument": null,
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": null
    }
  },
  "contacts": {
    "travelerRefId_1": {
      "email": "Airline.Operations@wondertravel-eg.com",
      "phone": {
        "type": "Other",
        "countryDialingCode": "20",
        "phoneNumber": "1022186699"
      },
      "address": null
    }
  },
  "selectedOffer": {
    "offerId": "offer_1",
    "offerJourneys": [
      "seg1?seg2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "travelerRefId_1",
        "paxTotalAmount": {
          "amount": 13913.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 11047.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 2866,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 5407,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 1190,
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
              "amount": 1623,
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
            "code": "G4",
            "amount": {
              "amount": 891,
              "currency": "EGP"
            }
          },
          {
            "code": "PZ",
            "amount": {
              "amount": 82,
              "currency": "EGP"
            }
          },
          {
            "code": "QA",
            "amount": {
              "amount": 891,
              "currency": "EGP"
            }
          },
          {
            "code": "R9",
            "amount": {
              "amount": 149,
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
            "segmentRefId": "seg1",
            "priceClassRefId": "ADTs1",
            "baggageDetailsRefId": "product_11ADT",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "seg2",
            "priceClassRefId": "ADTs2",
            "baggageDetailsRefId": "product_12ADT",
            "cabinCode": "Economy",
            "rbd": "N"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 13913.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11047.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 2866,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 5407,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 1190,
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
            "amount": 1623,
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
          "code": "G4",
          "amount": {
            "amount": 891,
            "currency": "EGP"
          }
        },
        {
          "code": "PZ",
          "amount": {
            "amount": 82,
            "currency": "EGP"
          }
        },
        {
          "code": "QA",
          "amount": {
            "amount": 891,
            "currency": "EGP"
          }
        },
        {
          "code": "R9",
          "amount": {
            "amount": 149,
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
    "refundability": "UnKnown",
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": null
  },
  "emdTickets": {},
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## EK (CAI-IST)
### Book
```json
{
  "supplier": "TravelportNdc",
  "pnr": "BKKYDS",
  "gdsPNR": "JJ87LR",
  "bookingToken": "809c017d-394f-4326-88ee-4b702989dc69",
  "voidCapability": "FullVoidOnlyAllowed",
  "ticketingDate": "2026-12-03T12:45:22",
  "tickets": {
    "travelerRefId_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "1765768113806",
      "carrierCode": "EK"
    }
  },
  "passengersSelectedAncillaries": null,
  "passengersSelectedSeats": {},
  "journeys": {
    "seg_1?seg_2": {
      "origin": "CAI",
      "destination": "IST",
      "numberOfStops": 1,
      "segmentRefIds": [
        "seg_1",
        "seg_2"
      ]
    }
  },
  "flightSegments": {
    "seg_1": {
      "origin": "CAI",
      "destination": "DXB",
      "departureDateTime": "2027-01-15T08:00:00",
      "arrivalDateTime": "2027-01-15T13:15:00",
      "departureTerminal": "2",
      "arrivalTerminal": "3",
      "flightTime": 195,
      "operatingCarrierCode": "EK",
      "operatingFlightNumber": "930",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "930",
      "equipment": "77W"
    },
    "seg_2": {
      "origin": "DXB",
      "destination": "IST",
      "departureDateTime": "2027-01-15T14:20:00",
      "arrivalDateTime": "2027-01-15T18:30:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 310,
      "operatingCarrierCode": "EK",
      "operatingFlightNumber": "121",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "121",
      "equipment": "77W"
    }
  },
  "priceClasses": {
    "ADT": {
      "priceClassName": "Economy Saver",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        "Cancellation Fee (BeforeDeparture): 8111 EGP",
        "Cancellation Fee (NoShow): 16221 EGP",
        "Change Fee (AfterDeparture): 5407 EGP",
        "Change Fee (BeforeDeparture): 5407 EGP",
        "Change Fee (NoShow): 10814 EGP",
        "FARE RULES Ticketing NON-END/SAVER"
      ]
    }
  },
  "baggageDetails": {
    "product_11ADT": {
      "carryOnBaggage": "CarryOn: 1 Piece , CARRY7KG 15LB UPTO45LI 115LCM , 1PC",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , UPTO50LB 23KG MAX59IN 150CM , 2PC || SecondCheckedBag: 1 Piece , UPTO50LB 23KG MAX59IN 150CM , 2PC"
    },
    "product_12ADT": {
      "carryOnBaggage": "CarryOn: 1 Piece , CARRY7KG 15LB UPTO45LI 115LCM , 1PC",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , UPTO50LB 23KG MAX59IN 150CM , 2PC || SecondCheckedBag: 1 Piece , UPTO50LB 23KG MAX59IN 150CM , 2PC"
    }
  },
  "passengersList": {
    "travelerRefId_1": {
      "title": "MR",
      "name": {
        "first": "ALPHA MOHAMMED",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "0001-01-01T00:00:00",
      "gender": "None",
      "passengerTypeCode": "ADT",
      "contactRefId": "travelerRefId_1",
      "travelDocument": null,
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": null
    }
  },
  "contacts": {
    "travelerRefId_1": {
      "email": "Airline.Operations@wondertravel-eg.com",
      "phone": {
        "type": "Personal",
        "countryDialingCode": "90",
        "phoneNumber": "5324817306"
      },
      "address": null
    }
  },
  "selectedOffer": {
    "offerId": "offer_1",
    "offerJourneys": [
      "seg_1?seg_2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "travelerRefId_1",
        "paxTotalAmount": {
          "amount": 22382.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 10054.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 12328,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 6922,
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
            "code": "F6",
            "amount": {
              "amount": 737,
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
              "amount": 1623,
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
            "code": "ZR",
            "amount": {
              "amount": 74,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "seg_1",
            "priceClassRefId": "ADT",
            "baggageDetailsRefId": "product_11ADT",
            "cabinCode": "Economy",
            "rbd": "Q"
          },
          {
            "segmentRefId": "seg_2",
            "priceClassRefId": "ADT",
            "baggageDetailsRefId": "product_12ADT",
            "cabinCode": "Economy",
            "rbd": "Q"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 22382.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 10054.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 12328,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 6922,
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
          "code": "F6",
          "amount": {
            "amount": 737,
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
            "amount": 1623,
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
          "code": "ZR",
          "amount": {
            "amount": 74,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "UnKnown",
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": null
  },
  "isBspCommissionApplied": false,
  "diRemarks": [],
  "emdTickets": {}
}
```
### Retrieve
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "TravelportNdc",
  "pnr": "BKKYDS",
  "gdsPNR": "JJ87LR",
  "bookingToken": "809c017d-394f-4326-88ee-4b702989dc69",
  "voidCapability": "FullVoidOnlyAllowed",
  "ticketingDate": "2026-12-03T12:45:00",
  "tickets": {
    "travelerRefId_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "1765768113806",
      "carrierCode": "EK"
    }
  },
  "passengersSelectedAncillaries": null,
  "passengersSelectedSeats": {},
  "journeys": {
    "Flight_01?Flight_02": {
      "origin": "CAI",
      "destination": "IST",
      "numberOfStops": 1,
      "segmentRefIds": [
        "Flight_01",
        "Flight_02"
      ]
    }
  },
  "flightSegments": {
    "Flight_01": {
      "origin": "CAI",
      "destination": "DXB",
      "departureDateTime": "2027-01-15T08:00:00",
      "arrivalDateTime": "2027-01-15T13:15:00",
      "departureTerminal": "2",
      "arrivalTerminal": "3",
      "flightTime": 195,
      "operatingCarrierCode": "EK",
      "operatingFlightNumber": "930",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "930",
      "equipment": "77W"
    },
    "Flight_02": {
      "origin": "DXB",
      "destination": "IST",
      "departureDateTime": "2027-01-15T14:20:00",
      "arrivalDateTime": "2027-01-15T18:30:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 310,
      "operatingCarrierCode": "EK",
      "operatingFlightNumber": "121",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "121",
      "equipment": "77W"
    }
  },
  "priceClasses": {
    "ADTs1": {
      "priceClassName": "Economy Saver",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        " GDPR Data Protection Notice: Your personal data will be processed in accordance with the applicable carriers privacy policy and, if your booking is made via a reservation system provider (\"GDS\" ), with its privacy policy. These are available at https://www.iatatravelcentre.com/privacy.htm or from the carrier, GDS or TSP directly. You should read this documentation, which applies to your booking and specifies, for example, how your personal data is collected, stored, used, disclosed and transferred.",
        "Cancellation Fee (BeforeDeparture): 8111 EGP",
        "Cancellation Fee (NoShow): 16221 EGP",
        "Change Fee (AfterDeparture): 5407 EGP",
        "Change Fee (BeforeDeparture): 5407 EGP",
        "Change Fee (NoShow): 10814 EGP"
      ]
    },
    "ADTs2": {
      "priceClassName": "Economy Saver",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        " GDPR Data Protection Notice: Your personal data will be processed in accordance with the applicable carriers privacy policy and, if your booking is made via a reservation system provider (\"GDS\" ), with its privacy policy. These are available at https://www.iatatravelcentre.com/privacy.htm or from the carrier, GDS or TSP directly. You should read this documentation, which applies to your booking and specifies, for example, how your personal data is collected, stored, used, disclosed and transferred.",
        "Cancellation Fee (BeforeDeparture): 8111 EGP",
        "Cancellation Fee (NoShow): 16221 EGP",
        "Change Fee (AfterDeparture): 5407 EGP",
        "Change Fee (BeforeDeparture): 5407 EGP",
        "Change Fee (NoShow): 10814 EGP"
      ]
    }
  },
  "baggageDetails": {
    "product_11ADT": {
      "carryOnBaggage": "CarryOn: 1 Piece , Weight 7 Kilograms , Weight 15 Pounds , Height 115 Centimeters , Height 45 Inches , CARRY7KG 15LB UPTO45LI 115LCM , 1PC",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , Weight 50 Pounds , Weight 23 Kilograms , UPTO50LB 23KG MAX59IN 150CM , 2PC || SecondCheckedBag: 1 Piece , Weight 50 Pounds , Weight 23 Kilograms , UPTO50LB 23KG MAX59IN 150CM , 2PC"
    },
    "product_12ADT": {
      "carryOnBaggage": "CarryOn: 1 Piece , Weight 7 Kilograms , Weight 15 Pounds , Height 115 Centimeters , Height 45 Inches , CARRY7KG 15LB UPTO45LI 115LCM , 1PC",
      "checkInBaggage": "FirstCheckedBag: 1 Piece , Weight 50 Pounds , Weight 23 Kilograms , UPTO50LB 23KG MAX59IN 150CM , 2PC || SecondCheckedBag: 1 Piece , Weight 50 Pounds , Weight 23 Kilograms , UPTO50LB 23KG MAX59IN 150CM , 2PC"
    }
  },
  "passengersList": {
    "travelerRefId_1": {
      "title": "MR",
      "name": {
        "first": "ALPHA MOHAMMED",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "0001-01-01T00:00:00",
      "gender": "None",
      "passengerTypeCode": "ADT",
      "contactRefId": "travelerRefId_1",
      "travelDocument": null,
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": null
    }
  },
  "contacts": {
    "travelerRefId_1": {
      "email": "Airline.Operations@wondertravel-eg.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "90",
        "phoneNumber": "5324817306"
      },
      "address": null
    }
  },
  "selectedOffer": {
    "offerId": "offer_1",
    "offerJourneys": [
      "Flight_01?Flight_02"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "travelerRefId_1",
        "paxTotalAmount": {
          "amount": 22382.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 10054.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 12328,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 6922,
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
            "code": "F6",
            "amount": {
              "amount": 737,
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
              "amount": 1623,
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
            "code": "ZR",
            "amount": {
              "amount": 74,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "Flight_01",
            "priceClassRefId": "ADTs1",
            "baggageDetailsRefId": "product_11ADT",
            "cabinCode": "Economy",
            "rbd": "Q"
          },
          {
            "segmentRefId": "Flight_02",
            "priceClassRefId": "ADTs2",
            "baggageDetailsRefId": "product_12ADT",
            "cabinCode": "Economy",
            "rbd": "Q"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 22382.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 10054.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 12328,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 6922,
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
          "code": "F6",
          "amount": {
            "amount": 737,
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
            "amount": 1623,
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
          "code": "ZR",
          "amount": {
            "amount": 74,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "UnKnown",
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": null
  },
  "emdTickets": {},
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```

## BA (CAI-LHR)
### Book
```json
{
  "supplier": "TravelportNdc",
  "pnr": "XJKA5Q",
  "gdsPNR": "JJ87M4",
  "bookingToken": "e2f5f5de-b7cc-4d45-934e-ea49bfa14e58",
  "voidCapability": "FullVoidOnlyAllowed",
  "ticketingDate": "2026-12-03T12:46:11",
  "tickets": {
    "travelerRefId_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "1252116731674",
      "carrierCode": "BA"
    }
  },
  "passengersSelectedAncillaries": null,
  "passengersSelectedSeats": {},
  "journeys": {
    "seg_1": {
      "origin": "CAI",
      "destination": "LHR",
      "numberOfStops": 0,
      "segmentRefIds": [
        "seg_1"
      ]
    }
  },
  "flightSegments": {
    "seg_1": {
      "origin": "CAI",
      "destination": "LHR",
      "departureDateTime": "2027-01-15T17:15:00",
      "arrivalDateTime": "2027-01-15T20:40:00",
      "departureTerminal": "2",
      "arrivalTerminal": "5",
      "flightTime": 325,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": "397",
      "marketingCarrierCode": "BA",
      "marketingFlightNumber": "397",
      "equipment": "32Q"
    }
  },
  "priceClasses": {
    "ADT": {
      "priceClassName": "BASIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Change Fee (BeforeDeparture): 2710 EGP"
      ]
    }
  },
  "baggageDetails": {
    "product_11ADT": {
      "carryOnBaggage": "CarryOn: 1 Piece , Height 56 Centimeters , Width 45 Centimeters , Depth 25 Centimeters , Height 22 Inches , Width 18 Inches , Depth 10 Inches , Buy checked baggage allowances later AND 1 handbag/laptop bag per person AND You must be able to lift your bag unaided into the overhead locker*. AND You have selected a hand baggage only fare AND Extra baggage allowance charges AND Checked baggage allowances can be bought for an additional cost in Manage My Booking at any time after you have booked your flight(s). AND Plus 1 additional cabin bag per person AND To be placed under the seat in front of you*. AND Hand baggage allowance AND Up to 40cm x 30cm x 15cm/16in x 12in x 6in. AND Up to 56cm x 45cm x 25cm/22in x 18in x 10in. AND No checked baggage allowance for any passengers AND restrictions on what you can pack , 1PC",
      "checkInBaggage": "FirstCheckedBag: 0 Piece , 0PC"
    }
  },
  "passengersList": {
    "travelerRefId_1": {
      "title": "MR",
      "name": {
        "first": "ALPHA MOHAMMED",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "0001-01-01T00:00:00",
      "gender": "None",
      "passengerTypeCode": "ADT",
      "contactRefId": "travelerRefId_1",
      "travelDocument": null,
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": null
    }
  },
  "contacts": {
    "travelerRefId_1": {
      "email": "Airline.Operations@wondertravel-eg.com",
      "phone": {
        "type": "Personal",
        "countryDialingCode": "90",
        "phoneNumber": "5324817306"
      },
      "address": null
    }
  },
  "selectedOffer": {
    "offerId": "offer_1",
    "offerJourneys": [
      "seg_1"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "travelerRefId_1",
        "paxTotalAmount": {
          "amount": 12366.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 3444.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 8922,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "OA",
            "amount": {
              "amount": 121,
              "currency": "EGP"
            }
          },
          {
            "code": "YQ",
            "amount": {
              "amount": 825,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 177,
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
              "amount": 1623,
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
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "seg_1",
            "priceClassRefId": "ADT",
            "baggageDetailsRefId": "product_11ADT",
            "cabinCode": "Economy",
            "rbd": "O"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 12366.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 3444.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 8922,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "OA",
          "amount": {
            "amount": 121,
            "currency": "EGP"
          }
        },
        {
          "code": "YQ",
          "amount": {
            "amount": 825,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 177,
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
            "amount": 1623,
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
        }
      ],
      "discount": null
    },
    "refundability": "UnKnown",
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": null
  },
  "isBspCommissionApplied": false,
  "diRemarks": [],
  "emdTickets": {}
}
```
### Retrieve
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "TravelportNdc",
  "pnr": "XJKA5Q",
  "gdsPNR": "JJ87M4",
  "bookingToken": "e2f5f5de-b7cc-4d45-934e-ea49bfa14e58",
  "voidCapability": "FullVoidOnlyAllowed",
  "ticketingDate": "2026-12-03T12:46:00",
  "tickets": {
    "travelerRefId_1": {
      "ticketStatus": "Booked",
      "ticketNumber": "1252116731674",
      "carrierCode": "BA"
    }
  },
  "passengersSelectedAncillaries": null,
  "passengersSelectedSeats": {},
  "journeys": {
    "Flight_01": {
      "origin": "CAI",
      "destination": "LHR",
      "numberOfStops": 0,
      "segmentRefIds": [
        "Flight_01"
      ]
    }
  },
  "flightSegments": {
    "Flight_01": {
      "origin": "CAI",
      "destination": "LHR",
      "departureDateTime": "2027-01-15T17:15:00",
      "arrivalDateTime": "2027-01-15T20:40:00",
      "departureTerminal": "2",
      "arrivalTerminal": "5",
      "flightTime": 325,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": "397",
      "marketingCarrierCode": "BA",
      "marketingFlightNumber": "397",
      "equipment": "32Q"
    }
  },
  "priceClasses": {
    "ADTs1": {
      "priceClassName": "BASIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Change Fee (BeforeDeparture): 2710 EGP"
      ]
    }
  },
  "baggageDetails": {
    "product_11ADT": {
      "carryOnBaggage": "CarryOn: 1 Piece , Buy checked baggage allowances later AND 1 handbag/laptop ba , 1PC",
      "checkInBaggage": "FirstCheckedBag: 0 Piece , 0PC"
    }
  },
  "passengersList": {
    "travelerRefId_1": {
      "title": "MR",
      "name": {
        "first": "ALPHA MOHAMMED",
        "middle": null,
        "last": "TESTER"
      },
      "birthDate": "0001-01-01T00:00:00",
      "gender": "None",
      "passengerTypeCode": "ADT",
      "contactRefId": "travelerRefId_1",
      "travelDocument": null,
      "parentPaxRefId": null,
      "nationality": null,
      "residentCountry": null,
      "age": null
    }
  },
  "contacts": {
    "travelerRefId_1": {
      "email": "Airline.Operations@wondertravel-eg.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "90",
        "phoneNumber": "5324817306"
      },
      "address": null
    }
  },
  "selectedOffer": {
    "offerId": "offer_1",
    "offerJourneys": [
      "Flight_01"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "travelerRefId_1",
        "paxTotalAmount": {
          "amount": 12366.8,
          "currency": "EGP"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 3444.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 8922,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "OA",
            "amount": {
              "amount": 121,
              "currency": "EGP"
            }
          },
          {
            "code": "YQ",
            "amount": {
              "amount": 825,
              "currency": "EGP"
            }
          },
          {
            "code": "YR",
            "amount": {
              "amount": 177,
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
              "amount": 1623,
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
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "Flight_01",
            "priceClassRefId": "ADTs1",
            "baggageDetailsRefId": "product_11ADT",
            "cabinCode": "Economy",
            "rbd": "O"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 12366.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 3444.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 8922,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "OA",
          "amount": {
            "amount": 121,
            "currency": "EGP"
          }
        },
        {
          "code": "YQ",
          "amount": {
            "amount": 825,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 177,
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
            "amount": 1623,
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
        }
      ],
      "discount": null
    },
    "refundability": "UnKnown",
    "isDealCodeApplied": false,
    "appliedDealCode": null,
    "isPromoted": false,
    "appliedPromotionCode": null
  },
  "emdTickets": {},
  "isBspCommissionApplied": false,
  "diRemarks": []
}
```
