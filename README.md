# Saint-Doom

*He sees you when you're striking.*

A dark-humor Christmas first-person shooter for adults, in the style of Doom. Santa's elves have had enough of the hardship, the drinking and the violence. They unionised, cooked a toxic batch of candy canes and fed it to the reindeer. You are Santa. You are not the good guy.

## Play

Any static web server works. There is nothing to build or install.

    npm start        # then open http://localhost:8080

Phone: the left circle turns, the right circle moves (Settings can flip them). Tap either circle to shoot; tap, then hold, to keep shooting while you steer. Swap and Rage are buttons. Works upright and sideways. On the web you can add it to the home screen.
Computer: WASD and mouse, click or Space to fire, Q / E or 1-6 for weapons, R for rage, P to pause.

## What's in it

- Four levels with keys, traps and eight secret stashes. Rudolph and the Nutcracker are the bosses.
- Eight enemies, six weapons, three difficulty levels.
- Drinking heals and adds damage, but the room starts to sway. Kills fill the rage meter.
- Metal versions of public domain carols.

All graphics, sound and music are made in code when the game starts. The only asset files are two open-licence fonts and the icon.

## Code

| File | What it does |
| --- | --- |
| `js/levels.js` | The four levels, as readable build steps |
| `js/text.js` | Every joke, bark and pickup line |
| `js/game.js` | Weapons, enemies, combat, and drawing the scene. Balance numbers are at the top |
| `js/sprites.js`, `js/model.js` | Characters, modelled from simple shapes and turned into pixel art |
| `js/textures.js` | Walls and floors |
| `js/world.js`, `js/render.js` | Level grid, light, collision; WebGL 2 renderer |
| `js/audio.js` | Sound effects and songs |
| `js/input.js`, `js/main.js` | Controls; menus, HUD and saving |

## Tests

    npm test                      # every key, item, enemy and exit can be reached
    node test/bot.mjs 3 1 5       # a bot plays level 3 on normal, five times
