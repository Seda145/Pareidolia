/*****
** 
*****/
class DevLevel2Mod extends LevelMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // Ingame time manager listens to game loop.
        this.addModProp(TimeMod);

        const builderMod = this.addMod(LevelBiomeBuilderMod);

        const result = builderMod.buildDevLevelMap();
        this.setLevelMap(result.levelMap);

        // Create trace registry.
        this.addModProp(TraceMapMod);
        for (let x = 0; x < result.bsp.sizeX; x++) {
            for (let y = 0; y < result.bsp.sizeY; y++) {
                const spaceKey = CoordKeyUtils.makeKey(x, y);
                if (!result.levelMap.has(spaceKey)) {
                    // It's "nothingness" that I could trace as a wall.
                    // TODO Use it as base class for the other "registries" (visibility, light etc.)?
                    this.traceMapMod.getTraceMap().set(spaceKey, null);
                }
            }
        }

        // TODO come up with some spawn point interesting once level design is further developed.
        // TODO find point which has space available for Pawn size, and when needed other checks to ensure we can spawn there.
        const firstRoom = result.bspRooms[0];
        const getFirstRoomSpawnLoc = function() {
            return {
                x: CoordKeyUtils.getKeyUnitAsAbs(firstRoom.x + Math.floor(Math.random() * firstRoom.sizeX)),
                y: CoordKeyUtils.getKeyUnitAsAbs(firstRoom.y + Math.floor(Math.random() * firstRoom.sizeY))
            }
        }

        {
            // Spawn possessed pawn at level position. 
            const spawnTransform = TransformMod.makeFromLocObj(getFirstRoomSpawnLoc());
            // TODO merge size with Transform? Currently I might only need size for collision and setting up a VisualMod texture, nothing special.
            // The only reason I even have RotZ is for top down pawn rotation. Review if I want to add or remove from Transform system. Just a 2D position vector is what I usually need.
            const pawn = this.addMod(PawnMod, { texture: 'pawn_red.png', spawnTransform: spawnTransform });
            pawn.possessMod.playerPossess();
            
            // Set up viewport camera ref.
            this.viewportMod.setActiveCamera(pawn.cameraMod);
        }

        for (const roomX of result.bspRooms) {
            // Add stuff to all rooms to test with.
            // TODO biome based spawn configs.

            // Reduce spawn chance.
            if (Math.random() > 0.3) {
                continue;
            } 

            const spawnPoint = {
                x: CoordKeyUtils.getKeyUnitAsAbs(roomX.x + Math.floor(Math.random() * roomX.sizeX)),
                y: CoordKeyUtils.getKeyUnitAsAbs(roomX.y + Math.floor(Math.random() * roomX.sizeY))
            };

            // Add an enemy pawn, for testing.
            const spawnTransform = TransformMod.makeFromLocObj(spawnPoint);
            const enemy = this.addMod(PawnMod, { texture: 'pawn_blue.png', spawnTransform: spawnTransform });
            // Possess by ai.
            // TODO ai model injection.
            enemy.possessMod.aiPossess();
        }

        // this.loadStory("Ferret Tale");
    }

    prepareRemoval() {
        this.getLevelMap().clear();

        super.prepareRemoval();
    }
}