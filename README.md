# The Long Arc

[**Play The Long Arc**](https://www.shafikquoraishee.com/games/the-long-arc/) · [Games by Shafik Quoraishee](https://www.shafikquoraishee.com/games/)

Walk from ancient Alexandria to the discovery of DNA’s structure. Explore six galleries, try each experiment and collect the field notes. Use a browser with WebGL 2 enabled.

![An explorer approaching a celestial sphere in Alexandria](Preview.jpg)

## Play

Click the gold diamond or the objective in the lower left to walk to the exhibit and try its experiment. Each discovery opens a portal to the next era. Follow the book icon over the western footbridge to find an optional field note. The journal lets you revisit unlocked galleries. Progress is saved in browser storage when available. Moving the file or switching browsers may start a new save.

| Action | Controls |
| --- | --- |
| Walk | WASD, click a destination or use the touch stick |
| Run | Hold Shift while moving |
| Look around | Drag, swipe or use the arrow keys |
| Zoom | Scroll or use + and − |
| Interact or approach the current objective | E or Space |
| Return to the entrance | R |
| Journal and menu | J and Escape |

The original instrumental score, *The Cartographer’s Light*, was generated with Sound. Music starts on your first interaction and softens while you read. The speaker button mutes all audio. Set Music to zero in the menu to keep just the wind, footsteps and discovery sounds.

Use the menu to choose Auto, Eco or High graphics. Eco targets 30 frames per second with smaller shadows. The game pauses drawing when a museum panel is open or the tab is hidden. The menu’s About panel also contains the journal reset.

## The galleries

Explore the work of Eratosthenes in Alexandria, Ibn al-Haytham in Cairo, Galileo in Padua, and the London galleries of Robert Hooke, Michael Faraday, and Rosalind Franklin and Raymond Gosling. The three London galleries span 287 years. The spaces are imagined museum installations. The instruments are enlarged sculptures, and the interactive diagrams are simplified demonstrations. The lunar positions and diffraction illustration are schematic. The journal credits the historical sources, which are also listed in src/notes.js.

## Development

The editable project uses Three.js and esbuild. Run `npm ci` and `npm run build` to rebuild the GitHub Pages entry point in `docs/index.html` and generate **The Long Arc.html** for offline play. For a portfolio release, copy `docs/index.html` and `docs/score.mp3` into `games/the-long-arc/` in the portfolio repository, keeping the cover image there. GitHub Pages also serves the `docs` folder from `main` at the [original address](https://squoraishee.github.io/the-long-arc/). Only the compact game soundtrack is required in `docs/score.mp3`. The standalone build embeds it.

The renderer generates the landscape, geometry, textures, animation and lighting at runtime and disposes of the previous gallery on every transition. The Three.js license is embedded in the HTML.

With Python Playwright and Google Chrome installed, run `python3 test/tour.py`, `python3 test/mobile.py` and `python3 test/music.py` from this folder. All use disposable browser profiles. The first plays all six experiments, visits the pavilion, reloads the save, changes graphics settings and tests journal travel. The second emulates touch input. The third checks the music, mute control, saved volume and portal continuity.
