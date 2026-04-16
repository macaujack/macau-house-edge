import Fraction from "fraction.js";
import { Case } from "./common";

export const AVAILABLE_ROULETTE_NUMBERS: readonly number[] = [
  1, 2, 3, 4, 6, 9, 12, 18,
] as const;

/**
 * Key represent the number of numbers you bet on.
 */
export const ROULETTE_RESULT: Record<number, Case> = {};

for (const num of AVAILABLE_ROULETTE_NUMBERS) {
  ROULETTE_RESULT[num] = new Case(
    new Fraction(~~(36 / num) - 1, 1),
    new Fraction(num, 37),
  );
}
