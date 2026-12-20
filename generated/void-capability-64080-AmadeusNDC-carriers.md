# voidCapability Check – Work Item 64080: AmadeusNDC with different carriers (STG 1)

| | |
|---|---|
| Supplier / selector | AmadeusNDC / EGY |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Travel date | 2027-01-15, 1 ADT, from Cairo |
| Executed | 2026-12-03 (direct HTTP calls from Node; API key not written here) |

## Summary Table
| Offer | Ticket carrier | PNR | Book HTTP | Book voidCapability | Retrieve HTTP | Retrieve voidCapability |
|---|---|---|---|---|---|---|
| QR (CAI-DXB, offer #0) | QR | 7FAAUV | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed |
| LO (CAI-LHR, offer #0) | LO | XJHWUV | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed |
| QR+WY codeshare (CAI-BAH, offer #15) | QR | 7FC2VI | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed |
| QR (CAI-AUH, offer #0) | QR | 7FALL9 | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed |
| (earlier, 2026-12-03) SM, CAI-JED | SM | 7FAQYI | 200 | FullVoidOnlyAllowed | 200 | FullVoidOnlyAllowed |

**Result: Book and Retrieve agree on every successful booking, and the value is FullVoidOnlyAllowed for all of them, across four ticket carriers/marketing combinations (SM, QR, LO, and a QR+WY codeshare).** The value did not vary by carrier at issue time. Caveat: the WY offer is a codeshare ticketed on QR, so it is not an independent third carrier; real distinct ticketing carriers booked are SM, QR and LO (three).

## Attempts that failed (no booking created)
| Offer | Result |
|---|---|
| CAI-LHR #1, #5, #10 and CAI-IST #11 (offers with AF/KL segments) | Book 409 "Payment Failure, Card Brand not Accepted" (supplier error 38857). Same failure on all four, so AF/KL fares cannot be booked with the test payment data. Not a voidCapability issue. |
| CAI-ADD offer #2 (QR+KQ) | Book 409 "NOT AVAILABLE AND WAITLIST CLOSED (AIRLINE QR)" |

## What is not shown
- Whether FullVoidOnlyAllowed is correct for each carrier (Void was not called).
- Behaviour over time: earlier AmadeusNDC bookings changed from FullVoidOnlyAllowed to VoidNotAllowed after two days. These new bookings could be re-read later to see whether all carriers age the same way (not done).
- AF and KL could not be tested.

## User Story Alignment
AC 4 (consistency between Book and Retrieve) holds for AmadeusNDC across the carriers tested. The same value for all carriers is consistent with a supplier-level (not carrier-level) mapping, which is an inference.

## Full responses (Book and Retrieve per booking)

## QR (CAI-DXB, offer #0)
### Book
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "7FAAUV",
  "gdsPNR": "7FA4H8",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTI5ODkzmKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCUcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEDwpGUpzE0NjI4LjitUVIxNTc3RkFBVVYwMKJRUqNFR1CjRUdZ1/8d/lBwaxFejA==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:20:28.1258015Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783105",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1-2": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG1",
        "SEG2"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T02:15:00",
      "arrivalDateTime": "2027-01-15T06:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1310",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "SEG2": {
      "origin": "DOH",
      "destination": "DXB",
      "departureDateTime": "2027-01-15T07:35:00",
      "arrivalDateTime": "2027-01-15T09:55:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 80,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1006",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1006",
      "equipment": "359"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "Hand baggage - 1 piece, 7kg total",
        "Checked Baggage - Weight concept routes: 25kg Piece concept routes: 2 pieces, 23kg each",
        "Refund Fees - Charges will apply",
        "Change Fees - Charges will apply",
        "Lounge Access - Charges will apply",
        "Combination of Fares - When a ticket is booked with a combination of fares, the most restrictive cancellation rule will apply.",
        "Seat selection - Standard Seat :Charges will apply Preferred Seat :Charges will apply",
        "CAI QR X/DOH QR DXB Q CAIDXB20.00 47.00NUC67.00END ROE1.00",
        "90200305 AG-1A /C1-2 NON END/CHNG PENALTIES AS PER RULE",
        "Refund not permitted after departure no show",
        "Refund not permitted before departure no show",
        "Refund not permitted after departure",
        "Refund not permitted before departure",
        "Reissue permitted after departure no show",
        "Reissue permitted before departure no show",
        "Reissue permitted after departure",
        "Reissue permitted before departure"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 - pieces"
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
        "documentNumber": "P9129893",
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
    "offerId": "3bdf9082-dc7a-4834-a39f-547cd117a941",
    "offerJourneys": [
      "FLT1-2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 14628.8,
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
          "amount": 11005.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 3623,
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
            "code": "ZR",
            "amount": {
              "amount": 74,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG2",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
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
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalAmount": {
        "amount": 14628.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11005.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 3623,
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
          "code": "ZR",
          "amount": {
            "amount": 74,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "NotRefundable",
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
### Retrieve
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "AmadeusNDC",
  "pnr": "7FAAUV",
  "gdsPNR": "7FA4H8",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTI5ODkzmKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCUcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEDwpGUpzE0NjI4LjitUVIxNTc3RkFBVVYwMKJRUqNFR1CjRUdZ1/8d/lBwaxFejA==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:20:28.1258015Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783105",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1-2": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG1",
        "SEG2"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T02:15:00",
      "arrivalDateTime": "2027-01-15T06:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1310",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "SEG2": {
      "origin": "DOH",
      "destination": "DXB",
      "departureDateTime": "2027-01-15T07:35:00",
      "arrivalDateTime": "2027-01-15T09:55:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 80,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1006",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1006",
      "equipment": "359"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "Hand baggage - 1 piece, 7kg total",
        "Checked Baggage - Weight concept routes: 25kg Piece concept routes: 2 pieces, 23kg each",
        "Refund Fees - Charges will apply",
        "Change Fees - Charges will apply",
        "Lounge Access - Charges will apply",
        "Combination of Fares - When a ticket is booked with a combination of fares, the most restrictive cancellation rule will apply.",
        "Seat selection - Standard Seat :Charges will apply Preferred Seat :Charges will apply",
        "CAI QR X/DOH QR DXB Q CAIDXB20.00 47.00NUC67.00END ROE1.00",
        "90200305 AG-1A /C1-2 NON END/CHNG PENALTIES AS PER RULE",
        "Refund not permitted after departure no show",
        "Refund not permitted before departure no show",
        "Refund not permitted after departure",
        "Refund not permitted before departure",
        "Reissue permitted after departure no show",
        "Reissue permitted before departure no show",
        "Reissue permitted after departure",
        "Reissue permitted before departure"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 - pieces"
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
        "documentNumber": "P9129893",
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
    "offerId": "8f7b7b1e-8320-4dd2-844d-8566bc614cd9",
    "offerJourneys": [
      "FLT1-2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 14628.8,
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
          "amount": 11005.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 3623,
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
            "code": "ZR",
            "amount": {
              "amount": 74,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG2",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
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
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalAmount": {
        "amount": 14628.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11005.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 3623,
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
          "code": "ZR",
          "amount": {
            "amount": 74,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "NotRefundable",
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

## LO (CAI-LHR, offer #0)
### Book
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "XJHWUV",
  "gdsPNR": "7FA4CA",
  "bookingToken": "&x9Jj0gAAAM3yFpeBqFA5MTY0OTE1mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCTcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEDwpGUpjk4ODkuOK1MTzA4MFhKSFdVVjAwokxPo0VHUKNFR1nX/4TETLBrEV6y",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:21:06.5568643Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "0802417493668",
      "carrierCode": "LO"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1-2": {
      "origin": "CAI",
      "destination": "LHR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG1",
        "SEG2"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "WAW",
      "departureDateTime": "2027-01-15T12:00:00",
      "arrivalDateTime": "2027-01-15T15:15:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 255,
      "operatingCarrierCode": "LO",
      "operatingFlightNumber": "150",
      "marketingCarrierCode": "LO",
      "marketingFlightNumber": "150",
      "equipment": "7M8"
    },
    "SEG2": {
      "origin": "WAW",
      "destination": "LHR",
      "departureDateTime": "2027-01-15T20:15:00",
      "arrivalDateTime": "2027-01-15T22:00:00",
      "departureTerminal": null,
      "arrivalTerminal": "2",
      "flightTime": 165,
      "operatingCarrierCode": "LO",
      "operatingFlightNumber": "285",
      "marketingCarrierCode": "LO",
      "marketingFlightNumber": "285",
      "equipment": "7M8"
    }
  },
  "priceClasses": {
    "SAVER": {
      "priceClassName": "Economy Saver",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Upgrade based on miles for frequent flyer program - RBD Standard",
        "Upgrade for frequent flyer program - Yes",
        "Carry-on baggage - permitted - 8 KG",
        "Checked baggage - at charge",
        "Cancellation after departure - not permitted",
        "Cancellation before departure - not permitted",
        "Cancellation for no show at first flight - not permitted",
        "Cancellation for no show at subsequent flight - not permitted",
        "Change after departure - at charge",
        "Change before departure - at charge",
        "Change for no show at first flight - not permitted",
        "Change for no show at subsquent flight - not permitted",
        "Lounge accsess - at charge",
        "Priority boarding - not permitted",
        "Priority check-in - not permitted",
        "Priority security (Fast-Track) - at charge",
        "Seat selection - at charge",
        "CAI LO X/WAW LO LON80.37NUC80.37END ROE1.00",
        "NONREF/ CHNG RESTRICTED",
        "Refund not permitted after departure no show",
        "Refund not permitted before departure no show",
        "Refund not permitted after departure",
        "Refund not permitted before departure",
        "Reissue not permitted after departure no show",
        "Reissue not permitted before departure no show",
        "Reissue permitted after departure",
        "Reissue permitted before departure"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "Check Fare Rule!"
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
        "documentNumber": "P9164915",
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
    "offerId": "5ffde22f-99ab-4beb-a0d8-787f47282de2",
    "offerJourneys": [
      "FLT1-2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 9889.8,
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
          "amount": 5563.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4326,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 1884,
              "currency": "EGP"
            }
          },
          {
            "code": "YQ",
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
          },
          {
            "code": "ND",
            "amount": {
              "amount": 19,
              "currency": "EGP"
            }
          },
          {
            "code": "XW",
            "amount": {
              "amount": 1162,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "SAVER",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "W"
          },
          {
            "segmentRefId": "SEG2",
            "priceClassRefId": "SAVER",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "W"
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
        "amount": 9889.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 5563.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4326,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 2061,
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
          "code": "ND",
          "amount": {
            "amount": 19,
            "currency": "EGP"
          }
        },
        {
          "code": "XW",
          "amount": {
            "amount": 1162,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "NotRefundable",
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
### Retrieve
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "AmadeusNDC",
  "pnr": "XJHWUV",
  "gdsPNR": "7FA4CA",
  "bookingToken": "&x9Jj0gAAAM3yFpeBqFA5MTY0OTE1mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCTcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEDwpGUpjk4ODkuOK1MTzA4MFhKSFdVVjAwokxPo0VHUKNFR1nX/4TETLBrEV6y",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:21:06.5568643Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "0802417493668",
      "carrierCode": "LO"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1-2": {
      "origin": "CAI",
      "destination": "LHR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG1",
        "SEG2"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "WAW",
      "departureDateTime": "2027-01-15T12:00:00",
      "arrivalDateTime": "2027-01-15T15:15:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 255,
      "operatingCarrierCode": "LO",
      "operatingFlightNumber": "150",
      "marketingCarrierCode": "LO",
      "marketingFlightNumber": "150",
      "equipment": "7M8"
    },
    "SEG2": {
      "origin": "WAW",
      "destination": "LHR",
      "departureDateTime": "2027-01-15T20:15:00",
      "arrivalDateTime": "2027-01-15T22:00:00",
      "departureTerminal": null,
      "arrivalTerminal": "2",
      "flightTime": 165,
      "operatingCarrierCode": "LO",
      "operatingFlightNumber": "285",
      "marketingCarrierCode": "LO",
      "marketingFlightNumber": "285",
      "equipment": "7M8"
    }
  },
  "priceClasses": {
    "SAVER": {
      "priceClassName": "Economy Saver",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Upgrade based on miles for frequent flyer program - RBD Standard",
        "Upgrade for frequent flyer program - Yes",
        "Carry-on baggage - permitted - 8 KG",
        "Checked baggage - at charge",
        "Cancellation after departure - not permitted",
        "Cancellation before departure - not permitted",
        "Cancellation for no show at first flight - not permitted",
        "Cancellation for no show at subsequent flight - not permitted",
        "Change after departure - at charge",
        "Change before departure - at charge",
        "Change for no show at first flight - not permitted",
        "Change for no show at subsquent flight - not permitted",
        "Lounge accsess - at charge",
        "Priority boarding - not permitted",
        "Priority check-in - not permitted",
        "Priority security (Fast-Track) - at charge",
        "Seat selection - at charge",
        "CAI LO X/WAW LO LON80.37NUC80.37END ROE1.00",
        "NONREF/ CHNG RESTRICTED",
        "Refund not permitted after departure no show",
        "Refund not permitted before departure no show",
        "Refund not permitted after departure",
        "Refund not permitted before departure",
        "Reissue not permitted after departure no show",
        "Reissue not permitted before departure no show",
        "Reissue permitted after departure",
        "Reissue permitted before departure"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "Check Fare Rule!"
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
        "documentNumber": "P9164915",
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
    "offerId": "61af030f-65f3-42d4-a09d-ecdd3443570c",
    "offerJourneys": [
      "FLT1-2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 9889.8,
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
          "amount": 5563.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4326,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 1884,
              "currency": "EGP"
            }
          },
          {
            "code": "YQ",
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
          },
          {
            "code": "ND",
            "amount": {
              "amount": 19,
              "currency": "EGP"
            }
          },
          {
            "code": "XW",
            "amount": {
              "amount": 1162,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "SAVER",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "W"
          },
          {
            "segmentRefId": "SEG2",
            "priceClassRefId": "SAVER",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "W"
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
        "amount": 9889.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 5563.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4326,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 2061,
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
          "code": "ND",
          "amount": {
            "amount": 19,
            "currency": "EGP"
          }
        },
        {
          "code": "XW",
          "amount": {
            "amount": 1162,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "NotRefundable",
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

## QR+WY codeshare (CAI-BAH, offer #15)
### Book
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "7FC2VI",
  "gdsPNR": "7FB8GG",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTY1OTc5mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCUcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEBwpGUpzMwNDM4LjitUVIxNTc3RkMyVkkwMKJRUqNFR1CjRUdZ1/+Zn5zAaxFgBw==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:26:47.6443436Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783107",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1-2-3": {
      "origin": "CAI",
      "destination": "BAH",
      "numberOfStops": 2,
      "segmentRefIds": [
        "SEG1",
        "SEG2",
        "SEG3"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T02:15:00",
      "arrivalDateTime": "2027-01-15T06:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1310",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "SEG2": {
      "origin": "DOH",
      "destination": "MCT",
      "departureDateTime": "2027-01-15T08:30:00",
      "arrivalDateTime": "2027-01-15T11:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 95,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1126",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1126",
      "equipment": "77W"
    },
    "SEG3": {
      "origin": "MCT",
      "destination": "BAH",
      "departureDateTime": "2027-01-15T14:50:00",
      "arrivalDateTime": "2027-01-15T15:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 110,
      "operatingCarrierCode": "WY",
      "operatingFlightNumber": "655",
      "marketingCarrierCode": "WY",
      "marketingFlightNumber": "655",
      "equipment": "7M8"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "Hand baggage - 1 piece, 7kg total",
        "Checked Baggage - Weight concept routes: 25kg Piece concept routes: 2 pieces, 23kg each",
        "Refund Fees - Charges will apply",
        "Change Fees - Charges will apply",
        "Lounge Access - Charges will apply",
        "Combination of Fares - When a ticket is booked with a combination of fares, the most restrictive cancellation rule will apply.",
        "Seat selection - Standard Seat :Charges will apply Preferred Seat :Charges will apply",
        "CAI QR X/DOH QR X/MCT WY BAH Q CAIBAH20.00 280.00NUC300.00END ROE1.00",
        "90200305 AG-1A /C1-3 NON END/CHNG PENALTIES AS PER RULE",
        "Refund permitted after departure no show",
        "Refund permitted before departure no show",
        "Refund permitted after departure",
        "Refund permitted before departure",
        "Reissue permitted after departure no show",
        "Reissue permitted before departure no show",
        "Reissue permitted after departure",
        "Reissue permitted before departure"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 - pieces"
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
        "documentNumber": "P9165979",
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
    "offerId": "62c6ec3a-a743-43d4-a5a9-8f6dbc493633",
    "offerJourneys": [
      "FLT1-2-3"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 30438.8,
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
          "amount": 14217.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 16221,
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
            "code": "YQ",
            "amount": {
              "amount": 2271,
              "currency": "EGP"
            }
          },
          {
            "code": "YQ",
            "amount": {
              "amount": 423,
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
            "code": "I2",
            "amount": {
              "amount": 141,
              "currency": "EGP"
            }
          },
          {
            "code": "OM",
            "amount": {
              "amount": 141,
              "currency": "EGP"
            }
          },
          {
            "code": "S6",
            "amount": {
              "amount": 310,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG2",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG3",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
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
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalAmount": {
        "amount": 30438.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 14217.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 16221,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 8101,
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
          "code": "I2",
          "amount": {
            "amount": 141,
            "currency": "EGP"
          }
        },
        {
          "code": "OM",
          "amount": {
            "amount": 141,
            "currency": "EGP"
          }
        },
        {
          "code": "S6",
          "amount": {
            "amount": 310,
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
### Retrieve
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "AmadeusNDC",
  "pnr": "7FC2VI",
  "gdsPNR": "7FB8GG",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTY1OTc5mKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCUcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEBwpGUpzMwNDM4LjitUVIxNTc3RkMyVkkwMKJRUqNFR1CjRUdZ1/+Zn5zAaxFgBw==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:26:47.6443436Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783107",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1-2-3": {
      "origin": "CAI",
      "destination": "BAH",
      "numberOfStops": 2,
      "segmentRefIds": [
        "SEG1",
        "SEG2",
        "SEG3"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T02:15:00",
      "arrivalDateTime": "2027-01-15T06:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1310",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "SEG2": {
      "origin": "DOH",
      "destination": "MCT",
      "departureDateTime": "2027-01-15T08:30:00",
      "arrivalDateTime": "2027-01-15T11:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 95,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1126",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1126",
      "equipment": "77W"
    },
    "SEG3": {
      "origin": "MCT",
      "destination": "BAH",
      "departureDateTime": "2027-01-15T14:50:00",
      "arrivalDateTime": "2027-01-15T15:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 110,
      "operatingCarrierCode": "WY",
      "operatingFlightNumber": "655",
      "marketingCarrierCode": "WY",
      "marketingFlightNumber": "655",
      "equipment": "7M8"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "Hand baggage - 1 piece, 7kg total",
        "Checked Baggage - Weight concept routes: 25kg Piece concept routes: 2 pieces, 23kg each",
        "Refund Fees - Charges will apply",
        "Change Fees - Charges will apply",
        "Lounge Access - Charges will apply",
        "Combination of Fares - When a ticket is booked with a combination of fares, the most restrictive cancellation rule will apply.",
        "Seat selection - Standard Seat :Charges will apply Preferred Seat :Charges will apply",
        "CAI QR X/DOH QR X/MCT WY BAH Q CAIBAH20.00 280.00NUC300.00END ROE1.00",
        "90200305 AG-1A /C1-3 NON END/CHNG PENALTIES AS PER RULE",
        "Refund permitted after departure no show",
        "Refund permitted before departure no show",
        "Refund permitted after departure",
        "Refund permitted before departure",
        "Reissue permitted after departure no show",
        "Reissue permitted before departure no show",
        "Reissue permitted after departure",
        "Reissue permitted before departure"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 - pieces"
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
        "documentNumber": "P9165979",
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
    "offerId": "138a90be-6840-4d26-b33b-a6d93e90b477",
    "offerJourneys": [
      "FLT1-2-3"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 30438.8,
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
          "amount": 14217.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 16221,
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
            "code": "YQ",
            "amount": {
              "amount": 2271,
              "currency": "EGP"
            }
          },
          {
            "code": "YQ",
            "amount": {
              "amount": 423,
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
            "code": "I2",
            "amount": {
              "amount": 141,
              "currency": "EGP"
            }
          },
          {
            "code": "OM",
            "amount": {
              "amount": 141,
              "currency": "EGP"
            }
          },
          {
            "code": "S6",
            "amount": {
              "amount": 310,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG2",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG3",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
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
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalAmount": {
        "amount": 30438.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 14217.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 16221,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 8101,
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
          "code": "I2",
          "amount": {
            "amount": 141,
            "currency": "EGP"
          }
        },
        {
          "code": "OM",
          "amount": {
            "amount": 141,
            "currency": "EGP"
          }
        },
        {
          "code": "S6",
          "amount": {
            "amount": 310,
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

## QR (CAI-AUH, offer #0)
### Book
```json
{
  "supplier": "AmadeusNDC",
  "pnr": "7FALL9",
  "gdsPNR": "7FB75B",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTAzMzAzmKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCUcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEDwpGUpzE1MTE1LjitUVIxNTc3RkFMTDkwMKJRUqNFR1CjRUdZ1/+OV9/QaxFfbg==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:24:14.5970309Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783106",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1-2": {
      "origin": "CAI",
      "destination": "AUH",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG1",
        "SEG2"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T20:20:00",
      "arrivalDateTime": "2027-01-16T00:25:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1308",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1308",
      "equipment": "77W"
    },
    "SEG2": {
      "origin": "DOH",
      "destination": "AUH",
      "departureDateTime": "2027-01-16T01:40:00",
      "arrivalDateTime": "2027-01-16T03:50:00",
      "departureTerminal": null,
      "arrivalTerminal": "A",
      "flightTime": 70,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1040",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1040",
      "equipment": "320"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "Hand baggage - 1 piece, 7kg total",
        "Checked Baggage - Weight concept routes: 25kg Piece concept routes: 2 pieces, 23kg each",
        "Refund Fees - Charges will apply",
        "Change Fees - Charges will apply",
        "Lounge Access - Charges will apply",
        "Combination of Fares - When a ticket is booked with a combination of fares, the most restrictive cancellation rule will apply.",
        "Seat selection - Standard Seat :Charges will apply Preferred Seat :Charges will apply",
        "CAI QR X/DOH QR AUH Q CAIAUH20.00 56.00NUC76.00END ROE1.00",
        "90200305 AG-1A /C1-2 NON END/CHNG PENALTIES AS PER RULE",
        "Refund not permitted after departure no show",
        "Refund not permitted before departure no show",
        "Refund not permitted after departure",
        "Refund not permitted before departure",
        "Reissue permitted after departure no show",
        "Reissue permitted before departure no show",
        "Reissue permitted after departure",
        "Reissue permitted before departure"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 - pieces"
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
        "documentNumber": "P9103303",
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
    "offerId": "eb9e3b4e-f3d9-4328-8488-2f939564541d",
    "offerJourneys": [
      "FLT1-2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 15115.8,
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
          "amount": 11005.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4110,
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
            "code": "ZR",
            "amount": {
              "amount": 74,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG2",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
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
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalAmount": {
        "amount": 15115.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11005.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4110,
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
          "code": "ZR",
          "amount": {
            "amount": 74,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "NotRefundable",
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
### Retrieve
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "Booked",
  "pcc": "",
  "supplier": "AmadeusNDC",
  "pnr": "7FALL9",
  "gdsPNR": "7FB75B",
  "bookingToken": "&x9Nj0gAAAM7yFpeBqFA5MTAzMzAzmKJFR6hNb2hhbW1lZKJFR9f/hYOwAF4NPXIKAPCUcSmr8qJFR6ExpUFscGhhgaExk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22TqFBlcnNvbmFsoys5MKo1MzI0ODE3MzA2lLFBbCBNYWpheiwgU2hhcmphaLJCdWlsZGluZyAzLCBBcHQgMTWnU2hhcmphaKJBRZEDwpGUpzE1MTE1LjitUVIxNTc3RkFMTDkwMKJRUqNFR1CjRUdZ1/+OV9/QaxFfbg==",
  "voidCapability": "FullVoidOnlyAllowed",
  "creationDate": "2026-12-03T12:24:14.5970309Z",
  "ticketingDate": "2026-12-03T00:00:00",
  "tickets": {
    "PAX2": {
      "ticketStatus": "Booked",
      "ticketNumber": "1572141783106",
      "carrierCode": "QR"
    }
  },
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "FLT1-2": {
      "origin": "CAI",
      "destination": "AUH",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG1",
        "SEG2"
      ]
    }
  },
  "flightSegments": {
    "SEG1": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2027-01-15T20:20:00",
      "arrivalDateTime": "2027-01-16T00:25:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 185,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1308",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1308",
      "equipment": "77W"
    },
    "SEG2": {
      "origin": "DOH",
      "destination": "AUH",
      "departureDateTime": "2027-01-16T01:40:00",
      "arrivalDateTime": "2027-01-16T03:50:00",
      "departureTerminal": null,
      "arrivalTerminal": "A",
      "flightTime": 70,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1040",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1040",
      "equipment": "320"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "Hand baggage - 1 piece, 7kg total",
        "Checked Baggage - Weight concept routes: 25kg Piece concept routes: 2 pieces, 23kg each",
        "Refund Fees - Charges will apply",
        "Change Fees - Charges will apply",
        "Lounge Access - Charges will apply",
        "Combination of Fares - When a ticket is booked with a combination of fares, the most restrictive cancellation rule will apply.",
        "Seat selection - Standard Seat :Charges will apply Preferred Seat :Charges will apply",
        "CAI QR X/DOH QR AUH Q CAIAUH20.00 56.00NUC76.00END ROE1.00",
        "90200305 AG-1A /C1-2 NON END/CHNG PENALTIES AS PER RULE",
        "Refund not permitted after departure no show",
        "Refund not permitted before departure no show",
        "Refund not permitted after departure",
        "Refund not permitted before departure",
        "Reissue permitted after departure no show",
        "Reissue permitted before departure no show",
        "Reissue permitted after departure",
        "Reissue permitted before departure"
      ]
    }
  },
  "baggageDetails": {
    "BAGALLOW_1": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 - pieces"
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
        "documentNumber": "P9103303",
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
    "offerId": "8ef8fee2-3a16-416c-bfa5-ff6e11e51a25",
    "offerJourneys": [
      "FLT1-2"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAX2",
        "paxTotalAmount": {
          "amount": 15115.8,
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
          "amount": 11005.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 4110,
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
            "code": "ZR",
            "amount": {
              "amount": 74,
              "currency": "EGP"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG1",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
            "cabinCode": "Economy",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG2",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "BAGALLOW_1",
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
      "totalSelectedSeatsAmount": {
        "amount": 0,
        "currency": "EGP"
      },
      "totalAmount": {
        "amount": 15115.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11005.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 4110,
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
          "code": "ZR",
          "amount": {
            "amount": 74,
            "currency": "EGP"
          }
        }
      ],
      "discount": null
    },
    "refundability": "NotRefundable",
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
