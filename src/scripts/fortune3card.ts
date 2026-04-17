import Fraction from "fraction.js";
import { Case, comb, type FixedArray } from "./common";

export interface Fortune3CardResult {
  mainBet: Fortune3CardMainBet;
  pairPlus: Fortune3CardPairPlus;
  sixCards: Fortune3CardsSixCards;
}

export interface Fortune3CardMainBet {
  fold: Case;
  straightFlush: Fortune3CardMainBetDetail;
  threeOfAKind: Fortune3CardMainBetDetail;
  straight: Fortune3CardMainBetDetail;
  others: Fortune3CardMainBetDetail;
}

export interface Fortune3CardMainBetDetail {
  win: Case;
  unqualified: Case;
  tie: Case;
  lose: Case;
}

export interface Fortune3CardPairPlus {
  straightFlush: Case;
  threeOfAKind: Case;
  straight: Case;
  flush: Case;
  pair: Case;
}

export interface Fortune3CardsSixCards {
  royalFlush: Case;
  straightFlush: Case;
  fourOfAKind: Case;
  fullHouse: Case;
  flush: Case;
  straight: Case;
  threeOfAKind: Case;
}

const totalOutcomesMainBet = comb(52, 3) * comb(49, 3);
const totalOutcomesPairPlus = comb(52, 3);
const totalOutcomesSixCards = comb(52, 6);

export const FORTUNE3CARD_RESULT: Fortune3CardResult = {
  mainBet: {
    fold: Case.fromPayout(-1),
    straightFlush: {
      win: Case.fromPayout(7),
      unqualified: Case.fromPayout(6),
      tie: Case.fromPayout(5),
      lose: Case.fromPayout(3),
    },
    threeOfAKind: {
      win: Case.fromPayout(6),
      unqualified: Case.fromPayout(5),
      tie: Case.fromPayout(4),
      lose: Case.fromPayout(2),
    },
    straight: {
      win: Case.fromPayout(3),
      unqualified: Case.fromPayout(2),
      tie: Case.fromPayout(1),
      lose: Case.fromPayout(-1),
    },
    others: {
      win: Case.fromPayout(2),
      unqualified: Case.fromPayout(1),
      tie: Case.fromPayout(0),
      lose: Case.fromPayout(-2),
    },
  },
  pairPlus: {
    straightFlush: new Case(
      new Fraction(40, 1),
      new Fraction(12 * 4, totalOutcomesPairPlus),
    ),
    threeOfAKind: new Case(
      new Fraction(25, 1),
      new Fraction(13 * 4, totalOutcomesPairPlus),
    ),
    straight: new Case(
      new Fraction(5, 1),
      new Fraction(12 * 4 * 4 * 4 - 12 * 4, totalOutcomesPairPlus),
    ),
    flush: new Case(
      new Fraction(4, 1),
      new Fraction(4 * Number(comb(13, 3)) - 12 * 4, totalOutcomesPairPlus),
    ),
    pair: new Case(
      new Fraction(1, 1),
      new Fraction(13 * 6 * 48, totalOutcomesPairPlus),
    ),
  },
  sixCards: {
    royalFlush: new Case(
      new Fraction(500, 1),
      new Fraction(4 * 47, totalOutcomesSixCards),
    ),
    straightFlush: new Case(
      new Fraction(100, 1),
      // When chosen a straight flush of the same suit, with the smallest card
      // being n, the remaining card cannot be n + 5 of the same suit
      new Fraction(9 * 4 * 46, totalOutcomesSixCards),
    ),
    fourOfAKind: new Case(
      new Fraction(50, 1),
      new Fraction(13 * Number(comb(48, 2)), totalOutcomesSixCards),
    ),
    fullHouse: new Case(
      new Fraction(20, 1),
      new Fraction(
        // AAABBC + AAABBB
        4 * 6 * 13 * 12 * 44 + 4 * 4 * Number(comb(13, 2)),
        totalOutcomesSixCards,
      ),
    ),
    flush: new Case(
      new Fraction(15, 1),
      new Fraction(
        // AAAAAB + AAAAAA - straightFlush - royalFlush
        4 * (Number(comb(13, 5)) * 39 + Number(comb(13, 6)) - 47 - 9 * 46),
        totalOutcomesSixCards,
      ),
    ),
    straight: new Case(
      new Fraction(10, 1),
      new Fraction(
        4 ** 5 * (2 * 28 + 8 * 24) + // Only-5 cards straight without pair
          4 ** 4 * 6 * 5 * 10 + // Only-5 cards straight with pair
          4 ** 6 * 9 - // 6 cards straight
          4 * 3 * 5 * (2 * 7 + 8 * 6) - // Only-5 cards straight without pair, also flush, but not straight flush
          4 * 3 * 4 * 9 - // 6 cards straight, also flush, but not straight flush
          4 * 47 - // Royal flush
          9 * 4 * 46, // Straight flush
        totalOutcomesSixCards,
      ),
    ),
    threeOfAKind: new Case(
      new Fraction(7, 1),
      new Fraction(
        13 * 4 * Number(comb(12, 3)) * 4 ** 3,
        totalOutcomesSixCards,
      ),
    ),
  },
};

