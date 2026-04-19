<img width="1000" height="300" alt="Banner_Pareidolia_Engine" src="https://github.com/user-attachments/assets/cdd8a92f-275a-4fb2-86ff-1ede43610449" />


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

<img width="1912" height="938" alt="Preview_Pareidolia_App_Load_Userdata" src="https://github.com/user-attachments/assets/cd225604-0e21-4214-8a82-9d5d2c1ed6c9" />


<img width="1913" height="936" alt="Preview_Pareidolia_App_Help" src="https://github.com/user-attachments/assets/0b9940c8-a48f-411d-bec9-c38583b9ea08" />


<img width="635" height="943" alt="Preview_Pareidolia_App_Responsive" src="https://github.com/user-attachments/assets/9cde07ed-b4b5-40af-a9af-a2fad812a4ff" />


#### Game implementation environment:

<img width="446" height="356" alt="Preview_Pareidolia_App_Level" src="https://github.com/user-attachments/assets/be270513-b1e3-4343-a4a8-d710fc238f05" />


My Ferret Tale reader module code is working as well. (Yes, Pareidolia still needs some paint).

<img width="760" height="760" alt="Preview_Pareidolia_App_Ferret_Tale_Reader" src="https://github.com/user-attachments/assets/d6d3485b-f2a9-4cb6-b752-50fe5d67062e" />


#### Some Pareidolia debug watch modules:

<img width="623" height="580" alt="Preview_Pareidolia_App_Tracing" src="https://github.com/user-attachments/assets/f8bc9da0-fb03-4e9a-8bf2-791357791e9f" />


<img width="980" height="889" alt="Preview_Pareidolia_App_Level_GenV4" src="https://github.com/user-attachments/assets/495478dc-7fee-4bf8-b548-6ab00ea5b80e" />


<img width="939" height="903" alt="Preview_Pareidolia_App_Level_Biome_Test" src="https://github.com/user-attachments/assets/6dc56520-2dc6-4938-bb9a-3317b9b4c681" />


<img width="980" height="889" alt="Preview_Pareidolia_App_Level_DelaunayPrim" src="https://github.com/user-attachments/assets/8dc4c959-ac74-4664-af54-62be1c72b592" />


<img width="455" height="422" alt="Preview_Pareidolia_App_AStar" src="https://github.com/user-attachments/assets/42667249-1a07-4edb-b4de-3e7dd06dc70f" />


<img width="454" height="429" alt="Preview_Pareidolia_App_FloodFill" src="https://github.com/user-attachments/assets/4f721376-a8f5-4fff-9f93-9607ea945ed1" />


