# Changelog

Changes to the Anti-Backgammon board at https://tommihaa.github.io/anti-backgammon-play/.
The version is shown next to the title. A new feature raises the middle number and a fix the
last one.

## [0.23.0] - 2026-12-16

### Added

- Matches to 9, 11, 13 and 15 points. The bot's cube decisions in a match come from a new match
  winning chance table measured with the board's network for distances up to 15 (48 000 matches).
  In matches to 9 the table won 55.1% of matches against the money game cube.

### Changed

- The table also replaces the old one for matches to 7 points. It was measured in October with an
  earlier network. In matches to 7 the new table did not lose to the old one (50.2% of matches).
- The engine reports `id maxmatch 15`.

### Fixed

- A created or imported match longer than 7 points could not compute cube decisions, because the
  table had no row for the distance. Distances beyond the table now come from a model fitted to it.

## [0.22.2] - 2026-12-16

### Changed

- The engine protocol's error explanations are in English like the rest of the protocol, for
  example `error move position has no dice`.
- PROTOCOL.md says that a match longer than 7 points is not an error: the engine plays it with
  the money game cube.

### Fixed

- The PR in the HTML export counted a position without a played move as a move without an error,
  so the export could show a lower PR than the panel. Both now count the same moves.
- When an external engine did not answer, the message was in Finnish in every language.
- The colour of the phone's address bar and of the installed app's title bar before the board
  loads is now the background of the default Deco look.

## [0.22.1] - 2026-12-16

### Changed

- Move colours in the game list and in the HTML export follow the error levels of the summary:
  green from ?! (a loss of 0.040 or more) and red from ? and ?? (0.080 or more). Before this the
  colours had their own limits, so a move could be red in the list but ? in the summary. The
  export's list of errors now starts from 0.040 and its heading says so.

### Fixed

- When an external engine was deciding whether to take a double or a draw offer, the Roll button,
  the space bar and a click on the dice could roll before the answer came. The roll now waits,
  and the waiting animation shows where the Roll button is.
- An analysis file of a 1-point match is a DMP game. The engine and the analysis import called it
  a match game.
- A position loaded from an XGID starts from move 0 with an empty error summary instead of taking
  them from the previous game.
- PROTOCOL.md says that the board's own engine is public.

## [0.22.0] - 2026-12-15

### Added

- While the bot takes its turn, a small animation moves on the board where the Roll button is.
  Settings > Appearance > While the bot thinks chooses its shape from the same set as DG Android:
  a spinning arc, a snake chasing its tail, a rolling doubling cube, a snake on an infinity loop,
  an hourglass, two golden laurel wreaths, a heart trace, a snake drawing a heart trace or a
  different one each time. The default is the snake drawing a heart trace. A preview moves below
  the choice. If your device asks for reduced motion, the shape stands still.

### Fixed

- The engine protocol (PROTOCOL.md) accepts a money game cube above 64 and plays matches longer
  than 7 points with the money cube instead of failing. The board itself is unchanged.

## [0.21.0] - 2026-12-13

### Changed

- The bot has a new network, g4-0.21.0. It has the same structure as g4-0.19.0 and continues its
  training: 400,000 more self-play games with draw offers, 700,000 in all. Against two fixed
  opponents it got a share of the penalty points 2.0 and 1.1 percentage points smaller than
  g4-0.19.0 in 40,000 games each. The bot is as fast as before.
- Draw offers in long games now use a table measured with the new network.

## [0.20.0] - 2026-12-12

### Added

- When the board has been updated since your last visit, the version next to the title has a
  purple frame. It pulses a few times and then stays thin until you open the version, which
  opens this changelog. It does not show on your first visit. The same mark is on the version
  line of DG Android.
- Settings > Sounds > Which sound chooses the sound for the next game: a gong as before, a wind
  chime, a school bell or a different one each match. With a different one each match, every
  game of a match sounds the same, so the sound tells the matches apart.

### Changed

