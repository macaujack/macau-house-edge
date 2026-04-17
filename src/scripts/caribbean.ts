import Fraction from "fraction.js";
import { Case, comb } from "./common";

export interface CaribbeanResult {
  mainBet: CaribbeanMainBet;
}

export interface CaribbeanMainBet {
  royalFlush: Case;
  straightFlush: Case;
  fourOfAKind: Case;
  fullHouse: Case;
  flush: Case;
  straight: Case;
  threeOfAKind: Case;
  twoPair: Case;
  others: Case;
  unqualified: Case;
  tie: Case;
  fold: Case;
  lose: Case;
}

// TODO: Calculate instead of hardcode

const totalOutcomes = comb(52, 6) * 6n * comb(46, 4);

const caribbeanCase = (payout: number, outcomes: number): Case =>
  new Case(new Fraction(payout, 1), new Fraction(outcomes, totalOutcomes));

export const CARIBBEAN_RESULT: CaribbeanResult = {
  mainBet: {
    royalFlush: caribbeanCase(201, 16759740),
    straightFlush: caribbeanCase(101, 156929720),
    fourOfAKind: caribbeanCase(41, 2832435800),
    fullHouse: caribbeanCase(15, 16624475280),
    flush: caribbeanCase(11, 21856990280),
    straight: caribbeanCase(9, 43805516100),
    threeOfAKind: caribbeanCase(7, 234242908320),
    twoPair: caribbeanCase(5, 488012139360),
    others: caribbeanCase(3, 2343248003808),
    unqualified: caribbeanCase(1, 4532514033720),
    tie: caribbeanCase(0, 321623100),
    fold: caribbeanCase(-1, 9523005974460),
    lose: caribbeanCase(-3, 2726592727512),
  },
};
