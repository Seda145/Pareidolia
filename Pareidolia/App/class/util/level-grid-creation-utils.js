/*****
** 
*****/
class LevelGridCreationUtils {
    static hasGridCoordHorizontalNeighbor(inGrid, inX, inY, inDirection) {
        if (inDirection == EHorizontalDirection2D.up) {
            return LevelGridCreationUtils.hasGridSpace(inGrid, inX, inY - 1);
        }
        else if (inDirection == EHorizontalDirection2D.right) {
            return LevelGridCreationUtils.hasNeighAt(inGrid, inX + 1, inY);
        }
        else if (inDirection == EHorizontalDirection2D.down) {
            return LevelGridCreationUtils.hasNeighAt(inGrid, inX, inY + 1);
        }
        else if (inDirection == EHorizontalDirection2D.left) {
            return LevelGridCreationUtils.hasNeighAt(inGrid, inX - 1, inY);
        }

        return false;
    }

    static hasGridCoordAnyHorizontalNeighbor(inGrid, inX, inY) {
        return LevelGridCreationUtils.hasGridCoordHorizontalNeighbor(inGrid, inX, inY, EHorizontalDirection2D.up)
            || LevelGridCreationUtils.hasGridCoordHorizontalNeighbor(inGrid, inX, inY, EHorizontalDirection2D.right)
            || LevelGridCreationUtils.hasGridCoordHorizontalNeighbor(inGrid, inX, inY, EHorizontalDirection2D.down)
            || LevelGridCreationUtils.hasGridCoordHorizontalNeighbor(inGrid, inX, inY, EHorizontalDirection2D.left)
    }

    static hasGridSpace(inGrid, inX, inY) {
        return inGrid.has(CoordKeyUtils.makeKey(inX, inY));
    }

    static addSpaceAroundRoomsRandom(inGrid, inAreaSize, inBSPRooms, inFactor, inAllowTouching) {
        // inGrid:          Set of (combined int) x y keys.
        // inBSPRooms:      Binary space partition rooms.
        // inFactor:        chance between 0 and 1 of space to be added horizontally (conditionally).
        // inGrowOnce:      if true, space is only added when a horizontal neighbor space exists in the original inGrid.
        // inAllowTouching: if true, space is only added if not next to a space on inGrid, unless that space is on the current room.

        // Keep outer edges free.
        // const areaStartX = 1;
        // const areaEndX = inAreaSize - 2;
        // const areaStartY = 1;
        // const areaEndY = inAreaSize - 2;
        const areaStartX = 0;
        const areaEndX = inAreaSize;
        const areaStartY = 0;
        const areaEndY = inAreaSize;

        const newSpaces = new Set();

        for (const roomX of inBSPRooms) {
            // To respect area borders.
            const startX = Math.max(areaStartX, roomX.x - 1);
            const endX = Math.min(areaEndX, roomX.x + roomX.sizeX);
            const startY = Math.max(areaStartY, roomX.y - 1);
            const endY = Math.min(areaEndY, roomX.y + roomX.sizeY);

            for (let y = startY; y <= endY; y++) {
                for (let x = startX; x <= endX; x++) {
                    if (Math.random() > inFactor) {
                        // Only add by random.
                        continue;
                    }
                    if (y != startY && y != endY) {
                        if (x > startX && x < endX) {
                            // Skip parts that are not on the edges but inside rooms.
                            continue;
                        }
                    }

                    const newSpace = CoordKeyUtils.makeKey(x, y);

                    if (inAllowTouching) {
                        // Done.
                        newSpaces.add(newSpace);
                        continue;
                    }

                    const checkTouchDirections = [];
                    if (x == startX) {
                        checkTouchDirections.push(EHorizontalDirection2D.left);
                    }
                    else if (x == endX) {
                        checkTouchDirections.push(EHorizontalDirection2D.right);
                    }
                    if (y == startY) {
                        checkTouchDirections.push(EHorizontalDirection2D.up);
                    }
                    else if (y == endY) {
                        checkTouchDirections.push(EHorizontalDirection2D.down);
                    }

                    const foundTouch = false;
                    for (const directionX of checkTouchDirections) {
                        if (LevelGridCreationUtils.hasGridCoordHorizontalNeighbor(inGrid, x, y, directionX)) {
                            foundTouch = true;
                            break;
                        }
                    }
                    if (foundTouch) {
                        continue;
                    }

                    // Done.
                    newSpaces.add(newSpace);
                }
            }
        }

        for (const newSpaceX of newSpaces) {
            inGrid.add(newSpaceX);
        }
    }