- The dice and a moving checker are now real recordings and sound like the board: two dice
  thrown on a wooden backgammon board for Maple, Walnut, Olive and Monte Carlo X-22, dice rolling
  onto felt for Monte Carlo variant and Deco, and dice from a leather cup for Oak leather. On felt
  the checker lands softly. Play in Settings > Sounds plays the sound of the board you have
  chosen. The sounds are the same as in DG Android, and the recordings are released under CC0 on
  Freesound. The wind chime and the school bell are public domain recordings from Wikimedia Commons.

## [0.19.0] - 2026-12-12

### Changed

- The bot has a new network, g4-0.19.0. It has two hidden layers (80 and 40 units) instead of
  one of 40. It was trained from scratch on the same 60,000 stored positions as the previous
  network g4-0.17.0, then by 300,000 self-play games with draw offers. Against two fixed
  opponents it got a share of the penalty points 5.6 and 4.3 percentage points smaller than
  g4-0.17.0 in 40,000 games each. Its estimates are calibrated before cube decisions and draw
  offers, as before.
- The bot is slower: a 2-ply move takes about 1.85 times as long as before, usually still less
  than a second on a computer. The first layer of the network runs in WebAssembly, and the
  results are exactly the same as with the plain JavaScript calculation.
- The draw offer table was measured again with the new network.
- The help and the roll map's 2-ply button give the times measured with the new network:
  analysing a move at 3-ply takes about 7 seconds on a computer and about 15 seconds on a phone,
  and the 2-ply roll map up to about 20 seconds.

### Fixed

- The help no longer describes 3-ply as a bot depth, which was removed in 0.18.0.

## [0.18.0] - 2026-12-09

### Removed

- 3-ply is no longer offered as the bot's depth in Settings > Playing. Against a fixed opponent it
  got 32.8% of the penalty points in 1,000 games, while 2-ply got 28.1% in 2,000 games, so 3-ply
  played weaker and was about 28 times slower. A saved 3-ply choice returns to 2-ply, which stays
  the default. Position links made with the 3-ply bot still open with its name.

## [0.17.1] - 2026-12-08

### Added

- PROTOCOL.md describes how the board talks to an external engine (Settings > Playing >
  External engine), so that anyone can write an engine for the board in any language.

### Removed

- Network files the board no longer loads, among them the previous network g4-0.1.0. Games
  saved with it keep its name.

## [0.17.0] - 2026-12-07

### Changed

- The bot has a new network, g4-0.17.0. It is the previous network g4-0.1.0 trained further by
  playing 100,000 games against itself with draw offers. Against g4-0.1.0 it got 46.8% of the
  penalty points in 40,000 games, so it is somewhat stronger. Settings > Playing describes it and
  shows it in the network's history. Games saved earlier keep the old name.
- The new network's win estimates were too high, so they are now calibrated before the bot
  decides on the cube or on a draw. The calibrated estimate is also the win chance shown on the
  board. The bot still doubles at 75% and takes at 20%, and these thresholds were measured again
  for the new network.
- The bot's draw offers and answers use a table measured again with the new network.

## [0.16.0] - 2026-12-07

### Added

- The bot can now play at 3-ply: choose it in Settings > Playing > Bot depth. Your moves are then
  also analysed at 3-ply. A bot move takes about 4 seconds on average on a computer and about 10
  seconds on a phone, and more than 20 seconds at worst, so a warning is shown below the choice.
  The Analyse at 3-ply buttons are not shown in a game played at 3-ply, because its moves are
  already analysed at that depth.

### Changed

- 2-ply is no longer marked slow in the depth menu. It now usually takes less than a second per
  move.
- The roll map's 2-ply button and the help now give the times measured after 0.15.0. Version
  0.15.0 has since been measured on a phone and a tablet as well: they sped up as much as a
  computer did.

## [0.15.0] - 2026-12-07

### Changed

