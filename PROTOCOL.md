# Engine protocol

The board can let an external engine play instead of its own bot. This file describes how the
board talks to such an engine, so that anyone can write one in any language. The board's own
engine is `createEngine` in `src/protokolla.mjs` in this repository, and it uses the board's
network. It speaks both protocols below. The board's client code is in the same file and in
`src/ui.mjs`. Its command line wrapper, the bridge for the browser and the other networks are
developed in a private repository.

The rules are those of the page (Rules panel). An engine names the rules it plays, and the board
refuses an engine whose rules differ. The current rules version is `anti-backgammon-2026-11`.

## Transport

An engine is a program that reads command lines from standard input and writes answer lines to
standard output, like a UCI chess engine. Every command that expects an answer gets exactly one
final line. Lines starting with `id`, `option` or `info` may come before it.

A web page cannot start a program, so the board reaches the engine over HTTP through a bridge.
The bridge runs on your own computer, starts the engine and passes lines through unchanged:

- The board sends `POST` with one or more command lines as the body.
- The bridge answers with the engine's answer lines as `text/plain`, after the final line of
  every command that expects an answer.
- The bridge must allow cross-origin requests (`Access-Control-Allow-Origin`) and answer the
  browser's private network preflight (`Access-Control-Allow-Private-Network: true`), because the
  board is an https page calling `localhost`.

Enter the bridge address in Settings > Playing > External engine, for example
`http://127.0.0.1:5191/`. An empty field uses the board's own bot. The engine decides the bot's
moves, doubles, takes and draw offers. The analysis of your moves always uses the board's own
network. If the engine does not answer or gives an illegal move, the board's bot decides and the
page says so.

## Positions

A position is an XGID string as in eXtreme Gammon and gnubg:

```
XGID=PPPPPPPPPPPPPPPPPPPPPPPPPP:CV:CP:T:D:S1:S2:CJ:ML:MC
```

The 26 position characters are the lower case player's bar, points 1 to 24 in the upper case
player's numbering and the upper case player's bar. `A` to `O` and `a` to `o` are 1 to 15
checkers, `-` is empty. `CV` is the base 2 logarithm of the cube value, `CP` the cube owner
(1 upper case, -1 lower case, 0 centred), `T` the player on roll (1 upper case, -1 lower case)
and `D` the dice (`00` not rolled, `D` a double offered, otherwise two digits). `S1` and `S2` are
the penalty points of the upper and lower case player, `CJ` is 1 in the Crawford game, `ML` is the
penalty point limit of the match (0 for a money game) and `MC` the logarithm of the cube limit.

The position line also carries the number of half moves played in the game, because a game still
running after 300 rows is a draw and the engine may need the count to recognise a stuck game.
Moves are written in the mover's own numbering, one die at a time, highest starting point first:
`24/18 13/11`, `bar/22`, `6/off`, a hit marked with `*` (`8/2*`). A repeat such as `13/11(2)` is
accepted.

## Protocol abg

The board uses this protocol. The first line `abg` selects it.

| Command | Answer |
|---|---|
| `abg` | `id name ...`, `id author ...`, `id protocol 1`, `id rules ...`, then `abgok` |
| `isready` | `readyok` |
| `newgame` | none. A new game starts and the engine resets its per game state. |
| `setoption name ply value N` | none. The search depth the player chose on the board. |
| `position xgid <XGID> half <n>` | none |
| `move` | `bestmove <move>` or `bestmove none`. The dice are in the XGID. |
| `cube` | before the roll `double`, `draw` or `roll`. With `D` in the XGID the player on roll answers the double: `take` or `pass`. |
| `drawoffer` | `accept` or `decline`. The player who is NOT on roll answers. |
| `eval` | `eval win <p>`, the probability that the player on roll wins the game |
| `quit` | ends the engine |

An unknown or invalid command answers `error <command> <explanation>`, for example
`error move position has no dice`. The explanation is in English. The board sends `newgame`
before the first question of each game, then the depth, the position and the question in one
request.

## Protocol BGAP 1 with an extension

The first line `bgap 1` selects BGAP 1, the protocol of bgbotarena.net
(https://bgbotarena.net/developers/protocol). Plain BGAP has no field for the game variant, so an
Anti-Backgammon engine adds two lines and one option:

| Command | Answer |
|---|---|
| `bgap 1` | `id name ...`, `id version ...`, `id maxmatch 7`, `id variant anti-backgammon`, `id rules ...`, `option` lines, then `bgapok` |
| `isready` | `readyok` |
| `setoption NAME VALUE` | none. Options `plies`, `threads` and `drawoffers` (check, default false). |
| `position XGID=<XGID> [half <n>]` | none. The decider is always X and the turn field 1. |
| `go move` | `move <move>` |
| `go cube` | `double`, `nodouble`, or `draw` when `drawoffers` is true |
| `go take` | `take` or `pass` |
| `go draw` | `accept` or `decline`. X answers and the offering player O is on roll before rolling, so the dice are `00`. |

Scores are penalty points and the match length is the penalty point limit. An engine reports
`id maxmatch 7` if, like the board's engine, its cube decisions are measured only up to a limit
of 7. A longer match is not an error: the engine plays it with the money game cube, because a
judge may time cube decisions in a longer match (the bgbotarena test package uses 9 points). A
judge that does not know the extension never sets `drawoffers`, so it never sees `draw`.
