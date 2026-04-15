import Fraction from "fraction.js";
import { Case, type FixedArray } from "./common";

export interface SicboResult {
  /**
   * Big, Small, Odd, Even
   */
  mainBet: Case;

  single: FixedArray<Case, 3>;
  specifiedTriple: Case;
  anyTriple: Case;
  sum: FixedArray<Case, 7>;
  specifiedAab: Case;
  specifiedAbc: Case;
  specifiedAb: Case;
  specifiedDouble: Case;
  threeOfSpecifiedAbcd: Case;
}

const pAnyTriple = new Fraction(1, 36);
const totalOutcomes = 6 * 6 * 6;

export const SICBO_RESULT: SicboResult = {
  mainBet: new Case(new Fraction(2, 1), new Fraction(35, 72)),
  single: [
    new Case(new Fraction(2, 1), new Fraction(5 * 5 * 3, totalOutcomes)),
    new Case(new Fraction(3, 1), new Fraction(5 * 3, totalOutcomes)),
    new Case(new Fraction(4, 1), new Fraction(1, totalOutcomes)),
  ],
  specifiedTriple: new Case(
    new Fraction(151, 1),
    new Fraction(1, totalOutcomes),
  ),
  anyTriple: new Case(new Fraction(25, 1), pAnyTriple),
  sum: [
    Case.fromPayout(50), // 4
    Case.fromPayout(18), // 5
    Case.fromPayout(14), // 6
    Case.fromPayout(12), // 7
    Case.fromPayout(8), // 8
    Case.fromPayout(6), // 9
    Case.fromPayout(6), // 10
  ],
  specifiedAab: new Case(new Fraction(51, 1), new Fraction(3, totalOutcomes)),
  specifiedAbc: new Case(new Fraction(31, 1), new Fraction(6, totalOutcomes)),
  specifiedAb: new Case(
    new Fraction(6, 1),
    new Fraction(4 * 6 + 3 * 2, totalOutcomes),
  ),
  specifiedDouble: new Case(
    new Fraction(9, 1),
    new Fraction(5 * 3 + 1, totalOutcomes),
  ),
  threeOfSpecifiedAbcd: new Case(
    new Fraction(8, 1),
    new Fraction(6 * 4, totalOutcomes),
  ),
};

const sumOutcomes = new Array(7).fill(0);
for (let i = 1; i <= 6; i++) {
  for (let j = 1; j <= 6; j++) {
    if (i + j >= 10) {
      continue;
    }
    for (let k = 1; k <= 6; k++) {
      const sum = i + j + k;
      if (sum > 10 || sum < 4) {
        continue;
      }
      sumOutcomes[sum - 4]++;
    }
  }
}

for (let i = 0; i < 7; i++) {
  SICBO_RESULT.sum[i].setWinRate(sumOutcomes[i], totalOutcomes);
}
