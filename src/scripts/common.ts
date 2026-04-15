import Fraction from "fraction.js";

export type FixedArray<
  T,
  N extends number,
  R extends unknown[] = [],
> = R["length"] extends N ? R : FixedArray<T, N, [T, ...R]>;

const PRECISION = new Fraction(1, 100);

export class Case {
  /**
   * Including the original bet, thus often > 1.
   */
  private _euroOdds: Fraction;
  private _winRate: Fraction;

  constructor(
    euroOdds: Fraction = new Fraction(0),
    winRate: Fraction = new Fraction(0),
  ) {
    this._euroOdds = euroOdds;
    this._winRate = winRate;
  }

  static fromPayout(winShare: number): Case {
    return new Case(new Fraction(winShare + 1, 1));
  }

  static fromFullPayout(stakeShare: number, winShare: number): Case {
    return new Case(new Fraction(stakeShare + winShare, stakeShare));
  }

  comp(rhs: Case): Case {
    const newWinRate = this._winRate.add(rhs._winRate);
    const newEx = this.ex.add(rhs.ex);
    const newEuroOdds = newEx.div(newWinRate);
    return new Case(newEuroOdds, newWinRate);
  }

  setWinRate(numerator: number | bigint, denominator: number | bigint) {
    if (this._winRate.n !== 0n) {
      throw new Error("winRate already set");
    }
    this._winRate = new Fraction(numerator, denominator);
  }

  clone(): Case {
    return new Case(this._euroOdds.clone(), this._winRate.clone());
  }

  get euroOdds(): Fraction {
    return this._euroOdds;
  }

  get winRate(): Fraction {
    return this._winRate;
  }

  get payoutStr(): string {
    const d = this._euroOdds.d;
    const n = this._euroOdds.n - d;
    if (d === 1n) {
      return `1赔${n}`;
    }
    if (d <= 5n) {
      return `${d}赔${n} (1赔${new Fraction(n, d).roundTo(PRECISION).toString(2)})`;
    }
    return `1赔${new Fraction(n, d).roundTo(PRECISION).toString(2)}`;
  }

  get winRateStr(): string {
    return `${this._winRate.mul(100).roundTo(PRECISION).toString(2)}%`;
  }

  get exWinFrequencyStr(): string {
    return this._winRate.inverse().roundTo(PRECISION).toString(2);
  }

  get ex(): Fraction {
    return this._euroOdds.mul(this._winRate);
  }

  get exPnlPerHundredStr(): string {
    return this.ex.sub(1).mul(100).roundTo(PRECISION).toString(2);
  }
}

export interface ResultTableItem {
  name: string;
  cases: CaseItem[];
}

export interface CaseItem {
  name: string;
  case: Case;
}