const cards = new Array(52).fill(1);
let foldOutcomes = 0;
interface Outcome {
  win: number;
  unqualified: number;
  tie: number;
  lose: number;
}
const mainBetOutcomes: Outcome[] = Array.from({ length: 7 }, () => ({
  win: 0,
  unqualified: 0,
  tie: 0,
  lose: 0,
}));

const totalOutcomesDealer = Number(comb(49, 3));

interface CalcDealerOutcomesResult {
  dealerOutcomes: FixedArray<number, 7>;
  dealerStraightFlushOutcomes: FixedArray<number, 48>;
  dealerOnlyStraightOutcomes: FixedArray<number, 12>;
}

const calcDealerOutcomes = (cards: number[]): CalcDealerOutcomesResult => {
  const dealerOutcomes = new Array(7).fill(0) as FixedArray<number, 7>;
  const dealerStraightFlushOutcomes = new Array(48).fill(0) as FixedArray<
    number,
    48
  >;
  const dealerOnlyStraightOutcomes = new Array(12).fill(0) as FixedArray<
    number,
    12
  >;

  const rankCount = new Array(13).fill(0) as number[];
  const suitCount = new Array(4).fill(0) as number[];

  for (let i = 0; i < 52; i++) {
    rankCount[~~(i / 4)] += cards[i];
    suitCount[i % 4] += cards[i];
  }

  // 6: Straight flush
  let unqualifiedStraightFlush = 0;
  for (let d0 = 0; d0 < 48; d0++) {
    if (cards[d0] === 0 || cards[d0 + 4] === 0 || cards[(d0 + 8) % 52] === 0) {
      continue;
    }

    dealerOutcomes[6]++;
    dealerStraightFlushOutcomes[d0] = 1;
    if (d0 >= 4 && d0 < 36) {
      unqualifiedStraightFlush++;
    }
  }

  // 5: Three of a kind
  for (let rank = 0; rank < 13; rank++) {
    const deltaOutcome =
      rankCount[rank] === 4 ? 4 : rankCount[rank] === 3 ? 1 : 0;
    dealerOutcomes[5] += deltaOutcome;
  }

  // 4: Straight
  let unqualifiedStraight = 0;
  for (let rank = 0; rank < 12; rank++) {
    const deltaOutcome =
      rankCount[rank] * rankCount[rank + 1] * rankCount[(rank + 2) % 13];
    dealerOutcomes[4] += deltaOutcome;
    dealerOnlyStraightOutcomes[rank] =
      deltaOutcome -
      dealerStraightFlushOutcomes
        .slice(rank * 4, (rank + 1) * 4)
        .reduce((acc, cur) => acc + cur, 0);
    if (rank >= 1 && rank < 9) {
      unqualifiedStraight += deltaOutcome;
    }
  }
  dealerOutcomes[4] -= dealerOutcomes[6];

  // 3: Flush
  let unqualifiedFlush = 0;
  for (let suit = 0; suit < 4; suit++) {
    dealerOutcomes[3] += Number(comb(suitCount[suit], 3));
    unqualifiedFlush += Number(
      comb(
        suitCount[suit] - cards[suit] - cards[44 + suit] - cards[48 + suit],
        3,
      ),
    );
  }
  dealerOutcomes[3] -= dealerOutcomes[6];

  // 2: Pair
  for (let rank = 0; rank < 13; rank++) {
    dealerOutcomes[2] +=
      ~~((rankCount[rank] * (rankCount[rank] - 1)) / 2) *
      (49 - rankCount[rank]);
  }

  // 0: Unqualified
  const unqualifiedS1 = rankCount
    .slice(1, 11)
    .reduce((acc, cur) => acc + cur, 0);
  const unqualifiedS2 = rankCount
    .slice(1, 11)
    .reduce((acc, cur) => acc + cur * cur, 0);
  const unqualifiedS3 = rankCount
    .slice(1, 11)
    .reduce((acc, cur) => acc + cur * cur * cur, 0);
  const unqualifiedSum = ~~(
    (unqualifiedS1 * unqualifiedS1 * unqualifiedS1 -
      3 * unqualifiedS1 * unqualifiedS2 +
      2 * unqualifiedS3) /
    6
  );
  dealerOutcomes[0] =
    unqualifiedSum -
    (unqualifiedStraight + unqualifiedFlush - unqualifiedStraightFlush);

  // 1: High cards
  if (dealerOutcomes[1] !== 0) {
    throw new Error("dealerOutcomes[1] should be 0 at this point");
  }
  dealerOutcomes[1] =
    totalOutcomesDealer - dealerOutcomes.reduce((acc, cur) => acc + cur);

  return {
    dealerOutcomes,
    dealerStraightFlushOutcomes,
    dealerOnlyStraightOutcomes,
  };
};

