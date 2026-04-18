import Fraction from "fraction.js";
import { Case, type FixedArray } from "./common";

const totalOutcomes = 36;

export interface CrapsMultiRounds<T> {
  odds: FixedArray<T, 3>;
  dontOdds: FixedArray<T, 3>;
  placeWinBets: FixedArray<T, 3>;
  placeLoseBets: FixedArray<T, 3>;
  buyBetsPrePaid: FixedArray<T, 3>;
  layBetsPrePaid: FixedArray<T, 3>;
  buyBetsPostPaid: FixedArray<T, 3>;
  layBetsPostPaid: FixedArray<T, 3>;

  hardWay4Or10: T;
  hardWay6Or8: T;
}

export interface CrapsWinTie {
  win: Case;
  tie: Case;
}

export interface CrapsHorn {
  p2_12: Case;
  p3_11: Case;
}

export interface CrapsField {
  p3_4_9_10_11: Case;
  p2: Case;
  p12: Case;
}

export interface CrapsResult {
  passLine: Case;
  dontPass: CrapsWinTie;

  anyCraps: Case;
  p3: Case;
  p2: Case;
  p7: Case;
  horn: CrapsHorn;
  bigOrSmall: Case;
  field12Double: CrapsField;
  field12Triple: CrapsField;

  multiRoundsWithoutTie: CrapsMultiRounds<Case>;
  multiRoundsWithTie: CrapsMultiRounds<CrapsWinTie>;
}

let passLineP = new Fraction(6 + 2, totalOutcomes);
let dontPassP = new Fraction(1 + 2, totalOutcomes);
for (let outcomes = 3; outcomes <= 5; outcomes++) {
  passLineP = passLineP.add(
    new Fraction(2 * outcomes * outcomes, totalOutcomes * (outcomes + 6)),
  );
  dontPassP = dontPassP.add(
    new Fraction(2 * outcomes * 6, totalOutcomes * (outcomes + 6)),
  );
}

const oddsPWithoutTie = [
  new Fraction(3, 6 + 3),
  new Fraction(4, 6 + 4),
  new Fraction(5, 6 + 5),
];
const dontOddsPWithoutTie = [
  new Fraction(6, 6 + 3),
  new Fraction(6, 6 + 4),
  new Fraction(6, 6 + 5),
];
const oddsPWithTie = [
  new Fraction(3, totalOutcomes),
  new Fraction(4, totalOutcomes),
  new Fraction(5, totalOutcomes),
];
const dontOddsPWithTie = new Fraction(6, totalOutcomes);
const tieP = [
  new Fraction(totalOutcomes - 6 - 3, totalOutcomes),
  new Fraction(totalOutcomes - 6 - 4, totalOutcomes),
  new Fraction(totalOutcomes - 6 - 5, totalOutcomes),
];

const multiRoundsWithoutTie: CrapsMultiRounds<Case> = {
  odds: [
    new Case(new Fraction(2, 1), oddsPWithoutTie[0]),
    new Case(new Fraction(3, 2), oddsPWithoutTie[1]),
    new Case(new Fraction(6, 5), oddsPWithoutTie[2]),
  ],
  dontOdds: [
    new Case(new Fraction(1, 2), dontOddsPWithoutTie[0]),
    new Case(new Fraction(2, 3), dontOddsPWithoutTie[1]),
    new Case(new Fraction(5, 6), dontOddsPWithoutTie[2]),
  ],
  placeWinBets: [
    new Case(new Fraction(9, 5), oddsPWithoutTie[0]),
    new Case(new Fraction(7, 5), oddsPWithoutTie[1]),
    new Case(new Fraction(7, 6), oddsPWithoutTie[2]),
  ],
  placeLoseBets: [
    new Case(new Fraction(5, 11), dontOddsPWithoutTie[0]),
    new Case(new Fraction(5, 8), dontOddsPWithoutTie[1]),
    new Case(new Fraction(4, 5), dontOddsPWithoutTie[2]),
  ],
  buyBetsPrePaid: [
    new Case(new Fraction(39, 21), oddsPWithoutTie[0]),
    new Case(new Fraction(29, 21), oddsPWithoutTie[1]),
    new Case(new Fraction(23, 21), oddsPWithoutTie[2]),
  ],
  layBetsPrePaid: [
    new Case(new Fraction(19, 41), dontOddsPWithoutTie[0]),
    new Case(new Fraction(19, 31), dontOddsPWithoutTie[1]),
    new Case(new Fraction(19, 25), dontOddsPWithoutTie[2]),
  ],
  buyBetsPostPaid: [
    new Case(new Fraction(39, 20), oddsPWithoutTie[0]),
    new Case(new Fraction(29, 20), oddsPWithoutTie[1]),
    new Case(new Fraction(23, 20), oddsPWithoutTie[2]),
  ],
  layBetsPostPaid: [
    new Case(new Fraction(19, 40), dontOddsPWithoutTie[0]),
    new Case(new Fraction(19, 30), dontOddsPWithoutTie[1]),
    new Case(new Fraction(19, 24), dontOddsPWithoutTie[2]),
  ],

  hardWay4Or10: new Case(new Fraction(7, 1), new Fraction(1, 1 + 8)),
  hardWay6Or8: new Case(new Fraction(9, 1), new Fraction(1, 1 + 10)),
};

