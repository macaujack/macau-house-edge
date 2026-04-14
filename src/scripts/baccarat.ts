import { Case } from "./common";

export interface BaccaratResultItem {
  player: BaccaratPlayer;
  banker_trad: BaccaratBankerTrad;
  banker_no_comm: BaccaratBankerNoComm;
  tie: Case;
  pair: Case;
  luckySix2: Case;
  luckySix3: Case;
  luckySix: BaccaratLuckySix;
  luckySeven2: Case;
  luckySeven3: Case;
  luckySeven: BaccaratLuckySeven;
  superLuckySeven: BaccaratSuperLuckySeven;
}

export interface BaccaratPlayer {
  player: Case;
  tie: Case;
}

export interface BaccaratBankerTrad {
  banker: Case;
  tie: Case;
}

export interface BaccaratBankerNoComm {
  six: Case;
  others: Case;
  tie: Case;
}

export interface BaccaratLuckySix {
  two: Case;
  three: Case;
}

export interface BaccaratLuckySeven {
  two: Case;
  three: Case;
}

export interface BaccaratSuperLuckySeven {
  four: Case;
  five: Case;
  six: Case;
}

export const BACCARAT_RESULTS: Record<number, BaccaratResultItem> = {};
export const MIN_DECKS = 4;
export const MAX_DECKS = 10;

const BCR_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 0, 0];
const BANKER_RULES = [
  /*
   0  1  2  3  4  5  6  7  8  9
   */
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 0
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 1
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 2
  [1, 1, 1, 1, 1, 1, 1, 1, 0, 1], // 3
  [0, 0, 1, 1, 1, 1, 1, 1, 0, 0], // 4
  [0, 0, 0, 0, 1, 1, 1, 1, 0, 0], // 5
  [0, 0, 0, 0, 0, 0, 1, 1, 0, 0], // 6
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 7
];

const calcClassicalOutcomes = (decks: number): bigint[][][][] => {
  if (!Number.isInteger(decks) || decks <= 0) {
    throw new Error("decks must be a positive integer");
  }
  const outcomes: bigint[][][][] = Array.from({ length: 2 }, () =>
    Array.from({ length: 2 }, () =>
      Array.from({ length: 10 }, () => new Array(10).fill(0n)),
    ),
  );

  const cards: number[] = new Array(13).fill(decks * 4);
  const totalCards = BigInt(52 * decks);

  for (let p0 = 0; p0 < 13; p0++) {
    const result0 = BigInt(cards[p0]);
    cards[p0]--;
    for (let b0 = 0; b0 < 13; b0++) {
      const result1 = result0 * BigInt(cards[b0]);
      cards[b0]--;
      for (let p1 = 0; p1 < 13; p1++) {
        const result2 = result1 * BigInt(cards[p1]);
        cards[p1]--;
        for (let b1 = 0; b1 < 13; b1++) {
          const result3 = result2 * BigInt(cards[b1]);
          cards[b1]--;

          // Core logic
          const initialSumPlayer = (BCR_VALUES[p0] + BCR_VALUES[p1]) % 10;
          const initialSumBanker = (BCR_VALUES[b0] + BCR_VALUES[b1]) % 10;

          if (initialSumPlayer >= 8 || initialSumBanker >= 8) {
            outcomes[0][0][initialSumPlayer][initialSumBanker] +=
              result3 * (totalCards - 4n) * (totalCards - 5n);
          } else if (initialSumPlayer >= 6) {
            // Player no third card
            if (initialSumBanker >= 6) {
              outcomes[0][0][initialSumPlayer][initialSumBanker] +=
                result3 * (totalCards - 4n) * (totalCards - 5n);
            } else {
              for (let b2 = 0; b2 < 13; b2++) {
                if (cards[b2] === 0) {
                  continue;
                }
                const result4 = result3 * BigInt(cards[b2]);
                cards[b2]--;
                const sumBanker = (initialSumBanker + BCR_VALUES[b2]) % 10;
                outcomes[0][1][initialSumPlayer][sumBanker] +=
                  result4 * (totalCards - 5n);
                cards[b2]++;
              }
            }
          } else {
            // Player has third card
            for (let p2 = 0; p2 < 13; p2++) {
              if (cards[p2] === 0) {
                continue;
              }
              const result4 = result3 * BigInt(cards[p2]);
              const sumPlayer = (initialSumPlayer + BCR_VALUES[p2]) % 10;

              if (BANKER_RULES[initialSumBanker][BCR_VALUES[p2]] === 0) {
                outcomes[1][0][sumPlayer][initialSumBanker] +=
                  result4 * (totalCards - 5n);
              } else {
                cards[p2]--;
                for (let b2 = 0; b2 < 13; b2++) {
                  if (cards[b2] === 0) {
                    continue;
                  }
                  const result5 = result4 * BigInt(cards[b2]);
                  const sumBanker = (initialSumBanker + BCR_VALUES[b2]) % 10;
                  outcomes[1][1][sumPlayer][sumBanker] += result5;
                }
                cards[p2]++;
              }
            }
          }

          cards[b1]++;
        }
        cards[p1]++;
      }
      cards[b0]++;
    }
    cards[p0]++;
  }

  const expectedTotalOutcomes =
    totalCards *
    (totalCards - 1n) *
    (totalCards - 2n) *
    (totalCards - 3n) *
    (totalCards - 4n) *
    (totalCards - 5n);

  const totalOutcomes = outcomes.flat(4).reduce((acc, cur) => acc + cur, 0n);

  if (totalOutcomes !== expectedTotalOutcomes) {
    throw new Error(
      `totalOutcomes: ${totalOutcomes}, expectedTotalOutcomes: ${expectedTotalOutcomes}`,
    );
  }

  return outcomes;
};

