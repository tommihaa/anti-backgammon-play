# Anti-Backgammon

Play Anti-Backgammon in the browser against a neural network, with the doubling cube and move
analysis.

**Play:** https://tommihaa.github.io/anti-backgammon-play/

The board works on phones and tablets in portrait and landscape. You can add it to the home
screen as an app, and after the first visit it also works offline. The steps for each browser
are under Rules on the page.

Anti-Backgammon is backgammon where the first to bear off or resign gets penalty points worth
the cube. Board, dice and movement are normal backgammon. There are no gammons. The match is played to seven penalty
points with the Crawford rule, and a game still running after 300 rows is a draw. You can offer a
draw before rolling, and the bot offers one only when the game is stuck. A Crawford game that ends
in a draw is replayed. The full rules are on the page.

After each of your moves the page compares it with the network's best move, using the network's
own evaluation. With Tutor mode on, the Evaluation panel shows the difference to it and the
network's best moves after each of your moves. The bot plays at 0, 1 or 2 ply, and the analysis
uses the same depth. The Game panel lists the moves of the current game and up to 30 finished
games. Picking a row shows the position on the board and its evaluation: for a finished game the
cubeless win chance, the equity and the difference to the best move, for both players' moves and
cube decisions. Under a move's evaluation you can list all legal moves at 0-ply and see a roll map of all 36 rolls, computed at 1-ply or at 2-ply with a button. In a finished game's move list a move that lost more than 0.020 equity is green and
one that lost more than 0.080 is red. You double by clicking the cube, and the game buttons sit on
the board next to your dice. The Results panel shows the match score and the PR of the match and of the game.
Settings and Rules open from the header. Edit layout unlocks the panels so they can be moved, resized and hidden. The page recognises the shape of the screen and keeps
a separate layout for wide landscape, landscape and portrait screens. On a large screen the board
fills the height of the window. The page is in English, Finnish, German and French.
The Rules panel ends with a Ko-fi link (https://ko-fi.com/tommih) for anyone who wants to support the work.

The board follows DG Android: seven board styles, mirroring, a portrait board on narrow screens,
dark mode, sounds and optional playing toggles. With the Deco board the headings use the Poiret One typeface (SIL Open Font License 1.1, `fontit/OFL-PoiretOne.txt`). Positions can be copied and set as XGID. Import
match reads a DailyGammon export (.mat) or an .sgf file with the positions marked in DG Android,
steps through it and lets you play on from any position against the bot.

An external engine can play instead of the board's bot (Settings > Playing > External engine).
The protocol, positions and move notation are described in [PROTOCOL.md](PROTOCOL.md).

The page has no build step and no dependencies. Everything runs in the browser. The game engine, the network and the training are developed in a private repository
with Claude Code. This repository contains only what the page needs.