const multiRoundsWithTie: Partial<CrapsMultiRounds<CrapsWinTie>> = {
  hardWay4Or10: {
    win: new Case(new Fraction(7, 1), new Fraction(1, totalOutcomes)),
    tie: new Case(
      new Fraction(0, 1),
      new Fraction(totalOutcomes - 1 - 8, totalOutcomes),
    ),
  },
  hardWay6Or8: {
    win: new Case(new Fraction(9, 1), new Fraction(1, totalOutcomes)),
    tie: new Case(
      new Fraction(0, 1),
      new Fraction(totalOutcomes - 1 - 10, totalOutcomes),
    ),
  },
};

export const CRAPS_ODDS_LIKE_KEYS: FixedArray<
  keyof Pick<
    CrapsMultiRounds<Case>,
    | "odds"
    | "dontOdds"
    | "placeWinBets"
    | "placeLoseBets"
    | "buyBetsPrePaid"
    | "layBetsPrePaid"
    | "buyBetsPostPaid"
    | "layBetsPostPaid"
  >,
  2
>[] = [
  ["odds", "dontOdds"],
  ["placeWinBets", "placeLoseBets"],
  ["buyBetsPrePaid", "layBetsPrePaid"],
  ["buyBetsPostPaid", "layBetsPostPaid"],
];

for (const [positiveKey, negativeKey] of CRAPS_ODDS_LIKE_KEYS) {
  const positiveCases: CrapsWinTie[] = [];
  const negativeCases: CrapsWinTie[] = [];
  for (let i = 0; i < 3; i++) {
    positiveCases.push({
      win: new Case(multiRoundsWithoutTie[positiveKey][i].pnl, oddsPWithTie[i]),
      tie: new Case(new Fraction(0, 1), tieP[i]),
    });
    negativeCases.push({
      win: new Case(
        multiRoundsWithoutTie[negativeKey][i].pnl,
        dontOddsPWithTie,
      ),
      tie: new Case(new Fraction(0, 1), tieP[i]),
    });
  }

  multiRoundsWithTie[positiveKey] = positiveCases as FixedArray<CrapsWinTie, 3>;
  multiRoundsWithTie[negativeKey] = negativeCases as FixedArray<CrapsWinTie, 3>;
}

export const CRAPS_RESULT: CrapsResult = {
  passLine: new Case(new Fraction(1, 1), passLineP),
  dontPass: {
    win: new Case(new Fraction(1, 1), dontPassP),
    tie: new Case(new Fraction(0, 1), new Fraction(1, totalOutcomes)),
  },

  anyCraps: new Case(new Fraction(7, 1), new Fraction(4, totalOutcomes)),
  p3: new Case(new Fraction(15, 1), new Fraction(2, totalOutcomes)),
  p2: new Case(new Fraction(30, 1), new Fraction(1, totalOutcomes)),
  p7: new Case(new Fraction(4, 1), new Fraction(6, totalOutcomes)),
  horn: {
    p2_12: new Case(new Fraction(27, 4), new Fraction(2, totalOutcomes)),
    p3_11: new Case(new Fraction(3, 1), new Fraction(4, totalOutcomes)),
  },
  bigOrSmall: new Case(new Fraction(1, 1), new Fraction(15, totalOutcomes)),
  field12Double: {
    p3_4_9_10_11: new Case(new Fraction(1, 1), new Fraction(14, totalOutcomes)),
    p2: new Case(new Fraction(2, 1), new Fraction(1, totalOutcomes)),
    p12: new Case(new Fraction(2, 1), new Fraction(1, totalOutcomes)),
  },
  field12Triple: {
    p3_4_9_10_11: new Case(new Fraction(1, 1), new Fraction(14, totalOutcomes)),
    p2: new Case(new Fraction(2, 1), new Fraction(1, totalOutcomes)),
    p12: new Case(new Fraction(3, 1), new Fraction(1, totalOutcomes)),
  },

  multiRoundsWithoutTie,
  multiRoundsWithTie: multiRoundsWithTie as CrapsMultiRounds<CrapsWinTie>,
};
