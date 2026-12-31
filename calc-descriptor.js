'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ae-iloe-salary",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "AE",
    "jurisdiction": "United Arab Emirates (MOHRE / ILOE Pool)",
    "taxYear": 2026,
    "effectiveFrom": "2023-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Ministry of Human Resources & Emiratisation (MOHRE) & Involuntary Loss of Employment Pool (ILOE.ae)",
    "officialUrl": "https://www.iloe.ae/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Dubai",
    "sources": [
      "ILOE.ae — Subscription Categories A (Basic <= AED 16,000: AED 5/mo + 5% VAT = AED 63/yr, benefit cap AED 10,000/mo) and B (Basic > AED 16,000: AED 10/mo + 5% VAT = AED 126/yr, benefit cap AED 20,000/mo).",
      "MOHRE — Federal Decree-Law No. 13 of 2022: 60% of 6-month average basic salary for up to 3 consecutive months per claim, requiring >= 12 continuous months of subscription and involuntary termination."
    ],
    "exclusions": [
      "Does not calculate End-of-Service (EOS) gratuity or voluntary supplemental ILOE policy add-ons.",
      "Does not evaluate statutory non-subscription fines (AED 400 / AED 200) or exempt categories (investors, domestic workers, temporary contracts, juveniles, retirees)."
    ],
    "assumptions": [
      "All AED amounts are computed in integer fils (1 AED = 100 fils) with HALF_UP rounding to 2 decimal places.",
      "UAE levies 0% personal income tax on employment salaries; allowances are excluded from ILOE tier and benefit calculations."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ae-iloe-2026",
      "from": "2023-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ae2026"
    }
  ],
  "format": {
    "currency": "AED",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyBasicSalaryAed",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "15000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyAllowancesAed",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "5000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "subscribedMonths",
      "type": "integer",
      "min": "0",
      "max": "120",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "involuntaryTermination",
      "type": "enum",
      "options": [
        "true",
        "false"
      ],
      "default": "true",
      "privacy": "private",
      "required": true
    },
    {
      "id": "includeVat",
      "type": "enum",
      "options": [
        "true",
        "false"
      ],
      "default": "true",
      "privacy": "private",
      "required": true
    },
    {
      "id": "claimMonths",
      "type": "integer",
      "min": "1",
      "max": "3",
      "default": "3",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ae2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "three": "3",
      "five": "5",
      "twelve": "12",
      "sixty": "60",
      "hundred": "100",
      "catAThresholdFils": "1600000",
      "catAMonthlyExclVatFils": "500",
      "catBMonthlyExclVatFils": "1000",
      "catAMonthlyCapFils": "1000000",
      "catBMonthlyCapFils": "2000000",
      "validBoolTable": {
        "true": "1",
        "false": "1"
      },
      "isTrueTable": {
        "true": "1",
        "false": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "guardBasic",
      "op": "round.clamp",
      "args": [
        "$in.monthlyBasicSalaryAed"
      ],
      "hardMin": "0",
      "hardMax": "50000000",
      "errorField": "monthlyBasicSalaryAed"
    },
    {
      "id": "guardAllowances",
      "op": "round.clamp",
      "args": [
        "$in.monthlyAllowancesAed"
      ],
      "hardMin": "0",
      "hardMax": "50000000",
      "errorField": "monthlyAllowancesAed"
    },
    {
      "id": "guardMonths",
      "op": "round.clamp",
      "args": [
        "$in.subscribedMonths"
      ],
      "hardMin": "0",
      "hardMax": "120",
      "errorField": "subscribedMonths"
    },
    {
      "id": "involValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.involuntaryTermination"
      ]
    },
    {
      "id": "guardInvoluntary",
      "op": "round.clamp",
      "args": [
        "$n.involValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "involuntaryTermination"
    },
    {
      "id": "vatValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.includeVat"
      ]
    },
    {
      "id": "guardVat",
      "op": "round.clamp",
      "args": [
        "$n.vatValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "includeVat"
    },
    {
      "id": "guardClaimMonths",
      "op": "round.clamp",
      "args": [
        "$in.claimMonths"
      ],
      "hardMin": "1",
      "hardMax": "3",
      "errorField": "claimMonths"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "oneVal",
      "op": "math.add",
      "args": [
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "twoVal",
      "op": "math.add",
      "args": [
        "$p.two",
        "$p.zero"
      ]
    },
    {
      "id": "isCategoryB",
      "op": "logic.gt",
      "args": [
        "$in.monthlyBasicSalaryAed",
        "$p.catAThresholdFils"
      ],
      "requires": [
        "$n.guardBasic"
      ]
    },
    {
      "id": "categoryCode",
      "op": "logic.if",
      "args": [
        "$n.isCategoryB",
        "$n.twoVal",
        "$n.oneVal"
      ]
    },
    {
      "id": "catAPremVal",
      "op": "math.add",
      "args": [
        "$p.catAMonthlyExclVatFils",
        "$p.zero"
      ]
    },
    {
      "id": "catBPremVal",
      "op": "math.add",
      "args": [
        "$p.catBMonthlyExclVatFils",
        "$p.zero"
      ]
    },
    {
      "id": "monthlyPremiumExclVatAed",
      "op": "logic.if",
      "args": [
        "$n.isCategoryB",
        "$n.catBPremVal",
        "$n.catAPremVal"
      ]
    },
    {
      "id": "includeVatNum",
      "op": "lookup.exact",
      "args": [
        "$p.isTrueTable",
        "$in.includeVat"
      ],
      "requires": [
        "$n.guardVat"
      ]
    },
    {
      "id": "isVatIncluded",
      "op": "logic.eq",
      "args": [
        "$n.includeVatNum",
        "$p.one"
      ]
    },
    {
      "id": "rawMonthlyVatAed",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyPremiumExclVatAed",
        "$p.five",
        "$p.hundred"
      ]
    },
    {
      "id": "monthlyVatAed",
      "op": "logic.if",
      "args": [
        "$n.isVatIncluded",
        "$n.rawMonthlyVatAed",
        "$n.zeroVal"
      ]
    },
    {
      "id": "monthlyPremiumAed",
      "op": "math.add",
      "args": [
        "$n.monthlyPremiumExclVatAed",
        "$n.monthlyVatAed"
      ]
    },
    {
      "id": "annualPremiumExclVatAed",
      "op": "math.mul",
      "args": [
        "$n.monthlyPremiumExclVatAed",
        "$p.twelve"
      ]
    },
    {
      "id": "annualVatAed",
      "op": "math.mul",
      "args": [
        "$n.monthlyVatAed",
        "$p.twelve"
      ]
    },
    {
      "id": "annualPremiumAed",
      "op": "math.mul",
      "args": [
        "$n.monthlyPremiumAed",
        "$p.twelve"
      ]
    },
    {
      "id": "catACapVal",
      "op": "math.add",
      "args": [
        "$p.catAMonthlyCapFils",
        "$p.zero"
      ]
    },
    {
      "id": "catBCapVal",
      "op": "math.add",
      "args": [
        "$p.catBMonthlyCapFils",
        "$p.zero"
      ]
    },
    {
      "id": "monthlyBenefitCapAed",
      "op": "logic.if",
      "args": [
        "$n.isCategoryB",
        "$n.catBCapVal",
        "$n.catACapVal"
      ]
    },
    {
      "id": "has12Months",
      "op": "logic.gte",
      "args": [
        "$in.subscribedMonths",
        "$p.twelve"
      ],
      "requires": [
        "$n.guardMonths"
      ]
    },
    {
      "id": "involNum",
      "op": "lookup.exact",
      "args": [
        "$p.isTrueTable",
        "$in.involuntaryTermination"
      ],
      "requires": [
        "$n.guardInvoluntary"
      ]
    },
    {
      "id": "isInvoluntary",
      "op": "logic.eq",
      "args": [
        "$n.involNum",
        "$p.one"
      ]
    },
    {
      "id": "isEligible",
      "op": "logic.and",
      "args": [
        "$n.has12Months",
        "$n.isInvoluntary"
      ]
    },
    {
      "id": "rawSixtyPctBasicAed",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyBasicSalaryAed",
        "$p.sixty",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardBasic"
      ]
    },
    {
      "id": "cappedMonthlyBenefit",
      "op": "math.min",
      "args": [
        "$n.rawSixtyPctBasicAed",
        "$n.monthlyBenefitCapAed"
      ]
    },
    {
      "id": "monthlyBenefitAed",
      "op": "logic.if",
      "args": [
        "$n.isEligible",
        "$n.cappedMonthlyBenefit",
        "$n.zeroVal"
      ]
    },
    {
      "id": "exceedsCap",
      "op": "logic.gt",
      "args": [
        "$n.rawSixtyPctBasicAed",
        "$n.monthlyBenefitCapAed"
      ]
    },
    {
      "id": "isBenefitCapped",
      "op": "logic.and",
      "args": [
        "$n.isEligible",
        "$n.exceedsCap"
      ]
    },
    {
      "id": "claimTotalBenefitAed",
      "op": "math.mul",
      "args": [
        "$n.monthlyBenefitAed",
        "$in.claimMonths"
      ],
      "requires": [
        "$n.guardClaimMonths"
      ]
    },
    {
      "id": "max3MonthTotalAed",
      "op": "math.mul",
      "args": [
        "$n.monthlyBenefitAed",
        "$p.three"
      ]
    },
    {
      "id": "monthlyGrossPackageAed",
      "op": "math.add",
      "args": [
        "$in.monthlyBasicSalaryAed",
        "$in.monthlyAllowancesAed"
      ],
      "requires": [
        "$n.guardBasic",
        "$n.guardAllowances"
      ]
    },
    {
      "id": "rawNetAfterIloe",
      "op": "math.sub",
      "args": [
        "$n.monthlyGrossPackageAed",
        "$n.monthlyPremiumAed"
      ]
    },
    {
      "id": "uaeMonthlyNetAfterIloeAed",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rawNetAfterIloe"
      ]
    }
  ],
  "outputs": [
    {
      "id": "categoryCode",
      "ref": "$n.categoryCode",
      "type": "integer",
      "primary": false
    },
    {
      "id": "isCategoryB",
      "ref": "$n.isCategoryB",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "monthlyPremiumExclVatAed",
      "ref": "$n.monthlyPremiumExclVatAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyVatAed",
      "ref": "$n.monthlyVatAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyPremiumAed",
      "ref": "$n.monthlyPremiumAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualPremiumExclVatAed",
      "ref": "$n.annualPremiumExclVatAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualVatAed",
      "ref": "$n.annualVatAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualPremiumAed",
      "ref": "$n.annualPremiumAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyBenefitCapAed",
      "ref": "$n.monthlyBenefitCapAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "isEligible",
      "ref": "$n.isEligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isBenefitCapped",
      "ref": "$n.isBenefitCapped",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "monthlyBenefitAed",
      "ref": "$n.monthlyBenefitAed",
      "type": "money",
      "primary": true
    },
    {
      "id": "claimTotalBenefitAed",
      "ref": "$n.claimTotalBenefitAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "max3MonthTotalAed",
      "ref": "$n.max3MonthTotalAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyGrossPackageAed",
      "ref": "$n.monthlyGrossPackageAed",
      "type": "money",
      "primary": false
    },
    {
      "id": "uaeMonthlyNetAfterIloeAed",
      "ref": "$n.uaeMonthlyNetAfterIloeAed",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
