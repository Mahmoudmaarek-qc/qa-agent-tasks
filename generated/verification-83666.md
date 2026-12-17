# Verification Report – Bug 83666

## Verification Verdict: PASSED (Bug Resolved)

On NWSTG3 with AegeanV21 (credentials UAE), the reported booking was recreated: round trip CAI→ATH 2026-12-28 and ATH→CAI 2027-01-04, 2 ADT / 2 CHD / 2 INF, paid seats on both segments, and a BULK ancillary on each journey. After Hold:
- **Retrieve returns every seat on the passenger who booked it**, on both segments (4 of 4 passengers match).
- **Retrieve returns the BULK ancillary on both journeys** for every adult and child.
- **FareConfirmAfterHold (`PnrReprice`) returns 200.** The bug reported a 409.
- Regression cases (one-way with seats, round trip without seats or ancillaries) pass.

**Caveats**
1. **No "before" run on a pre-fix build.** The "Before" column comes from the work item text only. There is no fix description or build number (the Azure DevOps MCP server did not connect, and comments are not fetched).
2. **I booked BULK for each of the 4 non-infant passengers on each journey.** The item says "a BULK ancillary per journey" and does not say per passenger. If the original booking had BULK on a single passenger, that exact shape was not run.
3. **Each scenario ran once.** The first search call for the main scenario returned a 502 and succeeded on retry. The same intermittent 502 on the first NWSTG3 call also happened during the 83722 verification. This is likely environment flakiness, but it is a pattern.
4. **Observations (not part of this bug):**
   - Retrieve on the held booking shows `bookingStatus: "UnKnown"`.
   - In `passengersList`, each adult's `parentPaxRefId` holds the infant's id (for example PAXEE031 → `PAXEE031.1`), and the infant's own `parentPaxRefId` is null. This is the reverse of the name suggests. Check it against the contract.
   - Every BULK shows a price of 0 AED in Retrieve.
5. **The Hold and Retrieve payloads use synthetic test passengers.** I did not take over the passengers from the original booking.

## Target Environment Metadata
| Field | Value |
|---|---|
| Bug ID | 83666 (title references 83664): [AegeanV21][STG] Retrieve returns seats on the wrong passengers (causes a 409 mismatch) |
| App Service | NWSTG3 |
| Base URL | https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/ |
| Supplier / credentials | AegeanV21 / UAE |
| Run date | 2026-12-17 |
| Method | Node harness (`generated/verify-83666/run.js`), same style as the 83722 verification. See Method. |

## Comparison Summary (Before vs After)
| | Before (from work item) | After (NWSTG3, this run) |
|---|---|---|
| Retrieve seats | Seats returned on the wrong passengers | Each seat on the passenger who booked it (4/4) |
| Retrieve BULK ancillaries | BULK not returned | BULK returned on both journeys for each adult and child |
| FareConfirmAfterHold (`PnrReprice`) | 409 mismatch | **200** |

## Results – main scenario (2 ADT / 2 CHD / 2 INF, round trip)
Hold: **200**, PNR `9RBTIZ`, correlation id `2f8bd1d9-3ef8-44f1-a10d-db9f6a68f6ea`. Retrieve: **200**, correlation id `04c6ad55-87fb-4848-b99a-31c0ec7c303f`. PnrReprice: **200**, correlation id `aac5cac1-846d-485c-bd91-1c5a3da0ad49`. CancelAfterHold: **200**.

Seats are sent as the same cell on both segments, with one distinct seat per passenger, so a swapped or shifted passenger mapping would show as a mismatch.