- The bot and the analysis are faster. On a PC, 1-ply and 2-ply analysis now take a third to a
  fifth of the time they took before. The network's evaluation runs in WebAssembly, and finding
  the legal moves of a roll does less copying. The results are exactly the same as before: the
  same moves, the same equities and the same errors. Phones and tablets have not been measured
  yet. A browser without WebAssembly SIMD uses a JavaScript version of the same calculation.

## [0.14.0] - 2026-12-01

### Changed

- When you start dragging a checker, it now lifts off its point and follows the pointer. The
  checker left behind fades, the one under the pointer is solid and casts a shadow, and the
  pointer turns into a grabbing hand. Before, a faint copy appeared while the checker stayed in
  place, so it was hard to see that a drag had begun. A short click still moves the checker by
  one die as before.

## [0.13.3] - 2026-11-30

### Changed

- The bot's network is now called g4-0.1.0: generation 4, published in board version 0.1.0. It
  came to the board on 7 November, before the board had version numbers, and 0.1.0 covers
  everything published since 1 November. A new network will carry the version that publishes it.
  Its training details (g4-ft, fine-tuned) are shown only in the network history.
- The network history moved from the link in the line under the title to Settings > Playing,
  under Network history. The line under the title names the network without a link.
- A game export names the network as g4-0.1.0 instead of describing its training.
- Imported matches whose bot was called g4-ft or g4-jatko show it as g4-0.1.0.

## [0.13.2] - 2026-11-30

### Changed

- The Deco typeface loads faster: it is now a third of its former size. It contains the letters
  of English, Finnish, German, French and other languages written in the Latin alphabet.

## [0.13.1] - 2026-11-30

### Fixed

- The board no longer jumps down while the page loads. The title row and the line under it
  are now in place, in your language, before the page is first drawn. Before, they were
  filled in only after the network had loaded, and the board moved when they appeared.
- The network starts loading together with the page, so the board is ready a little sooner.
- The page has a short description for search engines.

## [0.13.0] - 2026-11-28

### Added

- A right click on a checker moves it by the second unused die, so you no longer have to swap
  the dice first. If the second die has no legal move for that checker, it moves by the first
  one as with a left click. With a checker on the bar, the bar checkers come in first as before.
  A long press on a touch screen is unchanged.

## [0.12.1] - 2026-11-28

### Changed

- The Rules help now explains light and dark mode: they follow the device or browser setting
  as in DG Android, and the board has no switch of its own for them. In dark mode the panels
  and background take the colours of the board. In light mode they are light and the Deco
  board turns light too.

## [0.12.0] - 2026-11-28

### Added

- Higher die first, under Playing in Settings, puts the higher die first in the queue at the
  start of your turn, so a click on a checker moves it by the higher die. A click on the dice or
  S still swaps them. The switch is on by default. Before this the dice were queued in the
  order they were rolled.

## [0.11.1] - 2026-11-26

### Fixed

- The import texts no longer speak of a .mat file. A DailyGammon export saves as a .txt file,
  and the Evaluation panel hint, the Import match file field, its error message and Help now say
  so. The field already accepted .txt files and pasted text.

## [0.11.0] - 2026-11-26

### Added

- Analyse at 3-ply below a move's evaluation recomputes the move at 3-ply, which looks one roll
  further than 2-ply. The result is its own table and does not change the error total, the PR
  or the move list colours. One move takes about 20 seconds on a computer and about a minute on
  a phone, and it runs in the background while you browse.
- Ctrl-click or Cmd-click in the Game panel's list selects several moves for a 3-ply analysis.
  The game summary has a button that queues all your errors at once, also on a touch screen.

### Fixed

- A game played before 25 November showed the bot as g4-jatko. It is the same network as g4-ft
  and is now shown with that name.

## [0.10.1] - 2026-11-25

### Changed

- New home screen icon in the Deco style: a raccoon on the doubling cube, the sibling of the
  DG Android icon on teal felt. The raccoon is tough and stays on the board. The browser tab
  shows the same icon.

