import Fraction from "fraction.js";
import { Case } from "./common";

export interface FanTanWinTie {
  win: Case;
  tie: Case;
}

export interface FanTanResult {
  fan: Case;
  nim: FanTanWinTie;
  kwok: Case;
  nga: FanTanWinTie;
  ssh: Case;
}

export const FAN_TAN_RESULT: FanTanResult = {
  fan: new Case(new Fraction(57, 20), new Fraction(1, 4)),
  nim: {
    win: new Case(new Fraction(19, 10), new Fraction(1, 4)),
    tie: new Case(new Fraction(0, 1), new Fraction(1, 4)),
  },
  kwok: new Case(new Fraction(19, 20), new Fraction(1, 2)),
  nga: {
    win: new Case(new Fraction(19, 40), new Fraction(1, 2)),
    tie: new Case(new Fraction(0, 1), new Fraction(1, 4)),
  },
  ssh: new Case(new Fraction(19, 60), new Fraction(3, 4)),
};