| Pax | Type | Retrieve pax id | Seats sent (outbound / return) | Seats in Retrieve | Result | BULK in Retrieve (outbound / return) |
|---|---|---|---|---|---|---|
| T1 | ADT (ADAMA) | PAXEE031 | 5B / 5B | 5B / 5B | match | BULK / BULK |
| T2 | ADT (ADAMB) | PAXEE032 | 6B / 6B | 6B / 6B | match | BULK / BULK |
| T3 | CHD (CHRISA) | PAXEE033 | 7B / 7B | 7B / 7B | match | BULK / BULK |
| T4 | CHD (CHRISB) | PAXEE034 | 8B / 8B | 8B / 8B | match | BULK / BULK |

The two infants (PAXEE031.1 and PAXEE032.1) have no seats and no ancillaries, as expected.

## Regression
| Scenario | Hold | PNR | Retrieve | PnrReprice | Cancel | Hold correlation id |
|---|---|---|---|---|---|---|
| 1 ADT, one-way CAI-ATH, seat only | 200 | 9RC34J | 200 | 200 | 200 | `9c012805-ea2a-4a67-a436-c5ccd9a66f86` |
| 1 ADT, round trip, no seats or ancillaries | 200 | 9RCEL4 | 200 | 200 | 200 | `06d01c4d-d361-45ca-8118-15f45a8b2192` |

One-way seat in Retrieve: {"PAX68ED1":{"DMS68ED1":{"cellCode":"5B","price":{"amount":40,"currency":"AED"}}}}. Round trip without extras: seats {}, ancillaries {}.

