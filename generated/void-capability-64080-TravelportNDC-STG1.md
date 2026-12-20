# voidCapability Check – Work Item 64080 (TravelportNDC, STG 1)

| | |
|---|---|
| Supplier / selector | TravelportNDC / EGY (spelled "TravelPortNDC" in the request; the collection spelling "TravelportNDC" was used) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | CAI-JED, 2027-01-15, 1 ADT; marketing carrier(s): QR |
| Executed | 2026-12-03T12:42:38.817Z (direct HTTP calls from Node; API key not written here) |
| Booking created | PNR 7FD3P7 / gdsPNR JJ87K8; tickets: {"travelerRefId_1":{"ticketStatus":"Booked","ticketNumber":"1572141783108","carrierCode":"QR"}}; Retrieve bookingStatus "Booked" (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |
| Retrieve Book | 200 | Yes (top-level) | "FullVoidOnlyAllowed" |

Consistent. This is the first successful TravelportNDC Book. The carrier is QR, the same carrier whose earlier Book calls (CAI-DXB, 2026-11-29 and 2026-12-01) failed with "TRAVEL DOCUMENT IS MISSING OR INVALID"; this CAI-JED booking succeeded and was ticketed (ticket 1572141783108). So the earlier failure is not simply "QR always fails": it may depend on the route/offer, the environment state at the time, or a fix deployed since. Not determined. The earlier TravelportNDC readings (Hold/Retrieve, 2026-11-29) were "None" on unticketed holds; this ticketed booking is FullVoidOnlyAllowed, which suggests the value depends on whether the booking is ticketed (inference).

## User Story Alignment
Book and Retrieve agree (AC 4 holds). TravelportNDC returns both None (held, QR) and FullVoidOnlyAllowed (ticketed, this carrier), so the property is populated per booking rather than fixed per supplier. Correctness unconfirmed (Void not called); may change with time on re-read (not done).

## Full Book Response (JSON)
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

## Full Retrieve Book Response (JSON)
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