const handleDealer = (
  cards: number[],
  r0: number,
  s0: number,
  r1: number,
  s1: number,
  r2: number,
  s2: number,
) => {
  const isStraight =
    (r0 + 1 === r1 && r1 + 1 === r2) || (r0 === 0 && r1 === 11 && r2 === 12);
  const isFlush = s0 === s1 && s1 === s2;

  const BASIC_SCORE_TO_EXTRA_PAYOUT: readonly number[] = [
    0, 0, 0, 0, 1, 4, 5,
  ] as const;

  const playerBasicScore =
    isStraight && isFlush
      ? 6
      : r0 === r1 && r1 === r2
        ? 5
        : isStraight
          ? 4
          : isFlush
            ? 3
            : r0 === r1 || r1 === r2 || r0 === r2
              ? 2
              : 1;

  const {
    dealerOutcomes,
    dealerStraightFlushOutcomes,
    dealerOnlyStraightOutcomes,
  } = calcDealerOutcomes(cards);

  let winOutcomes = dealerOutcomes
    .slice(1, playerBasicScore)
    .reduce((acc, cur) => acc + cur, 0);
  let loseOutcomes = dealerOutcomes
    .slice(playerBasicScore + 1)
    .reduce((acc, cur) => acc + cur, 0);
  let tieOutcomes = 0;
  const unqualifiedOutcomes = dealerOutcomes[0];

  // Calculate the outcomes where player and dealer has the same basic score.
  let deltaWinOutcomes = 0;
  let deltaTieOutcomes = 0;
  let deltaLoseOutcomes = 0;
  switch (playerBasicScore) {
    case 6: {
      // Straight flush
      const mnr = r0 + 1 === r1 ? r0 : r1;
      const win3Limit = Math.max(0, mnr - 2) - (mnr === 11 ? 1 : 0);
      deltaWinOutcomes = 3 * (mnr - win3Limit) + win3Limit * 4;
      deltaTieOutcomes = 3;
      const lose3Limit = Math.min(11, mnr + 2);
      deltaLoseOutcomes =
        3 * (lose3Limit - mnr) + (11 - lose3Limit) * 4 - (mnr === 0 ? 1 : 0);
      break;
    }
    case 5: {
      // Three of a kind
      deltaTieOutcomes = 0;
      deltaWinOutcomes = 4 * ((r0 + 12) % 13);
      deltaLoseOutcomes = 4 * ((13 - r0) % 13);
      break;
    }
    case 4: {
      // Straight
      const mnr = r0 + 1 === r1 ? r0 : r1;
      for (let mns = 0; mns < 12; mns++) {
        if (mns < mnr) {
          deltaWinOutcomes += dealerOnlyStraightOutcomes[mns];
        } else if (mns > mnr) {
          deltaLoseOutcomes += dealerOnlyStraightOutcomes[mns];
        } else {
          deltaTieOutcomes += dealerOnlyStraightOutcomes[mns];
        }
      }
      break;
    }
    case 3: {
      // Flush
      deltaTieOutcomes = 3;
      const newrs = [(r0 + 12) % 13, (r1 + 12) % 13, (r2 + 12) % 13].sort(
        (a, b) => b - a,
      );

      const otherSuitWinOutcomes =
        Number(comb(newrs[0], 3)) +
        Number(comb(newrs[1], 2)) +
        newrs[2] -
        (newrs[0] - 2) -
        (newrs[0] === 12 ? 1 : 0);

      let minusStraightFlush = 0;
      for (let adjustedR = 0; adjustedR < newrs[0] - 2; adjustedR++) {
        minusStraightFlush +=
          dealerStraightFlushOutcomes[((adjustedR + 1) % 13) * 4 + s0];
      }
      const thisSuitWinOutcomes =
        Number(comb(newrs[0] - 2, 3)) - minusStraightFlush;

      deltaWinOutcomes = otherSuitWinOutcomes * 3 + thisSuitWinOutcomes;
      deltaLoseOutcomes =
        dealerOutcomes[3] - deltaWinOutcomes - deltaTieOutcomes;

      break;
    }
    case 2: {
      // Pair
      deltaTieOutcomes = 3;

      const rh_prime = r0 ^ r1 ^ r2;
      const rp_prime = (r0 + r1 + r2 - rh_prime) >> 1;
      const rh = (rh_prime + 12) % 13;
      const rp = (rp_prime + 12) % 13;

      const pairWinOutcomes =
        rh < rp ? (rp - 1) * 6 * 45 + 3 * 46 : rp * 6 * 45;
      const highWinOutcomes = rh < rp ? rh * 4 : (rh - 1) * 4;

      deltaWinOutcomes = pairWinOutcomes + highWinOutcomes;

      deltaLoseOutcomes =
        dealerOutcomes[2] - deltaWinOutcomes - deltaTieOutcomes;

      break;
    }
    case 1: {
      // High cards (dealer must have at least one of Q, K, A)
      const mxr = r0 === 0 ? 0 : r2;
      if (mxr > 0 && mxr < 11) {
        deltaLoseOutcomes = dealerOutcomes[1];
        deltaWinOutcomes = 0;
        deltaTieOutcomes = 0;
        break;
      }

      let theseThreeFlushOutcomes = 0;
      for (let suit = 0; suit < 4; suit++) {
        if (
          cards[r0 * 4 + suit] === 1 &&
          cards[r1 * 4 + suit] === 1 &&
          cards[r2 * 4 + suit] === 1
        ) {
          theseThreeFlushOutcomes++;
        }
      }
      deltaTieOutcomes = 3 ** 3 - theseThreeFlushOutcomes;

      if (mxr === 11) {
        const free2Sum1 = (r1 - 2) * 4 + 3;
        const free2Sum2 = (r1 - 2) * 16 + 9;
        const free2 = ~~((free2Sum1 * free2Sum1 - free2Sum2) / 2);
        const free = 3 * (free2 + 3 * (r0 - 1) * 4);
        let smallFlushesFree2 = 0;
        let smallFlushesFree1 = 0;
        for (let suit = 0; suit < 4; suit++) {
          if (suit === s2) {
            continue;
          }
          const suitCount = suit === s0 ? r1 - 2 : r1 - 1;
          smallFlushesFree2 += Number(comb(suitCount, 2));

          if (suit === s1) {
            continue;
          }
          smallFlushesFree1 += r0 - 1;
        }

        deltaWinOutcomes = free - smallFlushesFree2 - smallFlushesFree1;
        deltaLoseOutcomes =
          dealerOutcomes[1] - deltaWinOutcomes - deltaTieOutcomes;
      } else if (mxr === 12) {
        // Dealer max 11
        const playerLte8Count = (r0 <= 8 ? 1 : 0) + (r1 <= 8 ? 1 : 0);
        const dealerMaxEleven20Sum1 =
          (8 - playerLte8Count) * 4 + playerLte8Count * 3;
        const dealerMaxEleven20Sum2 =
          (8 - playerLte8Count) * 16 + playerLte8Count * 9;
        const dealerMaxEleven20 = ~~(
          (dealerMaxEleven20Sum1 * dealerMaxEleven20Sum1 -
            dealerMaxEleven20Sum2) /
          2
        );
        const player9Or10Count =
          (r0 === 9 || r0 === 10 ? 1 : 0) + (r1 === 9 || r1 === 10 ? 1 : 0);
        const dealerMaxEleven11Sum1 =
          (2 - player9Or10Count) * 4 + player9Or10Count * 3;
        const dealerMaxEleven11 = dealerMaxEleven20Sum1 * dealerMaxEleven11Sum1;

        const suitCount1To8 = [8, 8, 8, 8];
        const suitCount9To10 = [2, 2, 2, 2];
        if (r0 <= 8) {
          suitCount1To8[s0]--;
        } else if (r0 <= 10) {
          suitCount9To10[s0]--;
        }
        if (r1 <= 8) {
          suitCount1To8[s1]--;
        } else {
          suitCount9To10[s1]--;
        }

        let dealerMaxEleven = 0;
        const unavailableElevenSuit = r1 === 11 ? s1 : -1;
        for (let suit = 0; suit < 4; suit++) {
          if (suit === unavailableElevenSuit) {
            continue;
          }

          const flush20Count = Number(comb(suitCount1To8[suit], 2));
          const flush11Count = suitCount1To8[suit] * suitCount9To10[suit];
          dealerMaxEleven +=
            dealerMaxEleven20 - flush20Count + dealerMaxEleven11 - flush11Count;
        }

        // Dealer max 12
        const dealerMaxTwelveFree2Sum1 = (r1 - 2) * 4 + 3;
        const dealerMaxTwelveFree2Sum2 = (r1 - 2) * 16 + 9;
        const dealerMaxTwelveFree2 = ~~(
          (dealerMaxTwelveFree2Sum1 * dealerMaxTwelveFree2Sum1 -
            dealerMaxTwelveFree2Sum2) /
          2
        );
        const dealerMaxTwelveFree =
          3 * (dealerMaxTwelveFree2 + 3 * (r0 - 1) * 4);
        let dealerMaxTwelveSmallFlushesFree2 = 0;
        let dealerMaxTwelveSmallFlushesFree1 = 0;
        for (let suit = 0; suit < 4; suit++) {
          if (suit === s2) {
            continue;
          }
          const suitCount = suit === s0 ? r1 - 2 : r1 - 1;
          dealerMaxTwelveSmallFlushesFree2 += Number(comb(suitCount, 2));

          if (suit === s1) {
            continue;
          }
          dealerMaxTwelveSmallFlushesFree1 += r0 - 1;
        }
        const dealerMaxTwelve =
          dealerMaxTwelveFree -
          dealerMaxTwelveSmallFlushesFree2 -
          dealerMaxTwelveSmallFlushesFree1;

        // Sum up dealer max 11 & 12
        deltaWinOutcomes = dealerMaxEleven + dealerMaxTwelve;
        deltaLoseOutcomes =
          dealerOutcomes[1] - deltaWinOutcomes - deltaTieOutcomes;
      } else {
        // When player's got an Ace, we compute the lose outcomes
        const free02 = (12 - r2) * (11 - r2) * 8;
        const flush02 = Number(comb(12 - r2, 2));
        const outcomes02 = 3 * (free02 - flush02);

        const free11 = (4 * r2 - 2) * ((12 - r2) * 4);
        let flush02Total = 0;
        const suitCountLteR2 = [r2, r2, r2, r2];
        suitCountLteR2[s2]--;
        suitCountLteR2[s1]--;
        for (let suit = 0; suit < 4; suit++) {
          if (suit === s0) {
            continue;
          }
          flush02Total += suitCountLteR2[suit] * (12 - r2);
        }
        const outcomes11 = 3 * free11 - flush02Total;

        const free1 = 3 * (r2 - 1 - r1) * 4;
        const flush1Total = (s0 === s2 ? 3 : 2) * (r2 - 1 - r1);
        const outcomes1 = 3 * free1 - flush1Total;

        // Up to now, there're still ONLY-straight (QKA) outcomes not excluding.
        const largestStraightCount =
          (cards[44] + cards[45] + cards[46] + cards[47]) *
          (cards[48] + cards[49] + cards[50] + cards[51]) *
          (cards[0] + cards[1] + cards[2] + cards[3]);
        let royalFlushCount = 0;
        for (let suit = 0; suit < 4; suit++) {
          if (
            cards[44 + suit] === 1 &&
            cards[48 + suit] === 1 &&
            cards[suit] === 1
          ) {
            royalFlushCount++;
          }
        }

        deltaLoseOutcomes =
          outcomes02 +
          outcomes11 +
          outcomes1 -
          (largestStraightCount - royalFlushCount);
        deltaWinOutcomes =
          dealerOutcomes[1] - deltaLoseOutcomes - deltaTieOutcomes;
      }

      break;
    }
  }

  if (
    deltaWinOutcomes + deltaTieOutcomes + deltaLoseOutcomes !==
    dealerOutcomes[playerBasicScore]
  ) {
    throw new Error(
      "deltaWinOutcomes + deltaTieOutcomes + deltaLoseOutcomes !== dealerOutcomes[playerBasicScore]",
    );
  }
  winOutcomes += deltaWinOutcomes;
  tieOutcomes += deltaTieOutcomes;
  loseOutcomes += deltaLoseOutcomes;

  // Calculate sum of outcomes

  if (
    winOutcomes + loseOutcomes + tieOutcomes + unqualifiedOutcomes !==
    totalOutcomesDealer
  ) {
    throw new Error(
      "winOutcomes + loseOutcomes + tieOutcomes + unqualifiedOutcomes !== totalOutcomesDealer",
    );
  }

  const totalSum =
    winOutcomes * 2 +
    unqualifiedOutcomes -
    loseOutcomes * 2 +
    totalOutcomesDealer * BASIC_SCORE_TO_EXTRA_PAYOUT[playerBasicScore];

  if (totalSum <= -totalOutcomesDealer) {
    foldOutcomes += totalOutcomesDealer;
  } else {
    const mainBetOutcome = mainBetOutcomes[playerBasicScore];
    mainBetOutcome.win += winOutcomes;
    mainBetOutcome.unqualified += unqualifiedOutcomes;
    mainBetOutcome.tie += tieOutcomes;
    mainBetOutcome.lose += loseOutcomes;
  }
};