## Proof of Resolution
Hold response (status 200):
```json
{
  "supplier": "AegeanV21",
  "pnr": "9RBTIZ",
  "gdsPNR": "OFF5T1",
  "bookingToken": "A3390PFF5T1A3",
  "voidCapability": "FullVoidOnlyAllowed",
  "holdExpirationDate": null,
  "passengersSelectedAncillaries": {
    "PAXEE031": {
      "segmentsSelectedAncillaries": {},
      "journyesSelectedAncillaries": {
        "FLT-EE031": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "AED"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ],
        "FLT-EE032": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "AED"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    },
    "PAXEE032": {
      "segmentsSelectedAncillaries": {},
      "journyesSelectedAncillaries": {
        "FLT-EE031": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "AED"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ],
        "FLT-EE032": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "AED"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    },
    "PAXEE033": {
      "segmentsSelectedAncillaries": {},
      "journyesSelectedAncillaries": {
        "FLT-EE031": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "AED"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ],
        "FLT-EE032": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "AED"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    },
    "PAXEE034": {
      "segmentsSelectedAncillaries": {},
      "journyesSelectedAncillaries": {
        "FLT-EE031": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "AED"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ],
        "FLT-EE032": [
          {
            "serviceCode": "BULK",
            "price": {
              "amount": 0,
              "currency": "AED"
            },
            "description": "BULKY BAGGAGE, SPECIFY NUMBER, WEIGHT AND DIMENSIONS",
            "additionalServiceCategory": "Baggage",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    }
  },
  "passengersSelectedSeats": {
    "T1": {
      "DMS01007e2240226": {
        "cellCode": "5B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      },
      "DMS86007e2240226": {
        "cellCode": "5B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      }
    },
    "T2": {
      "DMS01007e2240226": {
        "cellCode": "6B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      },
      "DMS86007e2240226": {
        "cellCode": "6B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      }
    },
    "T3": {
      "DMS01007e2240226": {
        "cellCode": "7B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      },
      "DMS86007e2240226": {
        "cellCode": "7B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      }
    },
    "T4": {
      "DMS01007e2240226": {
        "cellCode": "8B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      },
      "DMS86007e2240226": {
        "cellCode": "8B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      }
    }
  },
  "journeys": {
    "FLT-EE031": {
      "origin": "CAI",
      "destination": "ATH",
      "numberOfStops": 0,
      "segmentRefIds": [
        "DMSEE031"
      ]
    },
    "FLT-EE032": {
      "origin": "ATH",
      "destination": "CAI",
      "numberOfStops": 0,
      "segmentRefIds": [
        "DMSEE032"
      ]
    }
  },
  "flightSegments": {
    "DMSEE031": {
      "origin": "CAI",
      "destination": "ATH",
      "departureDateTime": "2026-12-28T04:40:00",
      "arrivalDateTime": "2026-12-28T06:40:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 120,
      "operatingCarrierCode": "A3",
      "operatingFlightNumber": "931",
      "marketingCarrierCode": "A3",
      "marketingFlightNumber": "931",
      "equipment": "32Q, Airbus A321neo-LR-XLR Passenger"
    },
    "DMSEE032": {
      "origin": "ATH",
      "destination": "CAI",
      "departureDateTime": "2027-01-04T00:50:00",
      "arrivalDateTime": "2027-01-04T02:55:00",
      "departureTerminal": null,
      "arrivalTerminal": "3",
      "flightTime": 125,
      "operatingCarrierCode": "A3",
      "operatingFlightNumber": "930",
      "marketingCarrierCode": "A3",
      "marketingFlightNumber": "930",
      "equipment": "32Q, Airbus A321neo-LR-XLR Passenger"
    }
  },
  "priceClasses": {
    "PCL020085324023c": {
      "priceClassName": "Light",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "1 carry-on bag up to 8KG",
        "Before Departure Ticket Change with a fee",
        "Addittional charge  for change within 7 …<98 chars>",
        "Rebooking Reissue same time: Instantly",
        "Non Refundable",
        "Security Fast Track if available",
        "A3 Gold FFN passenger and their companio…<156 chars>"
      ]
    }
  },
  "baggageDetails": {
    "FLT-EE031_SGMEE031": {
      "carryOnBaggage": "Type: CarryOn | Weight: 8 KGM | Descript…<83 chars>",
      "checkInBaggage": "Type: Checked | Description: CHECKED ALLOWANCE | Pieces: 0 Pieces"
    },
    "FLT-EE032_SGMEE032": {
      "carryOnBaggage": "Type: CarryOn | Weight: 8 KGM | Descript…<83 chars>",
      "checkInBaggage": "Type: Checked | Description: CHECKED ALLOWANCE | Pieces: 0 Pieces"
    }
  },
  "passengersList": {
    "PAXEE031": {
      "title": "MR",
      "name": {
        "first": "ADAMA",
        "middle": "",
        "last": "TESTER"
      },
      "birthDate": "1990-01-28T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CI1",
      "travelDocument": {
        "name": {
          "first": "Adama",
          "middle": "",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:00:00",
        "documentNumber": "A2072207",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "1990-01-28T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "PAXEE031.1",
      "nationality": "EG",
      "residentCountry": null,
      "age": 36
    },
    "PAXEE031.1": {
      "title": "None",
      "name": {
        "first": "IVANA",
        "middle": "",
        "last": "TESTER"
      },
      "birthDate": "2025-06-28T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "INF",
      "contactRefId": null,
      "travelDocument": {
        "name": {
          "first": "Ivana",
          "middle": "",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:00:00",
        "documentNumber": "A2045111",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "2025-06-28T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": null,
      "age": 1
    },
    "PAXEE032": {
      "title": "MR",
      "name": {
        "first": "ADAMB",
        "middle": "",
        "last": "TESTER"
      },
      "birthDate": "1990-01-28T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CI2",
      "travelDocument": {
        "name": {
          "first": "Adamb",
          "middle": "",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:00:00",
        "documentNumber": "A2000094",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "1990-01-28T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "PAXEE032.1",
      "nationality": "EG",
      "residentCountry": null,
      "age": 36
    },
    "PAXEE032.1": {
      "title": "None",
      "name": {
        "first": "IVANB",
        "middle": "",
        "last": "TESTER"
      },
      "birthDate": "2025-06-28T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "INF",
      "contactRefId": null,
      "travelDocument": {
        "name": {
          "first": "Ivanb",
          "middle": "",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:00:00",
        "documentNumber": "A2024132",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "2025-06-28T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": null,
      "age": 1
    },
    "PAXEE033": {
      "title": "None",
      "name": {
        "first": "CHRISA",
        "middle": "",
        "last": "TESTER"
      },
      "birthDate": "2018-01-28T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "CHD",
      "contactRefId": "CI3",
      "travelDocument": {
        "name": {
          "first": "Chrisa",
          "middle": "",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:00:00",
        "documentNumber": "A2076618",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "2018-01-28T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": null,
      "age": 8
    },
    "PAXEE034": {
      "title": "None",
      "name": {
        "first": "CHRISB",
        "middle": "",
        "last": "TESTER"
      },
      "birthDate": "2018-01-28T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "CHD",
      "contactRefId": "CI4",
      "travelDocument": {
        "name": {
          "first": "Chrisb",
          "middle": "",
          "last": "TESTER"
        },
        "nationality": "EG",
        "expirationDate": "2030-03-01T00:00:00",
        "issuanceDate": "2020-01-02T00:00:00",
        "documentNumber": "A2034566",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": null,
        "birthDate": "2018-01-28T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": null,
      "age": 8
    }
  },
  "contacts": {
    "CI1": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "8",
        "countryDialingCode": null,
        "phoneNumber": "2001500153567"
      },
      "address": {
        "line1": null,
        "line2": null,
        "city": null,
        "countryCode": null
      }
    },
    "CI2": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "8",
        "countryDialingCode": null,
        "phoneNumber": "2001500153567"
      },
      "address": {
        "line1": null,
        "line2": null,
        "city": null,
        "countryCode": null
      }
    },
    "CI3": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "8",
        "countryDialingCode": null,
        "phoneNumber": "2001500153567"
      },
      "address": {
        "line1": null,
        "line2": null,
        "city": null,
        "countryCode": null
      }
    },
    "CI4": {
      "email": "AHMED.ALI@UAEMAIL.COM",
      "phone": {
        "type": "8",
        "countryDialingCode": null,
        "phoneNumber": "2001500153567"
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
    "offerId": "A3390PFF5T1A3",
    "offerJourneys": [
      "FLT-EE031",
      "FLT-EE032"
    ],
    "passengerFareBreakdown": [
      {
        "passengerRefId": "PAXEE031",
        "paxTotalAmount": {
          "amount": 1180,
          "currency": "AED"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "AED"
        },
        "passengerAncillaries": [
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          }
        ],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 370,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 810,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 40,
              "currency": "AED"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 100,
              "currency": "AED"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "GR",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "WP",
            "amount": {
              "amount": 90,
              "currency": "AED"
            }
          },
          {
            "code": "WQ",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "DMSEE031",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE031_SGMEE031",
            "cabinCode": "Economy",
            "rbd": "V"
          },
          {
            "segmentRefId": "DMSEE032",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE032_SGMEE032",
            "cabinCode": "Economy",
            "rbd": "K"
          }
        ],
        "discount": null
      },
      {
        "passengerRefId": "PAXEE032",
        "paxTotalAmount": {
          "amount": 1180,
          "currency": "AED"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "AED"
        },
        "passengerAncillaries": [
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          }
        ],
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 370,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 810,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 40,
              "currency": "AED"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 100,
              "currency": "AED"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "GR",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "WP",
            "amount": {
              "amount": 90,
              "currency": "AED"
            }
          },
          {
            "code": "WQ",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "DMSEE031",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE031_SGMEE031",
            "cabinCode": "Economy",
            "rbd": "V"
          },
          {
            "segmentRefId": "DMSEE032",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE032_SGMEE032",
            "cabinCode": "Economy",
            "rbd": "K"
          }
        ],
        "discount": null
      },
      {
        "passengerRefId": "PAXEE033",
        "paxTotalAmount": {
          "amount": 1180,
          "currency": "AED"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "AED"
        },
        "passengerAncillaries": [
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          }
        ],
        "passengerTypeCode": "CHD",
        "paxTotalTaxAmount": {
          "amount": 370,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 810,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 40,
              "currency": "AED"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 100,
              "currency": "AED"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "GR",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "WP",
            "amount": {
              "amount": 90,
              "currency": "AED"
            }
          },
          {
            "code": "WQ",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "DMSEE031",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE031_SGMEE031",
            "cabinCode": "Economy",
            "rbd": "V"
          },
          {
            "segmentRefId": "DMSEE032",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE032_SGMEE032",
            "cabinCode": "Economy",
            "rbd": "K"
          }
        ],
        "discount": null
      },
      {
        "passengerRefId": "PAXEE034",
        "paxTotalAmount": {
          "amount": 1180,
          "currency": "AED"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "AED"
        },
        "passengerAncillaries": [
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          },
          {
            "ancillaryCode": "BULK",
            "serviceCode": "BULK",
            "amount": {
              "amount": 0,
              "currency": "AED"
            }
          }
        ],
        "passengerTypeCode": "CHD",
        "paxTotalTaxAmount": {
          "amount": 370,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 810,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 40,
              "currency": "AED"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 100,
              "currency": "AED"
            }
          },
          {
            "code": "S4",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "GR",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "WP",
            "amount": {
              "amount": 90,
              "currency": "AED"
            }
          },
          {
            "code": "WQ",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "DMSEE031",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE031_SGMEE031",
            "cabinCode": "Economy",
            "rbd": "V"
          },
          {
            "segmentRefId": "DMSEE032",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE032_SGMEE032",
            "cabinCode": "Economy",
            "rbd": "K"
          }
        ],
        "discount": null
      },
      {
        "passengerRefId": "PAXEE031.1",
        "paxTotalAmount": {
          "amount": 310,
          "currency": "AED"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "AED"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "INF",
        "paxTotalTaxAmount": {
          "amount": 220,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 90,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 40,
              "currency": "AED"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 100,
              "currency": "AED"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "DMSEE031",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE031_SGMEE031",
            "cabinCode": "Economy",
            "rbd": "V"
          },
          {
            "segmentRefId": "DMSEE032",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE032_SGMEE032",
            "cabinCode": "Economy",
            "rbd": "K"
          }
        ],
        "discount": null
      },
      {
        "passengerRefId": "PAXEE032.1",
        "paxTotalAmount": {
          "amount": 310,
          "currency": "AED"
        },
        "paxTotalAncillaryAmount": {
          "amount": 0,
          "currency": "AED"
        },
        "passengerAncillaries": [],
        "passengerTypeCode": "INF",
        "paxTotalTaxAmount": {
          "amount": 220,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 90,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": {
              "amount": 40,
              "currency": "AED"
            }
          },
          {
            "code": "EG",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          },
          {
            "code": "EQ",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "JK",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O2",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "O9",
            "amount": {
              "amount": 10,
              "currency": "AED"
            }
          },
          {
            "code": "QH",
            "amount": {
              "amount": 100,
              "currency": "AED"
            }
          },
          {
            "code": "XK",
            "amount": {
              "amount": 20,
              "currency": "AED"
            }
          }
        ],
        "segmentDetails": [
          {
            "segmentRefId": "DMSEE031",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE031_SGMEE031",
            "cabinCode": "Economy",
            "rbd": "V"
          },
          {
            "segmentRefId": "DMSEE032",
            "priceClassRefId": "PCL020085324023c",
            "baggageDetailsRefId": "FLT-EE032_SGMEE032",
            "cabinCode": "Economy",
            "rbd": "K"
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
      "totalPassengersAncillaries": [
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "AED"
          }
        },
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "AED"
          }
        },
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "AED"
          }
        },
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "AED"
          }
        },
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "AED"
          }
        },
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "AED"
          }
        },
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "AED"
          }
        },
        {
          "ancillaryCode": "BULK",
          "serviceCode": "BULK",
          "amount": {
            "amount": 0,
            "currency": "AED"
          }
        }
      ],
      "totalSelectedSeatsAmount": {
        "amount": 320,
        "currency": "AED"
      },
      "totalSelectedSeats": [
        {
          "cellCode": "5B",
          "price": {
            "amount": 40,
            "currency": "AED"
          }
        },
        {
          "cellCode": "5B",
          "price": {
            "amount": 40,
            "currency": "AED"
          }
        },
        {
          "cellCode": "6B",
          "price": {
            "amount": 40,
            "currency": "AED"
          }
        },
        {
          "cellCode": "6B",
          "price": {
            "amount": 40,
            "currency": "AED"
          }
        },
        {
          "cellCode": "7B",
          "price": {
            "amount": 40,
            "currency": "AED"
          }
        },
        {
          "cellCode": "7B",
          "price": {
            "amount": 40,
            "currency": "AED"
          }
        },
        {
          "cellCode": "8B",
          "price": {
            "amount": 40,
            "currency": "AED"
          }
        },
        {
          "cellCode": "8B",
          "price": {
            "amount": 40,
            "currency": "AED"
          }
        }
      ],
      "totalAmount": {
        "amount": 5340,
        "currency": "AED"
      },
      "totalTaxAmount": {
        "amount": 1920,
        "currency": "AED"
      },
      "totalBaseAmount": {
        "amount": 3420,
        "currency": "AED"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 240,
            "currency": "AED"
          }
        },
        {
          "code": "EG",
          "amount": {
            "amount": 120,
            "currency": "AED"
          }
        },
        {
          "code": "EQ",
          "amount": {
            "amount": 60,
            "currency": "AED"
          }
        },
        {
          "code": "JK",
          "amount": {
            "amount": 60,
            "currency": "AED"
          }
        },
        {
          "code": "O2",
          "amount": {
            "amount": 60,
            "currency": "AED"
          }
        },
        {
          "code": "O9",
          "amount": {
            "amount": 60,
            "currency": "AED"
          }
        },
        {
          "code": "QH",
          "amount": {
            "amount": 600,
            "currency": "AED"
          }
        },
        {
          "code": "S4",
          "amount": {
            "amount": 80,
            "currency": "AED"
          }
        },
        {
          "code": "XK",
          "amount": {
            "amount": 120,
            "currency": "AED"
          }
        },
        {
          "code": "GR",
          "amount": {
            "amount": 80,
            "currency": "AED"
          }
        },
        {
          "code": "WP",
          "amount": {
            "amount": 360,
            "currency": "AED"
          }
        },
        {
          "code": "WQ",
          "amount": {
            "amount": 80,
            "currency": "AED"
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
  "emdTickets": {}
}
```

