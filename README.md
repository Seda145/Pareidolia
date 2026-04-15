############ MEDIA: Banner_*******.png

# Readme

## -- Introduction --

(First steps of) my browser game / game engine experiment "Pareidolia". 

I built this to: 
- Implement and test my Web Mods project. 
- Prototype game concepts quickly.
- Compare performance of various techniques in a browser app.

During the first steps of development of Pareidolia, things will change a lot, so a more detailed help / readme page can be made in the future.

---
### -- What do I do with it? -- 
---

Treat this app like a book to study. You launch it and inspect / interact with javascript. Study the code. Discuss it. Try implementing something. There's a license.

This app doesn't visually introduce you. If you are not a programmer, this app is of little interest to you. You might enjoy my other projects (Ferret Tale, Melonade, Heartbeat, (STALKER) Road To The North, etc.).

---
### -- What does it include? -- 
---

The first steps of my game engine, and many TODOs. No amazing graphics (yet), but it's functional. 

Here's a partial feature list:

- Extremely modular environment.
- My Web Mods project (preloader, central registry, automated tracking / cleaning, etc.).
- My website components (as Web Mod) (header, footer, other parts.).
- My reader module of my Ferret Tale project (to show stories / dialogs).
- Central audio controller and track system (also my Ferret Tale module).
- My app settings module (config fields and data system).
- My userdata importer / exporter. (config, otherwise app related).
- Several game specific mechanics.
- Game level building algorithms.
- Binary space partitioner.
- inner wall calculator.
- Auto size partitioner of multi biome level configurations.
- Flood fill.
- Delaunay.
- Prim.
- Debugger.
- Debugger modules (stat, prim, astar, delaunay, level objects, flood, bsp, trace, etc.).
- Editor mods (visual grid editor / exporter etc.).
- Test modes and utilities.
- A Star pathing.
- direct / drunk pathing.
- Mods for relative transformation (to position visual / audio etc.).
- Load screen.
- Game loop (time, ai, navigation, etc.)
- Viewport (Tile / Grid based HTML rendering).
- Combinable camera visibility / rendering modes (draw distance, fov, per room, line traced).
- Camera tracking modes (self / towards pointer / + other additive location effects).
- Line tracing.
- Trace map (game level grid walls).
- Cursor types.
- In-game time system.
- Input routing.
- Character possession (player / AI).
- Movement navigator.
- Grid based collision / free character movement.

---
### What can be made with Pareidolia?
---

With Pareidolia's current features:

- 2D games made 99% with javascript. Generated HTML elements are used for rendering tiles and other objects. CSS is avoided. Canvas is used for debugging only. Shaders are currently not used. 
- Especially 2D games using an (integer) grid system for many things.
- Games with a lot of text: story / dialogs, multi choice, unlocking topics. You can write them with my other app Ferret Tale, then import them in Pareidolia.
- Dungeon crawler type world generation, with biome support and optionally linear / conditional progression.


Some of Pareidolia's more specific features are inspired by games I like, and my previous projects.

The current camera visibility / tracking system, and level generation for example, use techniques similar to those found in some other games (Duskers, Teleglitch, Darkwood).

The story / dialog system in Pareidolia is actually the reader module of my other project Ferret Tale (book writing / reading app). I made this to be similar to the dialog system in another project of mine, (STALKER) Road To The North.


In Pareidolia's current state, it can be used as a quickstart for further development. Work needs to be done, but a lot I've done already. It contains common game engine systems to create many things. It is tiny in file size and extremely modular.

---
### How does it perform?
---

I get a stable (capped at) 60FPS during normal operation. This is what I aim for as well. Optimization can still be done in many ways, some would be more specific to match a game developed on Pareidolia. Hardware specific optimization not currently implemented.

There are limits to what the browser can handle. These are also technique, hardware and language specific. Many games can be made for it just fine. Close monitoring of FPS and overall performance is required when implementing new ideas, to identify browser specific reasons if FPS dives. My DebuggerMod (stat watch) helps with that.

---
### Starting the app
---

The app is made for modern desktop web browsers, and tested on Chrome browser using Windows OS. English was used during testing. The recommended minimum screen size is 500x500 pixels. Optimal is 1920x1080 pixels. Mouse and keyboard navigation are implemented. Use full screen mode (F11) for the best experience.

Download the app to a location on your desktop.

To start the app, open "/App/app.htm" in your web browser. The app does not use an internet connection. It works just like a website, but offline.


---
### Media:
---

#### My "web" environment, running the front / help / pages for Pareidolia:

############ MEDIA: Preview_Pareidolia_App_Load_Userdata.jpg

############ MEDIA: Preview_Pareidolia_App_Help.jpg

############ MEDIA: Preview_Pareidolia_App_Responsive.jpg

#### Game implementation environment:

############ MEDIA: Preview_Pareidolia_App_Level.gif

My Ferret Tale reader module code is working as well. (Yes, Pareidolia still needs some paint).

############ MEDIA: Preview_Pareidolia_App_Ferret_Tale_Reader.gif

#### Some Pareidolia debug watch modules:

############ MEDIA: Preview_Pareidolia_App_Tracing.gif

############ MEDIA: Preview_Pareidolia_App_Level_GenV4.gif

############ MEDIA: Preview_Pareidolia_App_Level_Biome_Test.jpg

############ MEDIA: Preview_Pareidolia_App_Level_DelaunayPrim.gif

############ MEDIA: Preview_Pareidolia_App_AStar.jpg

############ MEDIA: Preview_Pareidolia_App_FloodFill.jpg