    static growSpaceRandom(inGrid, inAreaSize, inFactor, inGrowOnce) {
        // inGrid:      Set of (combined int) x y keys.
        // inFactor:    chance between 0 and 1 of space to be added horizontally (conditionally).
        // inGrowOnce:  if true, space is only added when a horizontal neighbor space exists in the original inGrid.

        // To respect area borders.
        // Keep outer edges free.
        // const startX = 1;
        // const endX = inAreaSize - 2;
        // const startY = 1;
        // const endY = inAreaSize - 2;
        const startX = 0;
        const endX = inAreaSize;
        const startY = 0;
        const endY = inAreaSize;

        // I add random spaces if horizontally next to an existing space,
        // But I don't allow space to grow further than 1 from the original grid.
        const newSpaces = new Set();

        const addSpace = function (inX, inY) {
            newSpaces.add(CoordKeyUtils.makeKey(inX, inY));
        }

        for (let i = startX; i < endX; i++) {
            for (let k = startY; k < endY; k++) {
                if (Math.random() > inFactor) {
                    // Only add by random.
                    continue;
                }
                if (inGrid.has(CoordKeyUtils.makeKey(i, k))) {
                    // Already got this space.
                    continue;
                }

                if (inGrowOnce) {
                    // inGrowOnce means we only check the original grid for neighbors.
                    if (LevelGridCreationUtils.hasGridCoordAnyHorizontalNeighbor(inGrid, i, k)) {
                        addSpace(i, k);
                    }
                }
                else if (LevelGridCreationUtils.hasGridCoordAnyHorizontalNeighbor(newSpaces, i, k) || LevelGridCreationUtils.hasGridCoordAnyHorizontalNeighbor(inGrid, i, k)) {
                    addSpace(i, k);
                }
            }
        }
        for (const newSpaceX of newSpaces) {
            inGrid.add(newSpaceX);
        }
    }

    static shrinkBSPRooms(inBSPRooms, inShrinkX, inShrinkY) {
        for (const roomX of inBSPRooms) {
            LevelGridCreationUtils.shrinkBSPRoom(roomX, inShrinkX, inShrinkY);
        }

        // console.log("Shrunk bspRooms:");
        // console.log(inBSPRooms);
    }

    static shrinkBSPRoom(inBSPRoom, inShrinkX, inShrinkY) {
        // Ensure minimal room size of x 1 y 1.
        // Ensure shrink arguments are >= 0.
        inBSPRoom.sizeX = Math.max(1, inBSPRoom.sizeX - Math.max(0, inShrinkX));
        inBSPRoom.sizeY = Math.max(1, inBSPRoom.sizeY - Math.max(0, inShrinkY));
    }

    static getBSPRoomsAsGrid(inBSPRooms) {
        const grid = new Set();
        for (const bspRoomX of inBSPRooms) {
            LevelGridCreationUtils.addBSPRoomToGrid(grid, bspRoomX);
        }
        return grid;
    }

    static getBSPRoomAsGrid(inBSPRoom) {
        const grid = new Set();
        LevelGridCreationUtils.addBSPRoomToGrid(grid, inBSPRoom);
        return grid;
    }

    static addBSPRoomsToGrid(inGrid, inBSPRooms) {
        for (const bspRoomX of inBSPRooms) {
            LevelGridCreationUtils.addBSPRoomToGrid(inGrid, bspRoomX);
        }
    }

    static addBSPRoomToGrid(inGrid, inBSPRoom) {
        for (let i = inBSPRoom.x; i < inBSPRoom.x + inBSPRoom.sizeX; i++) {
            for (let k = inBSPRoom.y; k < inBSPRoom.y + inBSPRoom.sizeY; k++) {
                inGrid.add(CoordKeyUtils.makeKey(i, k));
            }
        }
    }

    static getBSPRoomsCenterPoints(inBSPRooms) {
        const roomCenterPoints = new Map();
        for (let i = 0; i < inBSPRooms.length; i++) {
            const roomX = inBSPRooms[i];
            roomCenterPoints.set(i, LevelGridCreationUtils.getBSPRoomCenterPoint(roomX));
        }

        // console.log("roomCenterPoints:");
        // console.log(roomCenterPoints);

        return roomCenterPoints;
    }

