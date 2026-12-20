# voidCapability Check – Work Item 64080 (AirIndia, STG 1)

| | |
|---|---|
| Supplier / selector | AirIndia / EGY (as given) |
| Environment | STG 1 https://ndc-integration-stg-ne.azurewebsites.net/ |
| Route / date | BOM-DEL (route taken from the collection), 2027-01-15, 1 ADT |
| Executed | 2026-12-03T11:57:32.331Z (direct HTTP calls from Node; API key not written here) |
| Booking created | PNR W7ICVA (gdsPNR empty); tickets: {} (not voided or cancelled) |

## Summary Table
| Endpoint | HTTP Status | voidCapability Present | Value |
|---|---|---|---|
| Book | 200 | Yes (top-level) | "None" |
| Retrieve Book | 200 | Yes (top-level) | "None" |

Consistent. Note: earlier "None" readings on aged EgyptAir and AirCairo bookings later became VoidNotAllowed, so "None" on a just-issued booking is not necessarily final; this booking could be re-read later to check (not done).

**Ticket status caveat:** both responses have an empty `tickets` object and Retrieve shows `bookingStatus: "UnKnown"` with no hold expiry. The booking was created (PNR W7ICVA) but I cannot tell from the responses whether it is ticketed or only held. A "None" here may simply reflect that no ticket exists to void.

## User Story Alignment
Book and Retrieve agree (AC 4 holds for this booking). Whether "None" is correct for AirIndia is unconfirmed (Void not called).