Retrieve response (status 200), trimmed to the fields under test. The full body is in `generated/verify-raw-83666.json`:
```json
{
  "pnr": "9RBTIZ",
  "gdsPNR": "OFF5T1",
  "bookingStatus": "UnKnown",
  "journeys": {
    "FLT-EE031": {
      "origin": "CAI",
      "destination": "ATH",
      "numberOfStops": 0,
      "segmentRefIds": [
        "DMSEE031"
      ]
    },
    "FLT-EE032": {
      "origin": "ATH",
      "destination": "CAI",
      "numberOfStops": 0,
      "segmentRefIds": [
        "DMSEE032"
      ]
    }
  },
  "passengersList": {
    "PAXEE031": {
      "type": "ADT",
      "first": "ADAMA",
      "parentPaxRefId": "PAXEE031.1"
    },
    "PAXEE031.1": {
      "type": "INF",
      "first": "IVANA",
      "parentPaxRefId": null
    },
    "PAXEE032": {
      "type": "ADT",
      "first": "ADAMB",
      "parentPaxRefId": "PAXEE032.1"
    },
    "PAXEE032.1": {
      "type": "INF",
      "first": "IVANB",
      "parentPaxRefId": null
    },
    "PAXEE033": {
      "type": "CHD",
      "first": "CHRISA",
      "parentPaxRefId": null
    },
    "PAXEE034": {
      "type": "CHD",
      "first": "CHRISB",
      "parentPaxRefId": null
    }
  },
  "passengersSelectedSeats": {
    "PAXEE031": {
      "DMSEE031": {
        "cellCode": "5B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      },
      "DMSEE032": {
        "cellCode": "5B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      }
    },
    "PAXEE032": {
      "DMSEE031": {
        "cellCode": "6B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      },
      "DMSEE032": {
        "cellCode": "6B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      }
    },
    "PAXEE033": {
      "DMSEE031": {
        "cellCode": "7B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      },
      "DMSEE032": {
        "cellCode": "7B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      }
    },
    "PAXEE034": {
      "DMSEE031": {
        "cellCode": "8B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      },
      "DMSEE032": {
        "cellCode": "8B",
        "price": {
          "amount": 40,
          "currency": "AED"
        }
      }
    }
  },
  "passengersSelectedAncillaries": {
    "PAXEE031": {
      "journyesSelectedAncillaries": {
        "FLT-EE031": [
          {
            "serviceCode": "BULK",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ],
        "FLT-EE032": [
          {
            "serviceCode": "BULK",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    },
    "PAXEE032": {
      "journyesSelectedAncillaries": {
        "FLT-EE031": [
          {
            "serviceCode": "BULK",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ],
        "FLT-EE032": [
          {
            "serviceCode": "BULK",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    },
    "PAXEE033": {
      "journyesSelectedAncillaries": {
        "FLT-EE031": [
          {
            "serviceCode": "BULK",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ],
        "FLT-EE032": [
          {
            "serviceCode": "BULK",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    },
    "PAXEE034": {
      "journyesSelectedAncillaries": {
        "FLT-EE031": [
          {
            "serviceCode": "BULK",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ],
        "FLT-EE032": [
          {
            "serviceCode": "BULK",
            "ancillaryCode": "BULK",
            "quantity": "1"
          }
        ]
      }
    }
  }
}
```

