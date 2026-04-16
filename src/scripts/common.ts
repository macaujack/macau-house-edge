import Fraction from "fraction.js";

export type FixedArray<
  T,
  N extends number,
  R extends unknown[] = [],
> = R["length"] extends N ? R : FixedArray<T, N, [T, ...R]>;

const PRECISION = new Fraction(1, 100);
const ONE = new Fraction(1, 1);

export class Case {
  private _pnl: Fraction;
  private _p: Fraction;

  constructor(pnl: Fraction = new Fraction(0), p: Fraction = new Fraction(0)) {
    this._pnl = pnl;
    this._p = p;
  }

  static fromPayout(winShare: number, stakeShare: number = 1): Case {
    return new Case(new Fraction(winShare, stakeShare));
  }

  add(rhs: Case): Case {
    const newP = this._p.add(rhs._p);
    const newEx = this.ex.add(rhs.ex);
    const newPnl = newEx.div(newP);
    return new Case(newPnl, newP);
  }

  /**
   * Complete the case, i.e., the remaining probability is assumed to be pnl -1
   */
  complete(): Case {
    if (this.completed) {
      return this.clone();
    }
    const newEx = this.ex.sub(ONE.sub(this._p));
    return new Case(newEx, ONE);
  }

  setP(numerator: number | bigint, denominator: number | bigint) {
    if (this._p.n !== 0n) {
      throw new Error("winRate already set");
    }
    this._p = new Fraction(numerator, denominator);
  }

  clone(): Case {
    return new Case(this._pnl.clone(), this._p.clone());
  }

  get pnl(): Fraction {
    return this._pnl;
  }

  get p(): Fraction {
    return this._p;
  }

  get pnlStr(): string {
    const sign = this.pnl.s > 0 ? "+" : "";
    return sign + this.pnl.roundTo(PRECISION).toString(2);
  }

  get pStr(): string {
    return `${this._p.mul(100).roundTo(PRECISION).toString(2)}%`;
  }

  get exFrequencyStr(): string {
    return this._p.inverse().roundTo(PRECISION).toString(2);
  }

  get ex(): Fraction {
    return this._pnl.mul(this._p);
  }

  get exPnlPerHundredStr(): string {
    return this.ex.mul(100).roundTo(PRECISION).toString(2);
  }

  get completed(): boolean {
    return this._p.gte(ONE);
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