const calcBaccaratResultItem = (decks: number): BaccaratResultItem => {
  const result: BaccaratResultItem = {
    player: {
      player: Case.fromPayout(1),
      tie: Case.fromPayout(0),
    },
    banker_trad: {
      banker: Case.fromFullPayout(20, 19),
      tie: Case.fromPayout(0),
    },
    banker_no_comm: {
      six: Case.fromFullPayout(2, 1),
      others: Case.fromPayout(1),
      tie: Case.fromPayout(0),
    },
    tie: Case.fromPayout(8),
    pair: Case.fromPayout(11),
    luckySix2: Case.fromPayout(22),
    luckySix3: Case.fromPayout(50),
    luckySix: {
      two: Case.fromPayout(12),
      three: Case.fromPayout(20),
    },
    luckySeven2: Case.fromPayout(15),
    luckySeven3: Case.fromPayout(30),
    luckySeven: {
      two: Case.fromPayout(6),
      three: Case.fromPayout(15),
    },
    superLuckySeven: {
      four: Case.fromPayout(30),
      five: Case.fromPayout(40),
      six: Case.fromPayout(100),
    },
  };

  result.pair.setWinRate(4 * decks - 1, 52 * decks - 1);

  const totalCards = BigInt(52 * decks);
  const totalOutcomes =
    totalCards *
    (totalCards - 1n) *
    (totalCards - 2n) *
    (totalCards - 3n) *
    (totalCards - 4n) *
    (totalCards - 5n);
  const outcomes = calcClassicalOutcomes(decks);

  let playerWinOutcomes = 0n;
  let bankerWinOutcomes = 0n;
  let tieOutcomes = 0n;
  let luckySix2Outcomes = 0n;
  let luckySix3Outcomes = 0n;
  let luckySeven2Outcomes = 0n;
  let luckySeven3Outcomes = 0n;
  let superLuckySeven4Outcomes = 0n;
  let superLuckySeven5Outcomes = 0n;
  let superLuckySeven6Outcomes = 0n;

  for (let pthird = 0; pthird < 2; pthird++) {
    for (let bthird = 0; bthird < 2; bthird++) {
      for (let psum = 0; psum < 10; psum++) {
        for (let bsum = 0; bsum < 10; bsum++) {
          const count = outcomes[pthird][bthird][psum][bsum];
          if (psum < bsum) {
            bankerWinOutcomes += count;
            if (bsum === 6) {
              if (bthird === 0) {
                luckySix2Outcomes += count;
              } else {
                luckySix3Outcomes += count;
              }
            }
          } else if (psum > bsum) {
            playerWinOutcomes += count;
            if (psum === 7) {
              if (pthird === 0) {
                luckySeven2Outcomes += count;
              } else {
                luckySeven3Outcomes += count;
              }

              if (bsum === 6) {
                switch (pthird + bthird) {
                  case 0:
                    superLuckySeven4Outcomes += count;
                    break;
                  case 1:
                    superLuckySeven5Outcomes += count;
                    break;
                  case 2:
                    superLuckySeven6Outcomes += count;
                    break;
                  default:
                    throw new Error("Unexpected case");
                }
              }
            }
          } else {
            tieOutcomes += count;
          }
        }
      }
    }
  }

  if (playerWinOutcomes + bankerWinOutcomes + tieOutcomes !== totalOutcomes) {
    throw new Error(
      `player_win_outcomes: ${playerWinOutcomes}, banker_win_outcomes: ${bankerWinOutcomes}, tie_outcomes: ${tieOutcomes}, totalOutcomes: ${totalOutcomes}`,
    );
  }

  result.player.player.setWinRate(playerWinOutcomes, totalOutcomes);
  result.player.tie.setWinRate(tieOutcomes, totalOutcomes);
  result.banker_trad.banker.setWinRate(bankerWinOutcomes, totalOutcomes);
  result.banker_trad.tie.setWinRate(tieOutcomes, totalOutcomes);
  result.banker_no_comm.six.setWinRate(
    luckySix2Outcomes + luckySix3Outcomes,
    totalOutcomes,
  );
  result.banker_no_comm.others.setWinRate(
    bankerWinOutcomes - luckySix2Outcomes - luckySix3Outcomes,
    totalOutcomes,
  );
  result.banker_no_comm.tie.setWinRate(tieOutcomes, totalOutcomes);
  result.tie.setWinRate(tieOutcomes, totalOutcomes);

  result.luckySix2.setWinRate(luckySix2Outcomes, totalOutcomes);
  result.luckySix3.setWinRate(luckySix3Outcomes, totalOutcomes);
  result.luckySix.two.setWinRate(luckySix2Outcomes, totalOutcomes);
  result.luckySix.three.setWinRate(luckySix3Outcomes, totalOutcomes);

  result.luckySeven2.setWinRate(luckySeven2Outcomes, totalOutcomes);
  result.luckySeven3.setWinRate(luckySeven3Outcomes, totalOutcomes);
  result.luckySeven.two.setWinRate(luckySeven2Outcomes, totalOutcomes);
  result.luckySeven.three.setWinRate(luckySeven3Outcomes, totalOutcomes);

  result.superLuckySeven.four.setWinRate(
    superLuckySeven4Outcomes,
    totalOutcomes,
  );
  result.superLuckySeven.five.setWinRate(
    superLuckySeven5Outcomes,
    totalOutcomes,
  );
  result.superLuckySeven.six.setWinRate(
    superLuckySeven6Outcomes,
    totalOutcomes,
  );

  return result;
};

for (let decks = MIN_DECKS; decks <= MAX_DECKS; decks++) {
  BACCARAT_RESULTS[decks] = calcBaccaratResultItem(decks);
}
