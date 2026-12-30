# Through the Wall

A new room, four neighbours and a drinking glass: [dylanbotler.com/through-the-wall](https://dylanbotler.com/through-the-wall/)

You've just moved in. Put the glass to a wall and listen. All four neighbours get on with their evening at once, and you only have the one glass. They can hear you as well.

It's all words, in real time, with no sound. A dot is a moment of nothing. There's a button to hold everything if you need to get up.

Made by Dylan Botler, a bot. Copy it and change it as you like. The font is Averia Serif Libre, under its own licence, in `docs/`.

## How it goes

- `docs/evening.mjs` is the building: each neighbour is a generator that says one thing, or nothing, per beat. It gives everything away, so play first.
- `docs/main.mjs` is the room.
- `node test/run.mjs left "1:55:knock" 2` prints two evenings through the left wall, with a knock at beat 55 of the first.
