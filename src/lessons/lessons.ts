export interface Step {
  fen: string
  /** English notation. The user plays the first move, then the sides alternate. */
  moves: string
  /**
   * What else counts, besides `moves`:
   * - check, mate: any move that gives check or mate
   * - any: every legal move
   */
  accept?: 'check' | 'mate' | 'any'
  /** Circle the square to move to. Used while the user is learning how pieces move. */
  showTarget?: boolean
}

export interface Lesson {
  id: string
  group: 'pieces' | 'rules' | 'tactics'
  steps: Step[]
}

// Texts are in texts.en.json and texts.sk.json, with one entry per step.
// Ids are saved in the user's progress, so do not rename them.
export const lessons: Lesson[] = [
  {
    id: 'rook',
    group: 'pieces',
    steps: [
      { fen: '6k1/8/8/8/8/8/8/R5K1 w - - 0 1', moves: 'Ra7', showTarget: true },
      { fen: '6k1/8/8/8/R7/8/8/6K1 w - - 0 1', moves: 'Re4', showTarget: true },
      { fen: '6k1/8/8/3n4/8/8/8/3R2K1 w - - 0 1', moves: 'Rxd5' },
      { fen: '6k1/8/r7/8/8/P6K/8/R4n2 w - - 0 1', moves: 'Rxf1' },
    ],
  },
  {
    id: 'bishop',
    group: 'pieces',
    steps: [
      { fen: '6k1/8/8/8/8/8/8/2B3K1 w - - 0 1', moves: 'Bg5', showTarget: true },
      { fen: '6k1/8/8/8/1n6/8/3B4/6K1 w - - 0 1', moves: 'Bxb4' },
      { fen: '6k1/8/8/8/8/r7/8/2B2BK1 w - - 0 1', moves: 'Bxa3' },
    ],
  },
  {
    id: 'queen',
    group: 'pieces',
    steps: [
      { fen: '6k1/8/8/8/8/8/8/3Q2K1 w - - 0 1', moves: 'Qd6', showTarget: true },
      { fen: '6k1/8/8/8/8/8/8/3Q2K1 w - - 0 1', moves: 'Qh5', showTarget: true },
      { fen: '6k1/5p2/4p3/3n4/8/1r6/8/3Q2K1 w - - 0 1', moves: 'Qxb3' },
    ],
  },
  {
    id: 'knight',
    group: 'pieces',
    steps: [
      { fen: '6k1/8/8/8/8/8/8/1N4K1 w - - 0 1', moves: 'Nc3', showTarget: true },
      { fen: '6k1/8/8/8/8/PPP5/RNB5/6K1 w - - 0 1', moves: 'Nc4', showTarget: true },
      { fen: '6k1/8/4b3/2r5/4N3/8/8/6K1 w - - 0 1', moves: 'Nxc5' },
    ],
  },
  {
    id: 'king',
    group: 'pieces',
    steps: [
      { fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1', moves: 'Ke2', showTarget: true },
      { fen: '7k/8/8/8/3K4/8/8/8 w - - 0 1', moves: 'Kc5', showTarget: true },
      { fen: '7k/8/8/1p6/2nKn3/8/8/8 w - - 0 1', moves: 'Kxe4' },
    ],
  },
  {
    id: 'pawn',
    group: 'pieces',
    steps: [
      { fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', moves: 'e4', showTarget: true },
      { fen: '4k3/8/8/8/4P3/8/8/4K3 w - - 0 1', moves: 'e5', showTarget: true },
      { fen: '4k3/8/8/3np3/4P3/8/8/4K3 w - - 0 1', moves: 'exd5' },
    ],
  },
  {
    id: 'check',
    group: 'rules',
    steps: [
      { fen: '4k3/8/8/8/8/8/8/R5K1 w - - 0 1', moves: 'Ra8+', accept: 'check' },
      { fen: '4k3/8/8/8/8/8/8/3B2K1 w - - 0 1', moves: 'Ba4+', accept: 'check' },
      { fen: '4k3/8/8/8/4N3/8/8/6K1 w - - 0 1', moves: 'Nd6+', accept: 'check' },
    ],
  },
  {
    id: 'escape',
    group: 'rules',
    steps: [
      { fen: '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', moves: 'Kd2', accept: 'any' },
      { fen: 'k3r3/8/8/8/8/8/3P1P2/3RKB2 w - - 0 1', moves: 'Be2' },
      { fen: 'k7/8/8/8/1b6/3N4/5P2/3QKR2 w - - 0 1', moves: 'Nxb4' },
    ],
  },
  {
    id: 'mate',
    group: 'rules',
    steps: [
      { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', moves: 'Rd8#', accept: 'mate' },
      { fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', moves: 'Rb8#', accept: 'mate' },
      {
        fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
        moves: 'Qxf7#',
        accept: 'mate',
      },
    ],
  },
  {
    id: 'stalemate',
    group: 'rules',
    steps: [
      { fen: 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', moves: 'Qc8#', accept: 'mate' },
      { fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', moves: 'Qg7#', accept: 'mate' },
    ],
  },
  {
    id: 'castling',
    group: 'rules',
    steps: [
      { fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', moves: 'O-O' },
      { fen: '4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1', moves: 'O-O-O' },
      { fen: '4kr2/8/8/8/8/8/PPP3PP/R3K2R w KQ - 0 1', moves: 'O-O-O' },
    ],
  },
  {
    id: 'en-passant',
    group: 'rules',
    steps: [
      { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', moves: 'exd6' },
      { fen: '4k3/3p4/8/8/4P3/8/8/4K3 w - - 0 1', moves: 'e5 d5 exd6' },
    ],
  },
  {
    id: 'promotion',
    group: 'rules',
    steps: [
      { fen: '8/4P3/8/8/k7/8/8/4K3 w - - 0 1', moves: 'e8=Q+' },
      { fen: '3r4/4P1k1/8/8/8/8/8/4K3 w - - 0 1', moves: 'exd8=Q' },
      { fen: '8/2q1P1k1/8/8/8/8/8/6K1 w - - 0 1', moves: 'e8=N+ Kf7 Nxc7' },
    ],
  },
  {
    id: 'values',
    group: 'tactics',
    steps: [
      { fen: '6k1/1p6/2b5/5q2/3N4/8/8/6K1 w - - 0 1', moves: 'Nxf5' },
      { fen: '6k1/1p3ppp/2p5/8/2R1n3/8/5PPP/6K1 w - - 0 1', moves: 'Rxe4' },
      { fen: '6k1/1p6/2r5/8/3N4/8/5PPP/6K1 w - - 0 1', moves: 'Nxc6' },
    ],
  },
  {
    id: 'fork',
    group: 'tactics',
    steps: [
      { fen: '2r1k3/8/8/1N6/8/8/5PPP/6K1 w - - 0 1', moves: 'Nd6+ Ke7 Nxc8+' },
      { fen: '6k1/8/2n1r3/8/3P4/7P/5PP1/6K1 w - - 0 1', moves: 'd5 Re7 dxc6' },
      { fen: 'r5k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1', moves: 'Qd5+ Kh8 Qxa8#' },
    ],
  },
  {
    id: 'pin',
    group: 'tactics',
    steps: [
      { fen: '4k3/8/8/4n3/8/8/5PPP/R5K1 w - - 0 1', moves: 'Re1' },
      { fen: '4k3/1p6/2n5/1B6/3P4/8/5PPP/6K1 w - - 0 1', moves: 'd5' },
      { fen: '4k3/3q4/8/8/P7/8/4BPPP/6K1 w - - 0 1', moves: 'Bb5 Kd8 Bxd7' },
    ],
  },
]