for (let p0 = 0; p0 < 52; p0++) {
  cards[p0]--;
  const r0 = ~~(p0 / 4);
  const s0 = p0 % 4;
  for (let p1 = p0 + 1; p1 < 52; p1++) {
    cards[p1]--;
    const r1 = ~~(p1 / 4);
    const s1 = p1 % 4;
    for (let p2 = p1 + 1; p2 < 52; p2++) {
      cards[p2]--;
      const r2 = ~~(p2 / 4);
      const s2 = p2 % 4;
      handleDealer(cards, r0, s0, r1, s1, r2, s2);
      cards[p2]++;
    }
    cards[p1]++;
  }
  cards[p0]++;
}

const setMainBetP = (detail: Fortune3CardMainBetDetail, outcome: Outcome) => {
  detail.win.setP(outcome.win, totalOutcomesMainBet);
  detail.unqualified.setP(outcome.unqualified, totalOutcomesMainBet);
  detail.tie.setP(outcome.tie, totalOutcomesMainBet);
  detail.lose.setP(outcome.lose, totalOutcomesMainBet);
};

FORTUNE3CARD_RESULT.mainBet.fold.setP(foldOutcomes, totalOutcomesMainBet);
setMainBetP(FORTUNE3CARD_RESULT.mainBet.straightFlush, mainBetOutcomes[6]);
setMainBetP(FORTUNE3CARD_RESULT.mainBet.threeOfAKind, mainBetOutcomes[5]);
setMainBetP(FORTUNE3CARD_RESULT.mainBet.straight, mainBetOutcomes[4]);
const othersOutcome: Outcome = mainBetOutcomes
  .slice(1, 4)
  .reduce((acc, cur) => ({
    win: acc.win + cur.win,
    unqualified: acc.unqualified + cur.unqualified,
    tie: acc.tie + cur.tie,
    lose: acc.lose + cur.lose,
  }));
setMainBetP(FORTUNE3CARD_RESULT.mainBet.others, othersOutcome);