    static getBSPRoomCenterPoint(inBSPRoom) {
        const centerX = inBSPRoom.x + (inBSPRoom.sizeX / 2);
        const centerY = inBSPRoom.y + (inBSPRoom.sizeY / 2);
        // Because room centers can be floats, and I'm returning int coord keys, I'm flooring the center points.
        return { x: Math.floor(centerX), y: Math.floor(centerY) };
    }

    static getHallwaysAsGrid(inMSTIndexes, inRoomCenterPoints) {
        const grid = new Set();
        LevelGridCreationUtils.addAStarHallwaysToGrid(grid, inMSTIndexes, inRoomCenterPoints);
        return grid;
    }

    static addAStarHallwaysToGrid(inGrid, inMSTIndexes, inRoomCenterPoints) {
        // inGrid:  Set of (combined int) x y keys.

        for (const mstIndexX of inMSTIndexes) {
            const pointA = inRoomCenterPoints.get(mstIndexX.x);
            const pointB = inRoomCenterPoints.get(mstIndexX.y);

            const pointAKey = CoordKeyUtils.makeKey(pointA.x, pointA.y);
            const pointBKey = CoordKeyUtils.makeKey(pointB.x, pointB.y);

            const route = AStarUtils.getRouteToXY(null, pointAKey, pointBKey, EAStarHeuristicMode.euclidian);
            for (const routeSpaceKey of route) {
                inGrid.add(routeSpaceKey);
            }

            // AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testAStar, grid: inGrid, route: route, start: pointAKey, end: pointBKey });
        }
    }

    static calculateInnerWalls(inGrid) {
        // inGrid:  Set of (combined int) x y keys.
        // Return:  walls of coord key (combined x y int) to value direction (0: up, 1: right, 2: down, 3: left)

        const walls = new Map();

        for (const coordX of inGrid) {
            const coordObj = CoordKeyUtils.readKey(coordX);

            const spaceWalls = [];
            const addConditional = function (inDirection) {
                if (!LevelGridCreationUtils.hasGridCoordHorizontalNeighbor(inGrid, coordObj.x, coordObj.y, inDirection)) {
                    spaceWalls.push(inDirection);
                }
            };

            addConditional(EHorizontalDirection2D.up);
            addConditional(EHorizontalDirection2D.right);
            addConditional(EHorizontalDirection2D.down);
            addConditional(EHorizontalDirection2D.left);

            walls.set(coordX, spaceWalls);
        }

        // console.log(walls);

        // To visualize
        // if (inDebugCanvas != null) {
        //     for (const [keyX, directionsX] of walls.entries()) {
        //         for (const directionX of directionsX) {
        //             let imageX = (
        //                 directionX == EHorizontalDirection2D.up ? 'debug_wall_up.png' :
        //                 directionX == EHorizontalDirection2D.right ? 'debug_wall_right.png' :
        //                 directionX == EHorizontalDirection2D.down ? 'debug_wall_down.png' :
        //                 directionX == EHorizontalDirection2D.left ? 'debug_wall_left.png' :
        //                 ''
        //             );
        //             imageX = PathUtils.getGameImage(imageX);

        //             const coordObj = CoordKeyUtils.readKey(keyX);
        //             LevelGridCreationUtils.displayOnCanvasAsImage(inDebugCanvas, imageX, coordObj.x, coordObj.y);
        //         }
        //     }
        // }

        return walls;
    }

    static calculateOuterWalls(inGrid) {
        const walls = new Set();

        for (const coordX of inGrid) {
            const coordObj = CoordKeyUtils.readKey(coordX);
            for (let i = -1; i < 2; i++ ) {
                for (let k = -1; k < 2; k++) {
                    if (i == 0 && k == 0) {
                        // Skip self (grid position)
                        continue;
                    }

                    if (!CoordKeyUtils.canMakeKey(coordObj.x + i, coordObj.y + k)) {
                        console.warn("Could not create outer wall key: out of coord key bounds.");
                        continue;
                    }

                    // Check octagonal neighbor.
                    // Octagonal instead of horizontal allows navigators to do a diagonal check on the grid.
                    const neighKey = CoordKeyUtils.makeKey(coordObj.x + i, coordObj.y + k);
                    if (!inGrid.has(neighKey)) {
                        walls.add(neighKey);
                    }
                }
            }
        }

        return walls;
    }
}