PnrReprice (FareConfirmAfterHold) status **200**, correlation id `aac5cac1-846d-485c-bd91-1c5a3da0ad49`. CancelAfterHold response:
```json
{
  "cancelled": true,
  "message": "Cancellation successful.",
  "passengersCancelledAncillaries": {}
}
```

Full sanitized request/response logs for all calls: `generated/verify-raw-83666.json` (API key redacted; verified not present).

## Method
- Flow per scenario: Search → FareConfirm → AddPassengerDetails (infants linked with `ParentPaxRefId`) → GetAncillary → SeatMap → Hold → Retrieve → PnrReprice → CancelAfterHold. Keys are read from each fresh response because they change per search.
- Seats: first available seat per passenger per segment, one passenger per row (Aegean rejects adjacent seats for passengers with infants).
- Headers: `x-api-key` (from the user's `NDC Integrations Caching - V2` collection variable, not printed) and `Client-Id: NDC-Core`. Passenger data is synthetic.
- **Deviation from the skill template:** no `verify-83666.postman_collection.json` and no Newman run, because the requests depend on keys from earlier responses.
- Rerun: `node generated/verify-83666/run.js` (main), or with `MODE=oneway_seats` or `MODE=rt_plain`. It reuses `generated/verify-83722/lib.js` and `flow.js`.
- FareCheck was not part of this flow. In the 83722 run it returned 409 OperationNotSupported on NWSTG3 for AegeanV21 (with credentials EGY).

## Open Items
- No pre-fix reproduction, fix description or build number.
- Confirm whether BULK should be per journey or per passenger in the original scenario.
- Confirm the `parentPaxRefId` direction and `bookingStatus: "UnKnown"` against the Retrieve contract.