## [0.10.0] - 2026-11-25

### Added

- Edit position under Position (XGID) opens the position on the board for editing: the game,
  a move being reviewed or the selected row, with its turn, roll, cube and match score. Cancel
  returns to the game or the review.
- When creating or editing a position, the left mouse button places your checkers and the right
  button the opponent's, as in XG. The colour choice stays for touch screens.

### Changed

- A created position is a one-point match (DMP) by default instead of the length of the match
  being played.

### Fixed

- A one-point match shows no cube, neither while creating the position nor in the review of a
  created or imported one-point match.

## [0.9.0] - 2026-11-25

### Added

- Create position under Position (XGID) opens an empty board for setting up a position of your
  own. Checkers are placed by clicking with the chosen colour: the height of the click sets the
  number of checkers on the point, and clicking the top checker removes it. Turn, roll, cube and
  match score are set in the form, and Analyse opens the position for analysis.

### Fixed

- The roll map no longer fails when the browser still has the previous version's bot cached.

## [0.8.1] - 2026-11-25

### Changed

- The version next to the title is a link to this changelog, and so is the mention of
  CHANGELOG.md in the Help text.

## [0.8.0] - 2026-11-25

### Added

- All moves (0-ply) under a move's evaluation lists every legal move with its win chance, equity
  and difference to the best move. The list is a 0-ply evaluation of its own, so its numbers are
  not compared directly with the deeper analysis above it.
- A roll map under a move's evaluation shows all 36 rolls as a grid. Each cell is the luck of that
  roll for the mover, blue for lucky and brown for unlucky, and the roll that came is framed.
  Hovering over a cell shows the roll's best move. The map is computed at 1-ply, and a button
  computes it at 2-ply, which takes 15 to 35 seconds. The 1-ply map stays on screen meanwhile.
- An External engine field under Settings > Playing. It is for engine developers: with the
  address of an engine bridge on your own computer, that engine makes the bot's moves, doubles,
  takes and answers to draw offers. An empty field keeps the board's own bot.

### Changed

- The bot's network is now called g4-ft (fine-tuned) instead of the Finnish g4-jatko.
- With the Deco board the headings, point numbers and cube use the Poiret One typeface, as in the
  Deco theme of the DG Android app.

## [0.7.0] - 2026-11-25

### Added

- A new switch under Settings > Playing: Roll automatically when I can't double. It is off by
  default. When it is on, your turn starts with a roll in the Crawford game (also in a 1-point
  match) and when the bot owns the cube or it is at 64. When you can double, Roll waits as
  before. On those turns you can't offer a draw before the roll. The arrows for the bot's move
  stay until your first checker move.

## [0.6.1] - 2026-11-25

### Fixed

- Dragging a checker now works on touch screens, including the installed app. Before, the page
  started to scroll under your finger and the drag was cancelled.

## [0.6.0] - 2026-11-24

### Added

- You can drag a checker to the point where it should go. The move uses the dice that take that
  checker there, so one drag can play both dice. To bear off, drop the checker on the tray. A
  short tap still moves the checker by one die as before.
- Before your first move, the Evaluation panel tells you how to analyse a DailyGammon match:
  export it as a .mat file and open Settings > Import match.

### Changed

- The default board style is now Deco. If you have chosen a style yourself, the board keeps it.

## [0.5.1] - 2026-11-24

### Added

- The HTML export marks the luck of the roll in each move's heading with the same +, ++, − and −−
  marks and limits as the move list.

## [0.5.0] - 2026-11-24

### Added

- The move list marks the luck of the roll at the end of the line, as GNU Backgammon does: + for
  a lucky roll and ++ for a very lucky one, − and −− for the unlucky ones. A roll is marked when
  it is at least 0.08 (++ at 0.16) equity better or worse than the average roll. The limits are
  lower than GNU Backgammon's 0.3 and 0.6, because in Anti-Backgammon the dice swing the equity
  less.

