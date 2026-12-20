# Blocked Test Case Evidence – Work Item 83675 (Air Blue – Void)

Environment: NWSTG3, supplier AirBlue, selector EGY (UAE where stated). Collected 2026-12-20 from real calls. API key redacted, supplier raw XML omitted, long ids clipped. Raw logs: `generated/batch/log83675-run.json`, `log83675-pilot2.json`, `log83675-probe3.json`.

## Root causes
1. **AirBlue agency account limit exceeded on Book** (EV-1, EV-2). This stops every case that needs a ticketed booking.
2. **Void is rejected on unpaid holds** with code 193 (EV-3). Holds are the only bookings that can be created.

## Blocked cases and their evidence
| TC | Blocker | Evidence |
|---|---|---|
| TC-01 | Book balance | EV-1 |
| TC-02 | No successful Void | EV-3, EV-4 |
| TC-03 | Book not possible | EV-1, EV-5 |
| TC-04 | Book not possible, hold void rejected | EV-1, EV-3, EV-5 |
| TC-05 | BookAfterHold needs payment | EV-1 |
| TC-07 | Ticketed void blocked | EV-1, EV-11 |
| TC-08 | Ticketed void blocked | EV-1, EV-12 |
| TC-09 | Book balance | EV-1 |
| TC-10 | No tickets exist | EV-1 |
| TC-11 | Void always rejected | EV-3, EV-6 |
| TC-13 | Masked by state error | EV-3, EV-7 |
| TC-18 | Masked by state error | EV-9 |
| TC-19 | No aged ticketed booking | EV-1 |
| TC-22 | Masked by state error | EV-8 |
| TC-24 | Void always rejected | EV-10 |
| TC-25 | No successful Void to time | EV-3 |
| TC-26 | Ticketed void blocked, state error masks selector | EV-2, EV-13 |
| TC-28 | No ticketed booking exists | EV-1 |
| TC-29 | Void rejected, seat stays held | EV-3, EV-4 |

TC-27 is Not Run (out of scope), so it has no evidence.

## Evidence index
| ID | Evidence | Cases |
|---|---|---|
| EV-1 | Book with valid seats rejected: agency balance (EGY) | TC-01, 02, 03, 04, 05, 09, 10, 19, 28 |
| EV-2 | Book with valid seats rejected: agency balance (UAE) | TC-26 (and the same blocker as EV-1) |
| EV-3 | Void of an unpaid hold is rejected | TC-02, 04, 06, 11, 29 |
| EV-4 | Retrieve after the rejected Void: booking still OnHold | TC-02, 29 |
| EV-5 | Retrieve of the hold shows voidCapability (Hold and Retrieve agree) | TC-03, 04 |
| EV-6 | Same Void request twice: identical rejection | TC-11 |
| EV-7 | Wrong surname returns the same error as a correct surname | TC-13, 22 |
| EV-8 | Lower-case surname returns the same error | TC-22 |
| EV-9 | Wrong bookingToken returns the same error | TC-18 |
| EV-10 | Parallel Voids: both rejected | TC-24 |
| EV-11 | Multi-passenger hold created, Void rejected | TC-07 |
| EV-12 | Round-trip hold created, Void rejected | TC-08 |
| EV-13 | UAE hold created, Void with UAE selector rejected | TC-26 |

