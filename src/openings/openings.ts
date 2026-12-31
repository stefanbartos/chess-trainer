import type { Color } from 'chessops/types'

export interface OpeningLine {
  id: string
  /** English notation, starting with White's first move. */
  moves: string
}

export interface Opening {
  id: string
  /** The side the user plays. */
  side: Color
  lines: OpeningLine[]
}

// Names and explanations are in texts.en.json and texts.sk.json.
// Within one opening, the user must never need two different moves in the same position.
// Line ids are saved in the user's progress, so do not rename them.
export const openings: Opening[] = [
  {
    id: 'italian',
    side: 'white',
    lines: [
      { id: 'quiet', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O' },
      { id: 'two-knights', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3' },
    ],
  },
  {
    id: 'ruy-lopez',
    side: 'white',
    lines: [
      { id: 'closed', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3' },
      { id: 'berlin', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O' },
    ],
  },
  {
    id: 'scotch',
    side: 'white',
    lines: [
      { id: 'classical', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4' },
      {
        id: 'four-knights',
        moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O',
      },
    ],
  },
  {
    id: 'queens-gambit',
    side: 'white',
    lines: [
      { id: 'declined', moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3' },
      { id: 'accepted', moves: 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O' },
      { id: 'slav', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3' },
    ],
  },
  {
    id: 'london',
    side: 'white',
    lines: [
      { id: 'main', moves: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3' },
      { id: 'fianchetto', moves: 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3' },
    ],
  },
  {
    id: 'sicilian',
    side: 'black',
    lines: [
      { id: 'dragon', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O' },
      { id: 'alapin', moves: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6' },
    ],
  },
  {
    id: 'french',
    side: 'black',
    lines: [
      { id: 'advance', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6' },
      { id: 'classical', moves: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7' },
      { id: 'exchange', moves: 'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O' },
    ],
  },
  {
    id: 'caro-kann',
    side: 'black',
    lines: [
      { id: 'classical', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7' },
      { id: 'advance', moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5' },
      { id: 'exchange', moves: 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6' },
    ],
  },
  {
    id: 'scandinavian',
    side: 'black',
    lines: [
      { id: 'main', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5' },
      { id: 'quiet', moves: 'e4 d5 exd5 Qxd5 Nf3 Nf6 d4 Bg4 Be2 Nc6' },
    ],
  },
  {
    id: 'kings-indian',
    side: 'black',
    lines: [
      {
        id: 'classical',
        moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7',
      },
      { id: 'saemisch', moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5' },
    ],
  },
]