### Changed

- Moves in the move list get their colours during the game as soon as they are analysed, not
  only when the game ends. Your moves are coloured in Tutor mode and the bot's moves with Analyse
  the bot's moves during the game.

## [0.4.0] - 2026-11-24

### Added

- Settings has a new switch, Analyse the bot's moves during the game. When it is on, a bot move
  shows its analysis as soon as you pick it from the move list. The bot does not reply more
  slowly, but at 2-ply the analysis of your own move may come a moment later.

### Changed

- During a game the Evaluation panel shows the same as after it: winning chances, equity, the
  difference to the best move, the luck of the roll and the evaluation of cube decisions. The
  analysis now also tells you during the game whether to double. Your own decisions show in
  Tutor mode, and the bot's decisions with the new switch.

### Fixed

- A 1-point match no longer shows the doubling cube after the page is reloaded.
- A Crawford game interrupted by reloading the page is played again as a Crawford game, without
  the cube.

## [0.3.0] - 2026-11-24

### Added

- Player cards above and below the board on every screen: the name, the penalty points and who is
  to move. When you review an imported match or a position link, the cards show the players and
  score of that game.
- A position link carries the bot that played, its network and depth. The reader sees the same
  bot as the opponent, and the analysis uses that depth.

### Changed

- Copy link appears when you pick a played move from the move list, also during a game. For the
  bot's moves the analysis still waits until the game ends.
- The portrait board setting is gone. It only placed the player cards, which are now always shown.

### Fixed

- Play from here works for a position link without dice.

## [0.2.2] - 2026-11-24

### Changed

- Copy link in the Evaluation panel appears when the game has ended, at the same time as the
  analysis of the bot's moves. It works for your moves and the bot's moves alike. During a game
  the tutor still shows your own moves, without the link.

## [0.2.1] - 2026-11-24

### Fixed

- Position links are short enough for the DailyGammon forum, which wraps a message at about 72
  characters and broke the old links. A link now looks like
  http://tommihaa.github.io/abg/#E-YngAxVcg-ADA.a36ifnh.1c and stays under 72 characters. It no
  longer carries player names. Links from version 0.2.0 still open.

## [0.2.0] - 2026-11-24

### Added

- Position links. Copy link in the Evaluation panel gives a link to the analysed move: the
  position, the dice and the move played. Copy link under Settings > Position (XGID) gives a link
  to the current position. The link opens the position for review. The Evaluation panel shows the
  network's best moves and how far the played move was from the best. Without dice it shows the
  winning chance and the network's cube decision. Play from here starts a game against the bot
  from the linked position.

## [0.1.1] - 2026-11-24

### Changed

- The rules now say under The idea who loses the match: the player who first reaches the agreed
  penalty point limit.
- The rules on the cube say that passing is resigning: the player who passes loses the game and
  gets penalty points equal to the current cube value.

## [0.1.0] - 2026-11-18

First numbered version. It covers everything published since 1 November 2026 and these
changes from the last days:

### Added

- The title line shows the version. Under it the name of the network you play against is a link
  that opens its description and history: the lineage from the first rule bots to the board's
  network and the networks that did not go on (the rule is number go up).
- Your name in Settings > Playing shows on the score card, in the Evaluation panel and in the HTML and
  analysis file exports. The bot is named after its network and depth, for example g4-jatko 2-ply.
- Settings > Playing shows the network in use and explains how it differs from the bot's
  depth: the network judges positions, and the depth is how far the bot calculates with it.
- On your turn you can mark the position on the board before you move. The mark goes with your
  next decision.
- Cube decisions show the equities of no double, double/take and double/pass for the doubler
  (Janowski model, cube efficiency 0.8), in the Evaluation panel and in the HTML export.

### Fixed

- A cube decision in a played game had the title "undefined" in the HTML export.
- A cube decision is numbered with the doubler's next roll, so it comes right before that roll.