## EV-1 – Book with valid seats rejected: agency balance (EGY)
Cases: TC-01, 02, 03, 04, 05, 09, 10, 19, 28. No ticketed booking can be created, so every case that needs one cannot run.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Book",
    "body": {
      "fareConfirmResponseId": "1fa9af19-e343-4f3c-a700-9d5e4d7bfa35",
      "SelectedOfferId": "0-0?0-0-EF-0-0&yAH4Y9IAAAOK8AyYkZGSozAtMJGeqjAtMC1FRi0wLTDW/…<695 chars>",
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "selectedBundles": [],
      "PassengersSelectedAncillaries": {},
      "PassengersSelectedSeats": {
        "0": {
          "setSegmentsSeats": {
            "0-0-EF-0-0": {
              "cellCode": "4-C",
              "cellId": "0-0-EF-0-0|4|C|36|AED|"
            }
          }
        }
      }
    }
  },
  "status": 409,
  "correlationId": "f076266c-0a35-48d9-8adb-f9232416d4df",
  "responseTimeMs": 7805,
  "at": "2026-12-20T08:55:45.792Z",
  "response": {
    "Status": 409,
    "TransactionId": "f076266c-0a35-48d9-8adb-f9232416d4df",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "189",
        "Value": "Not Enough Account Balance | Agency account limit exceeded |…<92 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-2 – Book with valid seats rejected: agency balance (UAE)
Cases: TC-26 (and the same blocker as EV-1). Same failure on the second credentials selector.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Book",
    "body": {
      "fareConfirmResponseId": "3405f6cb-09fb-4c4f-ba0b-72a4278eae41",
      "SelectedOfferId": "0-0?0-0-EF-0-0&yAH4Y9IAAAOK8AyYkZGSozAtMJGeqjAtMC1FRi0wLTDW/…<695 chars>",
      "supplier": "AirBlue",
      "credentialsSelector": "UAE",
      "selectedBundles": [],
      "PassengersSelectedAncillaries": {},
      "PassengersSelectedSeats": {
        "0": {
          "setSegmentsSeats": {
            "0-0-EF-0-0": {
              "cellCode": "4-F",
              "cellId": "0-0-EF-0-0|4|F|36|AED|"
            }
          }
        }
      }
    }
  },
  "status": 409,
  "correlationId": "c82b159b-a224-435f-8338-26aaf4bb40ef",
  "responseTimeMs": 7096,
  "at": "2026-12-20T08:56:46.768Z",
  "response": {
    "Status": 409,
    "TransactionId": "c82b159b-a224-435f-8338-26aaf4bb40ef",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "189",
        "Value": "Not Enough Account Balance | Agency account limit exceeded |…<92 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-3 – Void of an unpaid hold is rejected
Cases: TC-02, 04, 06, 11, 29. Void cannot succeed on a hold, so Retrieve-after-void, double void and seat release cannot be observed.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Tester",
      "pnr": "MNAOJV",
      "bookingToken": "PA1118971872"
    }
  },
  "status": 409,
  "correlationId": "4fd223d4-1ea8-498a-bf37-d38f1de0aa83",
  "responseTimeMs": 1078,
  "at": "2026-12-20T08:57:59.495Z",
  "response": {
    "Status": 409,
    "TransactionId": "4fd223d4-1ea8-498a-bf37-d38f1de0aa83",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-4 – Retrieve after the rejected Void: booking still OnHold
Cases: TC-02, 29. The booking state did not change, so no 'voided' state exists to check.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Retrieve",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Tester",
      "pnr": "MNAOJV",
      "bookingToken": "PA1118971872"
    }
  },
  "status": 200,
  "correlationId": "9ae75e96-3594-481a-9e50-db9137b8974d",
  "responseTimeMs": 892,
  "at": "2026-12-20T08:58:00.387Z",
  "response": {
    "fareType": "Published",
    "bookedCredentialsSelector": "EGY",
    "holdExpirationDate": "2026-12-21T13:57:53+00:00",
    "bookingStatus": "OnHold",
    "pcc": "",
    "isSplitPnrSupported": false,
    "supplier": "AirBlue",
    "pnr": "MNAOJV",
    "bookingToken": "PA1118971872",
    "voidCapability": "FullVoidOnlyAllowed",
    "passengersSelectedAncillaries": {},
    "passengersSelectedSeats": {
      "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa": {
        "1": {
          "cellCode": "5-A",
          "price": {
            "amount": 36,
            "currency": "AED"
          }
        }
      }
    },
    "journeys": {
      "B1-1": {
        "origin": "KHI",
        "destination": "LHE",
        "numberOfStops": 0,
        "segmentRefIds": [
          "1"
        ]
      }
    },
    "flightSegments": {
      "1": {
        "origin": "KHI",
        "destination": "LHE",
        "departureDateTime": "2027-01-25T08:00:00",
        "arrivalDateTime": "2027-01-25T10:00:00",
        "departureTerminal": "",
        "arrivalTerminal": "",
        "flightTime": 120,
        "operatingCarrierCode": "PA",
        "operatingFlightNumber": "400",
        "marketingCarrierCode": "PA",
        "marketingFlightNumber": "400",
        "equipment": "A320"
      }
    },
    "priceClasses": {
      "ADT|1": {
        "priceClassName": "EFTAOWL",
        "fareDescription": "PublicFare",
        "rulesAndPenalties": [
          "CHANGE: : Hours before departure: <0 → 92 AED ",
          "CHANGE: : Hours before departure: <48 → 72 AED ",
          "CHANGE: : Hours before departure: >48 → 59 AED ",
          "REFUND: : Hours before departure: <0 → 145 AED ",
          "REFUND: : Hours before departure: <48 → 86 AED ",
          "REFUND: : Hours before departure: >48 → 72 AED "
        ]
      }
    },
    "baggageDetails": {
      "EmptyBaggageRef": {
        "carryOnBaggage": "",
        "checkInBaggage": ""
      },
      "ADT|1": {
        "carryOnBaggage": null,
        "checkInBaggage": "20 KGS "
      }
    },
    "passengersList": {
      "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa": {
        "title": "MR",
        "name": {
          "first": "ADAMA",
          "middle": null,
          "last": "TESTER"
        },
        "birthDate": "1990-01-28T00:00:00",
        "gender": "Male",
        "passengerTypeCode": "ADT",
        "contactRefId": "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa",
        "travelDocument": {
          "name": {
            "first": "ADAMA",
            "middle": null,
            "last": "TESTER"
          },
          "nationality": "EG",
          "expirationDate": "2030-03-01T00:00:00",
          "issuanceDate": "0001-01-01T00:00:00",
          "documentNumber": "A2052225",
          "documentType": "Passport",
          "gender": "Male",
          "birthCountry": null,
          "birthDate": "1990-01-28T00:00:00",
          "issuanceCountryCode": "EG"
        },
        "parentPaxRefId": null,
        "nationality": "EG",
        "residentCountry": null,
        "age": null
      }
    },
    "contacts": {
      "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa": {
        "email": "ahmed.ali@uaemail.com",
        "phone": {
          "type": "Mobile",
          "countryDialingCode": "+971",
          "phoneNumber": "0501234567"
        },
        "address": {
          "line1": null,
          "line2": null,
          "city": null,
          "countryCode": null
        }
      }
    },
    "selectedOffer": {
      "offerId": "be6b98ea-e8a8-4a21-a530-af196ee85eab",
      "offerJourneys": [
        "B1-1"
      ],
      "passengerFareBreakdown": [
        {
          "passengerRefId": "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa",
          "paxTotalAmount": {
            "amount": 421,
            "currency": "AED"
          },
          "paxTotalAncillaryAmount": {
            "amount": 0,
            "currency": "AED"
          },
          "passengerAncillaries": [],
          "paxTotalSeatAmount": {
            "amount": 36,
            "currency": "AED"
          },
          "passengerSeats": [
            {
              "cellCode": "5-A",
              "price": {
                "amount": 36,
                "currency": "AED"
              }
            }
          ],
          "passengerTypeCode": "ADT",
          "paxTotalTaxAmount": {
            "amount": 95,
            "currency": "AED"
          },
          "paxBaseAmount": {
            "amount": 290,
            "currency": "AED"
          },
          "taxesAndFees": [
            {
              "code": "AD",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "P2",
              "amount": {
                "amount": 20,
                "currency": "AED"
              }
            },
            {
              "code": "P3",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "PK",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "N9",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "SP",
              "amount": {
                "amount": 7,
                "currency": "AED"
              }
            },
            {
              "code": "XZ",
              "amount": {
                "amount": 1,
                "currency": "AED"
              }
            },
            {
              "code": "YI",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "Q1",
              "amount": {
                "amount": 67,
                "currency": "AED"
              }
            }
          ],
          "segmentDetails": [
            {
              "segmentRefId": "1",
              "priceClassRefId": "ADT|1",
              "baggageDetailsRefId": "ADT|1",
              "cabinCode": "Economy",
              "rbd": "L"
            }
          ],
          "discount": null
        }
      ],
      "priceDetails": {
        "totalAncillariesAmount": {
          "amount": 0,
          "currency": "AED"
        },
        "totalPassengersAncillaries": [],
        "totalSelectedSeatsAmount": {
          "amount": 36,
          "currency": "AED"
        },
        "totalSelectedSeats": [
          {
            "cellCode": "5-A",
            "price": {
              "amount": 36,
              "currency": "AED"
            }
          }
        ],
        "totalAmount": {
          "amount": 421,
          "currency": "AED"
        },
        "totalTaxAmount": {
          "amount": 95,
          "currency": "AED"
        },
        "totalBaseAmount": {
          "amount": 290,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "AD",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "P2",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "P3",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "PK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "N9",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "SP",
            "amount": {
              "amount": 7,
              "currency": "AED"
            }
          },
          {
            "code": "XZ",
            "amount": {
              "amount": 1,
              "currency": "AED"
            }
          },
          {
            "code": "YI",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "Q1",
            "amount": {
              "amount": 67,
              "currency": "AED"
            }
          }
        ],
        "discount": null
      },
      "refundability": "FullyRefundable",
      "isDealCodeApplied": false,
      "appliedDealCode": null,
      "isPromoted": false,
      "appliedPromotionCode": null
    },
    "emdTickets": {},
    "isBspCommissionApplied": false,
    "diRemarks": []
  }
}
```

Response clipped to the fields that matter.

## EV-5 – Retrieve of the hold shows voidCapability (Hold and Retrieve agree)
Cases: TC-03, 04. voidCapability could only be compared Hold vs Retrieve, not Book vs Retrieve.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Retrieve",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Tester",
      "pnr": "MNAOJV",
      "bookingToken": "PA1118971872"
    }
  },
  "status": 200,
  "correlationId": "0a9564b8-3791-4d71-80e5-07a8405091ff",
  "responseTimeMs": 851,
  "at": "2026-12-20T08:57:58.417Z",
  "response": {
    "fareType": "Published",
    "bookedCredentialsSelector": "EGY",
    "holdExpirationDate": "2026-12-21T13:57:53+00:00",
    "bookingStatus": "OnHold",
    "pcc": "",
    "isSplitPnrSupported": false,
    "supplier": "AirBlue",
    "pnr": "MNAOJV",
    "bookingToken": "PA1118971872",
    "voidCapability": "FullVoidOnlyAllowed",
    "passengersSelectedAncillaries": {},
    "passengersSelectedSeats": {
      "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa": {
        "1": {
          "cellCode": "5-A",
          "price": {
            "amount": 36,
            "currency": "AED"
          }
        }
      }
    },
    "journeys": {
      "B1-1": {
        "origin": "KHI",
        "destination": "LHE",
        "numberOfStops": 0,
        "segmentRefIds": [
          "1"
        ]
      }
    },
    "flightSegments": {
      "1": {
        "origin": "KHI",
        "destination": "LHE",
        "departureDateTime": "2027-01-25T08:00:00",
        "arrivalDateTime": "2027-01-25T10:00:00",
        "departureTerminal": "",
        "arrivalTerminal": "",
        "flightTime": 120,
        "operatingCarrierCode": "PA",
        "operatingFlightNumber": "400",
        "marketingCarrierCode": "PA",
        "marketingFlightNumber": "400",
        "equipment": "A320"
      }
    },
    "priceClasses": {
      "ADT|1": {
        "priceClassName": "EFTAOWL",
        "fareDescription": "PublicFare",
        "rulesAndPenalties": [
          "CHANGE: : Hours before departure: <0 → 92 AED ",
          "CHANGE: : Hours before departure: <48 → 72 AED ",
          "CHANGE: : Hours before departure: >48 → 59 AED ",
          "REFUND: : Hours before departure: <0 → 145 AED ",
          "REFUND: : Hours before departure: <48 → 86 AED ",
          "REFUND: : Hours before departure: >48 → 72 AED "
        ]
      }
    },
    "baggageDetails": {
      "EmptyBaggageRef": {
        "carryOnBaggage": "",
        "checkInBaggage": ""
      },
      "ADT|1": {
        "carryOnBaggage": null,
        "checkInBaggage": "20 KGS "
      }
    },
    "passengersList": {
      "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa": {
        "title": "MR",
        "name": {
          "first": "ADAMA",
          "middle": null,
          "last": "TESTER"
        },
        "birthDate": "1990-01-28T00:00:00",
        "gender": "Male",
        "passengerTypeCode": "ADT",
        "contactRefId": "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa",
        "travelDocument": {
          "name": {
            "first": "ADAMA",
            "middle": null,
            "last": "TESTER"
          },
          "nationality": "EG",
          "expirationDate": "2030-03-01T00:00:00",
          "issuanceDate": "0001-01-01T00:00:00",
          "documentNumber": "A2052225",
          "documentType": "Passport",
          "gender": "Male",
          "birthCountry": null,
          "birthDate": "1990-01-28T00:00:00",
          "issuanceCountryCode": "EG"
        },
        "parentPaxRefId": null,
        "nationality": "EG",
        "residentCountry": null,
        "age": null
      }
    },
    "contacts": {
      "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa": {
        "email": "ahmed.ali@uaemail.com",
        "phone": {
          "type": "Mobile",
          "countryDialingCode": "+971",
          "phoneNumber": "0501234567"
        },
        "address": {
          "line1": null,
          "line2": null,
          "city": null,
          "countryCode": null
        }
      }
    },
    "selectedOffer": {
      "offerId": "ed0b3ab2-fdab-45fb-97c9-1d4139a3a0c6",
      "offerJourneys": [
        "B1-1"
      ],
      "passengerFareBreakdown": [
        {
          "passengerRefId": "bl7L6QEWbo+Iw6sTad+dO7rKEn2tVKaa",
          "paxTotalAmount": {
            "amount": 421,
            "currency": "AED"
          },
          "paxTotalAncillaryAmount": {
            "amount": 0,
            "currency": "AED"
          },
          "passengerAncillaries": [],
          "paxTotalSeatAmount": {
            "amount": 36,
            "currency": "AED"
          },
          "passengerSeats": [
            {
              "cellCode": "5-A",
              "price": {
                "amount": 36,
                "currency": "AED"
              }
            }
          ],
          "passengerTypeCode": "ADT",
          "paxTotalTaxAmount": {
            "amount": 95,
            "currency": "AED"
          },
          "paxBaseAmount": {
            "amount": 290,
            "currency": "AED"
          },
          "taxesAndFees": [
            {
              "code": "AD",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "P2",
              "amount": {
                "amount": 20,
                "currency": "AED"
              }
            },
            {
              "code": "P3",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "PK",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "N9",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "SP",
              "amount": {
                "amount": 7,
                "currency": "AED"
              }
            },
            {
              "code": "XZ",
              "amount": {
                "amount": 1,
                "currency": "AED"
              }
            },
            {
              "code": "YI",
              "amount": {
                "amount": 0,
                "currency": "AED"
              }
            },
            {
              "code": "Q1",
              "amount": {
                "amount": 67,
                "currency": "AED"
              }
            }
          ],
          "segmentDetails": [
            {
              "segmentRefId": "1",
              "priceClassRefId": "ADT|1",
              "baggageDetailsRefId": "ADT|1",
              "cabinCode": "Economy",
              "rbd": "L"
            }
          ],
          "discount": null
        }
      ],
      "priceDetails": {
        "totalAncillariesAmount": {
          "amount": 0,
          "currency": "AED"
        },
        "totalPassengersAncillaries": [],
        "totalSelectedSeatsAmount": {
          "amount": 36,
          "currency": "AED"
        },
        "totalSelectedSeats": [
          {
            "cellCode": "5-A",
            "price": {
              "amount": 36,
              "currency": "AED"
            }
          }
        ],
        "totalAmount": {
          "amount": 421,
          "currency": "AED"
        },
        "totalTaxAmount": {
          "amount": 95,
          "currency": "AED"
        },
        "totalBaseAmount": {
          "amount": 290,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "AD",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "P2",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "P3",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "PK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "N9",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "SP",
            "amount": {
              "amount": 7,
              "currency": "AED"
            }
          },
          {
            "code": "XZ",
            "amount": {
              "amount": 1,
              "currency": "AED"
            }
          },
          {
            "code": "YI",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "code": "Q1",
            "amount": {
              "amount": 67,
              "currency": "AED"
            }
          }
        ],
        "discount": null
      },
      "refundability": "FullyRefundable",
      "isDealCodeApplied": false,
      "appliedDealCode": null,
      "isPromoted": false,
      "appliedPromotionCode": null
    },
    "emdTickets": {},
    "isBspCommissionApplied": false,
    "diRemarks": []
  }
}
```

