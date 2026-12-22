# Random HTML games

## Driftline
An original freestyle snowboarding game. Download `driftline.html` and open it in Chrome. It works offline.

| Action | Keyboard |
|---|---|
| Steer / tuck / brake | A D / W / S |
| Charge and pop | Hold and release Space |
| Spin / flip in the air | A D / W S |
| Grabs | U indy, J method, L mute, I nose, K tail |
| Pause | Esc |

Touch and controllers work too. Editable source is in `driftline-src/`. `driftline.html` is the same game with the three.js library and fonts built in.

## Eco Round
A free CS2 case site with pretend coins. Download `eco-round.html` and open it in Chrome. It saves your coins and skins in that browser.

- 36 themed cases (Fire & Ice, Blood Moon, Knife or Nothing and more), plus 12 randomized cases a day with a shuffle button
- Every official CS2 case and map collection, with real contents, wear ranges and the published drop odds
- Case battles against bots, upgrader, roulette, crash, mines and coinflip
- Live bot drops, levels, a free daily case and an inventory
- A demo deposit page. Its payment fields are filled in and locked, and it never charges anything

Skin and case pictures load from Steam's servers, so you need internet to see them. Offline, the game still works with its own drawings.

Coins have no value and skin prices are made up. Fan-made, not linked to Valve, which owns the skin artwork. The item list comes from [CSGO-API](https://github.com/ByMykel/CSGO-API) (MIT).

Editable source is in `eco-round-src/`. After a change, run `python3 eco-round-src/build.py` to rebuild `eco-round.html`.