## Full Book Response (JSON)
```json
{
  "supplier": "AirIndia",
  "pnr": "W7ICVA",
  "gdsPNR": "",
  "bookingToken": "NTExNzQ4MDgyIVc3SUNWQSFmYWxzZQ--&lICAgahNQ0ZCUkZRLZoBk6VBbHBoYahNb2hhbW1lZKZUZXN0ZXLW/yZIrwABAaFQmpOlQUxQSEGoTU9IQU1NRUSmVEVTVEVSokVH1v9xKaEA1v9eDTKAqFA5MTYxMDI1AQGiRUfW/yZIrwCiRUegokVHokVHgaFQk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22Toys5MKo1MzI0ODE3MzA2oTGUsUFsIE1hamF6LCBTaGFyamFoskJ1aWxkaW5nIDMsIEFwdCAxNadTaGFyamFowA==",
  "voidCapability": "None",
  "tickets": {},
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "SVh_NzAzOX4gfn5CT01_MDEvMTUvMjAyNyAxNDo0NX5ERUx_MDEvMTUvMjAyNyAxNzowMH5_": {
      "origin": "BOM",
      "destination": "DEL",
      "numberOfStops": 0,
      "segmentRefIds": [
        "NjM5MzU2MjExMDAwMDAwMDAwIUlYITcwMzkhICFCT00hREVMITkxODI5NDU-"
      ]
    }
  },
  "flightSegments": {
    "NjM5MzU2MjExMDAwMDAwMDAwIUlYITcwMzkhICFCT00hREVMITkxODI5NDU-": {
      "origin": "BOM",
      "destination": "DEL",
      "departureDateTime": "2027-01-15T14:45:00",
      "arrivalDateTime": "2027-01-15T17:00:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "IX",
      "operatingFlightNumber": "7039",
      "marketingCarrierCode": "IX",
      "marketingFlightNumber": "7039",
      "equipment": "7M8F"
    }
  },
  "priceClasses": {
    "MH5Yfn5JNX5YTlJBMDE1fk5SMDB_fjB_MH5_WA--": {
      "priceClassName": "EC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "______________________________________________________________________ International Flights ______________________________________________________________________ Xpress Lite (Product Class - LT) ______________________________________________________________________ Hand Baggage: 7 Kg Infant Check-In Baggage: Nil Check-In Baggage: Nil Reschedule: INR 4000\n/- Cancellation Fees: India Qatar INR 5500 India UAE INR 6000 India Bahrain INR 6500 India KSA INR 6500 India Oman INR 6500 India Singapore INR 6500 India Kuwait INR 7500 India Bangladesh INR 4000 India Nepal INR 4000 India Thailand INR 6500 Seat : Chargeable Meals : Chargeable Xpress Value (Product Class - EC) Friends and Family (Product Class - FM) Return Fare (Product Class - NT) ______________________________________________________________________ Hand Baggage: 7 Kg Infant Check-In Baggage: 10 Kg Check-In Baggage (India to Other Countries): India --> Singapore 20 Kg India --> UAE 20 Kg India --> KSA 20 Kg India --> Oman 20 Kg India --> Kuwait 20 Kg India --> Bahrain 20 Kg India --> Qatar 20 Kg India --> Bangladesh 30 Kg India --> Nepal 20 Kg India --> Thailand 20 Kg Check-In Baggage (Other Countries to India): Singapore --> India 20 Kg UAE --> India 20 Kg Bahrain --> India 20 Kg Kuwait --> India 30 Kg Oman --> India 30 Kg Qatar --> India 30 Kg KSA --> India 30 Kg Bangladesh --> India 30 Kg Nepal --> India 30 Kg Thailand --> India 20 Kg Cancellation Fees: India Qatar INR 5500 India UAE INR 6000 India Bahrain INR 6500 India KSA INR 6500 India Oman INR 6500 India Singapore INR 6500 India Kuwait INR 7500 India Bangladesh INR 4000 India Nepal INR 4000 India Thailand INR 6500 Reschedule: INR 4000\n/- Seat : Chargeable Meals : Chargeable Xpress Flex (Product Class - OF) ______________________________________________________________________ Hand Baggage: 7 Kg Infant Check-In Baggage: 10 Kg Check-In Baggage (India to Other Countries): India --> Singapore 20 Kg India --> UAE 20 Kg India --> KSA 20 Kg India --> Oman 20 Kg India --> Kuwait 20 Kg India --> Bahrain 20 Kg India --> Qatar 20 Kg India --> Bangladesh 30 Kg India --> Nepal 20 Kg India --> Thailand 20 Kg Check-In Baggage (Other Countries to India): Singapore --> India 20 Kg UAE --> India 20 Kg Bahrain --> India 20 Kg Kuwait --> India 30 Kg Oman --> India 30 Kg Qatar --> India 30 Kg KSA --> India 30 Kg Bangladesh --> India 30 Kg Nepal --> India 30 Kg Thailand --> India 20 Kg Cancellation Fees: India Qatar INR 5500 India UAE INR 6000 India Bahrain INR 6500 India KSA INR 6500 India Oman INR 6500 India Singapore INR 6500 India Kuwait INR 7500 India Bangladesh INR 4000 India Nepal INR 4000 India Thailand INR 6500 Reschedule: NIL Seat : Chargeable Meals : Chargeable Xpress Biz (Product Class - VV) ______________________________________________________________________ Hand Baggage: 7 Kg Infant Check-In Baggage: 10 Kg Check-In Baggage (India to Other Countries): India --> Singapore 40 Kg India --> UAE 40 Kg India --> KSA 40 Kg India --> Oman 40 Kg India --> Kuwait 40 Kg India --> Bahrain 40 Kg India --> Qatar 40 Kg India --> Bangladesh 40 Kg India --> Nepal 40 Kg India --> Thailand 40 Kg Check-In Baggage (Other Countries to India): Singapore --> India 40 Kg UAE --> India 40 Kg Bahrain --> India 40 Kg Kuwait --> India 40 Kg Oman --> India 40 Kg Qatar --> India 40 Kg KSA --> India 40 Kg Bangladesh --> India 40 Kg Nepal --> India 40 Kg Thailand --> India 40 Kg Cancellation Fees: India Qatar INR 5500 India UAE INR 6000 India Bahrain INR 6500 India KSA INR 6500 India Oman INR 6500 India Singapore INR 6500 India Kuwait INR 7500 India Bangladesh INR 4000 India Nepal INR 4000 India Thailand INR 6500 Reschedule: INR 4000\n/- Seat : Free Meals : Free Corporate Flex (Product Class - FS) ______________________________________________________________________ Hand Baggage: 7 Kg Infant Check-In Baggage: 10 Kg Check-In Baggage (India to Other Countries): India --> Singapore 30 Kg India --> UAE 30 Kg India --> KSA 30 Kg India --> Oman 30 Kg India --> Kuwait 30 Kg India --> Bahrain 30 Kg India --> Qatar 30 Kg India --> Bangladesh 30 Kg India --> Nepal 30 Kg Check-In Baggage (Other Countries to India): Singapore --> India 30 Kg UAE --> India 30 Kg Bahrain --> India 30 Kg Kuwait --> India 30 Kg Oman --> India 30 Kg Qatar --> India 30 Kg KSA --> India 30 Kg Bangladesh --> India 30 Kg Nepal --> India 30 Kg Thailand --> India 30 Kg Cancellation Fees: India Qatar INR 800 India UAE INR 800 India Bahrain INR 800 India KSA INR 800 India Oman INR 800 India Singapore INR 800 India Kuwait INR 800 India Bangladesh INR 800 India Nepal INR 800 India Thailand INR 800 Reschedule: NIL Seat : 50\n% off on Xpress Prime & Free for standard seats Meals : Free Corporate Value (Product Class - SM) ______________________________________________________________________ Hand Baggage: 7 Kg Infant Check-In Baggage: 10 Kg Check-In Baggage (India to Other Countries): India --> Singapore 30 Kg India --> UAE 30 Kg India --> KSA 30 Kg India --> Oman 30 Kg India --> Kuwait 30 Kg India --> Bahrain 30 Kg India --> Qatar 30 Kg India --> Bangladesh 30 Kg India --> Nepal 30 Kg India --> Thailand 30 Kg Check-In Baggage (Other Countries to India): Singapore --> India 30 Kg UAE --> India 30 Kg Bahrain --> India 30 Kg Kuwait --> India 30 Kg Oman --> India 30 Kg Qatar --> India 30 Kg KSA --> India 30 Kg Bangladesh --> India 30 Kg Nepal --> India 30 Kg Thailand --> India 30 Kg Cancellation Fees: India Qatar INR 2500 India UAE INR 2500 India Bahrain INR 2500 India KSA INR 2500 India Oman INR 2500 India Singapore INR 2500 India Kuwait INR 2500 India Bangladesh INR 2500 India Nepal INR 2500 India Thailand INR 2500 Reschedule: 1500 Seat : Chargeable & Free for standard seats Meals : Chargeable ______________________________________________________________________ Domestic Flights ______________________________________________________________________ Xpress Lite (Product Class - LT) ______________________________________________________________________ Hand Baggage: 7 Kg Check-In Baggage: Nil Infant Check-In Baggage: Nil Cancellation Fees: INR 4000\n/- Reschedule: INR 3000\n/- Seat : Chargeable Meals : Chargeable Xpress Value (Product Class - EC) Sales Fare (Product Class - EP) Promo Fare (Product Class - BT) Defence Fare (Product Class - DF) Friends and Family (Product Class - FM) Return Fare (Product Class - NT) ______________________________________________________________________ Hand Baggage: 7 Kg Check-In Baggage: 15 Kg Infant Check-In Baggage: Nil Cancellation Fees: INR 4000\n/- Reschedule: INR 3000\n/- Seat : Chargeable Meals : Chargeable Xpress Flex (Product Class - OF) ______________________________________________________________________ Hand Baggage: 7 Kg Check-In Baggage: 15 Kg Infant Check-In Baggage: Nil Cancellation Fees: INR 3500\n/- Reschedule: NIL Seat : Chargeable Meals : Chargeable Xpress Biz (Product Class - VV) ______________________________________________________________________ Hand Baggage: 7 Kg Check-In Baggage: 25 Kg Infant Check-In Baggage: Nil Cancellation Fees: INR 4000\n/- Reschedule: INR 3000\n/- Seat : Free Meals : Free Corporate Flex (Product Class - FS) ______________________________________________________________________ Hand Baggage: 7 Kg Check-In Baggage: 15 Kg Infant Check-In Baggage: Nil Cancellation Fees: INR 500\n/- Reschedule: NIL/- Seat : 50\n% off on Xpress Prime seats & Free for standard seats Meals : Free Corporate Value (Product Class - SM) ______________________________________________________________________ Hand Baggage: 7 Kg Check-In Baggage: 15 Kg Infant Check-In Baggage: Nil Cancellation Fees: INR 1500\n/- (Up to 1 day prior to departure) Reschedule: INR 500\n/- (Up to 2 hours of departure) Seat : Chargeable Meals : Chargeable"
      ]
    }
  },
  "baggageDetails": {
    "MCFBRFQ-": {
      "carryOnBaggage": "7 Kilograms",
      "checkInBaggage": "15 Kilograms"
    }
  },
  "passengersList": {
    "MCFBRFQ-": {
      "title": "MR",
      "name": {
        "first": "Alpha",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "P",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "MOHAMMED",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00Z",
        "issuanceDate": "2020-01-02T00:00:00Z",
        "documentNumber": "P9161025",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "",
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 36
    }
  },
  "contacts": {
    "P": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "1",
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
    "offerId": "723ca59e-a85a-40bd-b509-a0b8fbaaf9a6",
    "offerJourneys": [
      "SVh_NzAzOX4gfn5CT01_MDEvMTUvMjAyNyAxNDo0NX5ERUx_MDEvMTUvMjAyNyAxNzowMH5_"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "MCFBRFQ-",
        "paxTotalAmount": {
          "amount": 2637,
          "currency": "INR"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "INR"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 1636,
          "currency": "INR"
        },
        "paxBaseAmount": {
          "amount": 1001,
          "currency": "INR"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 850,
              "currency": "INR"
            }
          },
          {
            "code": "CUTE",
            "amount": {
              "amount": 75,
              "currency": "INR"
            }
          },
          {
            "code": "RCS",
            "amount": {
              "amount": 100,
              "currency": "INR"
            }
          },
          {
            "code": "IN",
            "amount": {
              "amount": 207,
              "currency": "INR"
            }
          },
          {
            "code": "P2",
            "amount": {
              "amount": 236,
              "currency": "INR"
            }
          },
          {
            "code": "PN",
            "amount": {
              "amount": 66,
              "currency": "INR"
            }
          },
          {
            "code": "CGST",
            "amount": {
              "amount": 51,
              "currency": "INR"
            }
          },
          {
            "code": "SGST",
            "amount": {
              "amount": 51,
              "currency": "INR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "NjM5MzU2MjExMDAwMDAwMDAwIUlYITcwMzkhICFCT00hREVMITkxODI5NDU-",
            "priceClassRefId": "MH5Yfn5JNX5YTlJBMDE1fk5SMDB_fjB_MH5_WA--",
            "baggageDetailsRefId": "MCFBRFQ-",
            "cabinCode": "ECONOMY",
            "rbd": "X"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 2637,
        "currency": "INR"
      },
      "totalTaxAmount": {
        "amount": 1636,
        "currency": "INR"
      },
      "totalBaseAmount": {
        "amount": 1001,
        "currency": "INR"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 850,
            "currency": "INR"
          }
        },
        {
          "code": "CUTE",
          "amount": {
            "amount": 75,
            "currency": "INR"
          }
        },
        {
          "code": "RCS",
          "amount": {
            "amount": 100,
            "currency": "INR"
          }
        },
        {
          "code": "IN",
          "amount": {
            "amount": 207,
            "currency": "INR"
          }
        },
        {
          "code": "P2",
          "amount": {
            "amount": 236,
            "currency": "INR"
          }
        },
        {
          "code": "PN",
          "amount": {
            "amount": 66,
            "currency": "INR"
          }
        },
        {
          "code": "CGST",
          "amount": {
            "amount": 51,
            "currency": "INR"
          }
        },
        {
          "code": "SGST",
          "amount": {
            "amount": 51,
            "currency": "INR"
          }
        }
      ],
      "discount": []
    },
    "refundability": "UnKnown",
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
  "bookingStatus": "UnKnown",
  "pcc": "",
  "supplier": "AirIndia",
  "pnr": "W7ICVA",
  "gdsPNR": "",
  "bookingToken": "NTExNzQ4MDgyIVc3SUNWQSFmYWxzZQ--&lICAgahNQ0ZCUkZRLZoBk6VBbHBoYahNb2hhbW1lZKZUZXN0ZXLW/yZIrwABAaFQmpOlQUxQSEGoTU9IQU1NRUSmVEVTVEVSokVH1v9xKaEA1v9eDTKAqFA5MTYxMDI1AQGiRUfW/yZIrwCiRUegokVHokVHgaFQk7VhaG1lZC5hbGlAdWFlbWFpbC5jb22Toys5MKo1MzI0ODE3MzA2oTGUsUFsIE1hamF6LCBTaGFyamFoskJ1aWxkaW5nIDMsIEFwdCAxNadTaGFyamFowA==",
  "voidCapability": "None",
  "tickets": {},
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "SVh_NzAzOX4gfn5CT01_MDEvMTUvMjAyNyAxNDo0NX5ERUx_MDEvMTUvMjAyNyAxNzowMH5_": {
      "origin": "BOM",
      "destination": "DEL",
      "numberOfStops": 0,
      "segmentRefIds": [
        "NjM5MzU2MjExMDAwMDAwMDAwIUlYITcwMzkhICFCT00hREVMITkxODI5NDU-"
      ]
    }
  },
  "flightSegments": {
    "NjM5MzU2MjExMDAwMDAwMDAwIUlYITcwMzkhICFCT00hREVMITkxODI5NDU-": {
      "origin": "BOM",
      "destination": "DEL",
      "departureDateTime": "2027-01-15T14:45:00",
      "arrivalDateTime": "2027-01-15T17:00:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "IX",
      "operatingFlightNumber": "7039",
      "marketingCarrierCode": "IX",
      "marketingFlightNumber": "7039",
      "equipment": "7M8F"
    }
  },
  "priceClasses": {
    "MH5Yfn5JNX5YTlJBMDE1fk5SMDB_fjB_MH5_WA--": {
      "priceClassName": "EC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Hand Baggage: 7kg",
        "Check-In Baggage: 20kg (15kg Domestic Flights)",
        "Infant Check-In Baggage: 10kg",
        "Reschedule Fee: INR 4000",
        "Cancellation Fees: INR 4000-7500 (route-dependent)",
        "Seat: Chargeable",
        "Meals: Chargeable"
      ]
    }
  },
  "baggageDetails": {
    "MCFBRFQ-": {
      "carryOnBaggage": "7 Kilograms",
      "checkInBaggage": "15 Kilograms"
    }
  },
  "passengersList": {
    "MCFBRFQ-": {
      "title": "MR",
      "name": {
        "first": "Alpha",
        "middle": "Mohammed",
        "last": "Tester"
      },
      "birthDate": "1990-05-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "P",
      "travelDocument": {
        "name": {
          "first": "ALPHA",
          "middle": "MOHAMMED",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00Z",
        "issuanceDate": "2020-01-02T00:00:00Z",
        "documentNumber": "P9161025",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1990-05-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "",
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 36
    }
  },
  "contacts": {
    "P": {
      "email": "ahmed.ali@uaemail.com",
      "phone": {
        "type": "1",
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
    "offerId": "d41f011c-271b-4141-a642-ea7218881959",
    "offerJourneys": [
      "SVh_NzAzOX4gfn5CT01_MDEvMTUvMjAyNyAxNDo0NX5ERUx_MDEvMTUvMjAyNyAxNzowMH5_"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "MCFBRFQ-",
        "paxTotalAmount": {
          "amount": 2637,
          "currency": "INR"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "INR"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 1636,
          "currency": "INR"
        },
        "paxBaseAmount": {
          "amount": 1001,
          "currency": "INR"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 850,
              "currency": "INR"
            }
          },
          {
            "code": "CUTE",
            "amount": {
              "amount": 75,
              "currency": "INR"
            }
          },
          {
            "code": "RCS",
            "amount": {
              "amount": 100,
              "currency": "INR"
            }
          },
          {
            "code": "IN",
            "amount": {
              "amount": 207,
              "currency": "INR"
            }
          },
          {
            "code": "P2",
            "amount": {
              "amount": 236,
              "currency": "INR"
            }
          },
          {
            "code": "PN",
            "amount": {
              "amount": 66,
              "currency": "INR"
            }
          },
          {
            "code": "CGST",
            "amount": {
              "amount": 51,
              "currency": "INR"
            }
          },
          {
            "code": "SGST",
            "amount": {
              "amount": 51,
              "currency": "INR"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "NjM5MzU2MjExMDAwMDAwMDAwIUlYITcwMzkhICFCT00hREVMITkxODI5NDU-",
            "priceClassRefId": "MH5Yfn5JNX5YTlJBMDE1fk5SMDB_fjB_MH5_WA--",
            "baggageDetailsRefId": "MCFBRFQ-",
            "cabinCode": "ECONOMY",
            "rbd": "X"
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
      "totalSelectedSeatsAmount": null,
      "totalAmount": {
        "amount": 2637,
        "currency": "INR"
      },
      "totalTaxAmount": {
        "amount": 1636,
        "currency": "INR"
      },
      "totalBaseAmount": {
        "amount": 1001,
        "currency": "INR"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 850,
            "currency": "INR"
          }
        },
        {
          "code": "CUTE",
          "amount": {
            "amount": 75,
            "currency": "INR"
          }
        },
        {
          "code": "RCS",
          "amount": {
            "amount": 100,
            "currency": "INR"
          }
        },
        {
          "code": "IN",
          "amount": {
            "amount": 207,
            "currency": "INR"
          }
        },
        {
          "code": "P2",
          "amount": {
            "amount": 236,
            "currency": "INR"
          }
        },
        {
          "code": "PN",
          "amount": {
            "amount": 66,
            "currency": "INR"
          }
        },
        {
          "code": "CGST",
          "amount": {
            "amount": 51,
            "currency": "INR"
          }
        },
        {
          "code": "SGST",
          "amount": {
            "amount": 51,
            "currency": "INR"
          }
        }
      ],
      "discount": []
    },
    "refundability": "UnKnown",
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