## EV-6 – Same Void request twice: identical rejection
Cases: TC-11. Double void cannot be told apart from a first void.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Tester",
      "pnr": "MNAOJV",
      "bookingToken": "PA1118971872"
    }
  },
  "status": 409,
  "correlationId": "25d713a2-bba7-4577-a7bc-e71b9bdd2f19",
  "responseTimeMs": 1167,
  "at": "2026-12-20T08:58:01.554Z",
  "response": {
    "Status": 409,
    "TransactionId": "25d713a2-bba7-4577-a7bc-e71b9bdd2f19",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-7 – Wrong surname returns the same error as a correct surname
Cases: TC-13, 22. Surname handling is hidden behind the state error.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Wrongname",
      "pnr": "JNBVXS",
      "bookingToken": "PA0582100960"
    }
  },
  "status": 409,
  "correlationId": "d8cc1e90-a632-44ae-bbb7-d31e9f162e18",
  "responseTimeMs": 1209,
  "at": "2026-12-20T08:58:17.657Z",
  "response": {
    "Status": 409,
    "TransactionId": "d8cc1e90-a632-44ae-bbb7-d31e9f162e18",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-8 – Lower-case surname returns the same error
Cases: TC-22. Case handling cannot be judged.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "tester",
      "pnr": "JNBVXS",
      "bookingToken": "PA0582100960"
    }
  },
  "status": 409,
  "correlationId": "1e37527c-72da-4545-83a2-e88eff245710",
  "responseTimeMs": 1093,
  "at": "2026-12-20T08:58:22.625Z",
  "response": {
    "Status": 409,
    "TransactionId": "1e37527c-72da-4545-83a2-e88eff245710",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-9 – Wrong bookingToken returns the same error
Cases: TC-18. Token validation is not reached.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Tester",
      "pnr": "JNBVXS",
      "bookingToken": "PA0000000000"
    }
  },
  "status": 409,
  "correlationId": "848c8b15-bdc5-4018-9a2a-17f29c77512f",
  "responseTimeMs": 1102,
  "at": "2026-12-20T08:58:20.261Z",
  "response": {
    "Status": 409,
    "TransactionId": "848c8b15-bdc5-4018-9a2a-17f29c77512f",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-10 – Parallel Voids: both rejected
Cases: TC-24. Concurrency cannot be observed (this is the first of the two parallel calls; the second returned the same 409).

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Tester",
      "pnr": "NVAVOX",
      "bookingToken": "PA1655842784"
    }
  },
  "status": 409,
  "correlationId": "813a7c0c-3389-4181-8911-eeffaa3da8db",
  "responseTimeMs": 1117,
  "at": "2026-12-20T08:58:34.697Z",
  "response": {
    "Status": 409,
    "TransactionId": "813a7c0c-3389-4181-8911-eeffaa3da8db",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-11 – Multi-passenger hold created, Void rejected
Cases: TC-07. Hold ADT+CHD+INF works; ticketed void blocked.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Tester",
      "pnr": "FOMRCX",
      "bookingToken": "PA1387407328"
    }
  },
  "status": 409,
  "correlationId": "e08911c1-08b1-4525-9653-a9a7789a6f04",
  "responseTimeMs": 1310,
  "at": "2026-12-20T08:58:59.625Z",
  "response": {
    "Status": 409,
    "TransactionId": "e08911c1-08b1-4525-9653-a9a7789a6f04",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-12 – Round-trip hold created, Void rejected
Cases: TC-08. Round-trip hold with seats works; ticketed void blocked.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "EGY",
      "surname": "Tester",
      "pnr": "GMXYGD",
      "bookingToken": "PA0850536416"
    }
  },
  "status": 409,
  "correlationId": "1de91f83-020a-4190-8a07-b6383e0f3205",
  "responseTimeMs": 1084,
  "at": "2026-12-20T08:59:14.671Z",
  "response": {
    "Status": 409,
    "TransactionId": "1de91f83-020a-4190-8a07-b6383e0f3205",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```

## EV-13 – UAE hold created, Void with UAE selector rejected
Cases: TC-26. Selector handling cannot be judged.

```json
{
  "request": {
    "method": "POST",
    "url": "https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/api/V2/FlightBooking/Void",
    "body": {
      "supplier": "AirBlue",
      "credentialsSelector": "UAE",
      "surname": "Tester",
      "pnr": "CDTBNU",
      "bookingToken": "PA1924278240"
    }
  },
  "status": 409,
  "correlationId": "055377ae-63b0-4a04-91e6-43dfb36a46b2",
  "responseTimeMs": 916,
  "at": "2026-12-20T08:59:27.002Z",
  "response": {
    "Status": 409,
    "TransactionId": "055377ae-63b0-4a04-91e6-43dfb36a46b2",
    "ErrorCode": "NDC-INT-UNC-Z9999",
    "ErrorMessage": "NDC-INT-UNC-Z9999",
    "Context": [
      {
        "Name": "111",
        "Value": "PNR not Refunded | Failed to refund. The requested coupons a…<132 chars>"
      }
    ],
    "OriginalSupplierRequest": "<omitted>",
    "OriginalSupplierResponse": "<omitted>"
  }
}
```
