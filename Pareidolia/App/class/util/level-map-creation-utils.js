/*****
** 
*****/
class LevelMapCreationUtils {
    static makeMapData(inMap, inKey) {
        let mapData = inMap.get(inKey);
        if (mapData == null) {
            const newData = {};
            inMap.set(inKey, newData);
            return newData;
        }

        return mapData;
    }

    static addBSPRoomsToMap(inMap, inBSPRooms) {
        // Add BSP room id to levelMap spaces for later use (rendering, room filling etc.)
        // This id is just made up (loop index) by looping over rooms as they are now.
        // At this point all the spaces of a room must still be on levelMap.
        for (let i = 0; i < inBSPRooms.length; i++) {
            const roomX = inBSPRooms[i];
            const spaceId = `R${i}`;
            LevelMapCreationUtils.addBSPRoomToMap(inMap, roomX, spaceId);
        }
    }

    static addBSPRoomToMap(inMap, inBSPRoom, inSpaceId) {
        for (let i = inBSPRoom.x; i < inBSPRoom.x + inBSPRoom.sizeX; i++) {
            for (let k = inBSPRoom.y; k < inBSPRoom.y + inBSPRoom.sizeY; k++) {
                // Test, cause rn I want to check if my inMap is overriding itself on coords.
                if (inMap.has(CoordKeyUtils.makeKey(i, k))) {
                    console.error("Map is overriding itself on BSP rooms:");
                    // Seems to happen on the V4 partitioner. Symptom: There is no B partition on the parent.
                    console.error(inBSPRoom);
                }

                const mapData = LevelMapCreationUtils.makeMapData(inMap, CoordKeyUtils.makeKey(i, k));
                mapData.biome = inBSPRoom.biome;
                mapData.spaceId = inSpaceId;
            }
        }
    }
    
    static addAStarHallwaysToMap(inMap, inMSTIndexes, inRoomCenterPoints) {
        // inGrid:  Set of (combined int) x y keys.
        // Important: Huge distances simply aren't supported by Map and memory. Don't use on open spaces.

        for (const mstIndexX of inMSTIndexes) {
            const pointA = inRoomCenterPoints.get(mstIndexX.x);
            const pointB = inRoomCenterPoints.get(mstIndexX.y);

            const pointAKey = CoordKeyUtils.makeKey(pointA.x, pointA.y);
            const pointBKey = CoordKeyUtils.makeKey(pointB.x, pointB.y);

            let curBiome = inMap.get(pointAKey).biome;
            const route = AStarUtils.getRouteToXY(null, pointAKey, pointBKey, EAStarHeuristicMode.euclidian);
            for (const routeSpaceKey of route) {
                const mapData = LevelMapCreationUtils.makeMapData(inMap, routeSpaceKey);
                // Room center points are expected to already be inside inMap, so I can retrieve biome.
                if (mapData.biome != null) {
                    // If biome info already exists, use that. Else the hallway will use its biome to override rooms.
                    // I allow rooms to set the hallway biome even if the hallway no longer overlaps with the room.
                    // This is important, otherwise biome of pointAKey can pop up between rooms of different biomes.
                    curBiome = mapData.biome;
                }
                mapData.biome = curBiome;
            }

            // AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testAStar, grid: inGrid, route: route, start: pointAKey, end: pointBKey });
        }
    }

    static addFastHallwaysToMap(inMap, inMSTIndexes, inRoomCenterPoints, inDirectnessFactor) {
        // Important: Use with open spaces with no obstacles, instead of pathing like AStar.
        // inMSTIndexes:            array of mstIndex objects.
        // inRoomCenterPoints:      map of room index to center point.
        // inDirectnessFactor:      0 to 1 value. 1 goes straight to destination, lower values stray randomly.

        for (let i = 0; i < inMSTIndexes.length; i++) {
            const mstIndexX = inMSTIndexes[i];
            const pointA = inRoomCenterPoints.get(mstIndexX.x);
            const pointB = inRoomCenterPoints.get(mstIndexX.y);

            const pointAKey = CoordKeyUtils.makeKey(pointA.x, pointA.y);
            const pointBKey = CoordKeyUtils.makeKey(pointB.x, pointB.y);

            let curBiome = inMap.get(pointAKey).biome;
            let curX = pointA.x;
            let curY = pointA.y;

            const markSpace = function(inKey) {
                const mapData = LevelMapCreationUtils.makeMapData(inMap, inKey);
                // Room center points are expected to already be inside inMap, so I can retrieve biome.
                if (mapData.biome != null) {
                    // If biome info already exists, use that. Else the hallway will use its biome to override rooms.
                    // I allow rooms to set the hallway biome even if the hallway no longer overlaps with the room.
                    // This is important, otherwise biome of pointAKey can pop up between rooms of different biomes.
                    curBiome = mapData.biome;
                }
                mapData.biome = curBiome;

                if (mapData.spaceId == null) {
                    // spaceId is just a marker to identify what tiles go with what rooms etc.
                    // If the new space does not have a spaceId, mark it as the current hallway.
                    mapData.spaceId = `H${i}`;
                }
            }

            while (curX !== pointB.x || curY !== pointB.y) {
                // Mark current position.
                markSpace(CoordKeyUtils.makeKey(curX, curY));

                // Ideal direction.
                let dX = (pointB.x > curX) ? 1 : (pointB.x < curX) ? -1 : 0;
                let dY = (pointB.y > curY) ? 1 : (pointB.y < curY) ? -1 : 0;

                if (Math.random() > inDirectnessFactor) {
                    // Stray factor (to add some randomness).
                    // Horizontal step combos possible.
                    const stepOptions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
                    const step = stepOptions[Math.floor(Math.random() * 4)];
                    curX = CoordKeyUtils.clamp(curX + step[0]);
                    curY = CoordKeyUtils.clamp(curY + step[1]);
                }
                else {
                    // Else go directly to destination.
                    if (dX !== 0 && dY !== 0) {
                        if (Math.random() > 0.5) {
                            curX += dX;
                        }
                        else {
                            curY += dY;
                        }
                    }
                    else if (dX !== 0) {
                        curX += dX;
                    }
                    else {
                        curY += dY;
                    }
                }
            }
            // Finally mark the destination.
            markSpace(pointBKey);


            // AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testAStar, grid: inGrid, route: route, start: pointAKey, end: pointBKey });
        }
    }
}