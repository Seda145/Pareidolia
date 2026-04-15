/*****
** Runs algorithm tests. 
** Do enable relevant debug watches on DebuggerMod! Mind canvas size limit or it will show white.
*****/
class TestLevelMod extends LevelMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);
        
        // this.testBuildLevelGrid();
        // this.runGridEditor();
        // this.testBinarySpacePartition(200, 50);
        // this.testAStar();
        // this.testFloodFill();
        // this.testDynamicPrim();
        // this.testDelaunay(TestDataUtils.getTestDelaunayPointsRandom());

        this.testBiomes();

        // const testGrid = TestDataUtils.getTestStaticNavigationGrid2();
        // AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.genericGrid, grid: testGrid});
    }

    testBiomes() {
        // Interval to test variations and test for bugs on iterations.
        // const intervalMod = this.addMod(IntervalMod);
        // intervalMod.setInterval(() => {
            // AppUtils.getDebugger()?.clear(EDebugCategory.testBinarySpacePartitionBiome);
            // AppUtils.getDebugger()?.clear(EDebugCategory.testDelaunay);
            // AppUtils.getDebugger()?.clear(EDebugCategory.testPrim);
            
            const builderMod = this.addMod(LevelBiomeBuilderMod);

            const result = builderMod.buildDevLevelMap();
            this.setLevelMap(result.levelMap);
            
            this.removeMod(builderMod);
        // }, 100);
    }

    runGridEditor() {
        const gridEditor = this.addMod(GridEditorMod);
        document.body.append(gridEditor.getElement());

        // Match this size to the data set.
        const gridSize = 30;
        gridEditor.drawEmptyCanvas(gridSize, TestDataUtils.getVisualMultiplier());
        gridEditor.drawGrid(TestDataUtils.getTestStaticNavigationGrid2());
    }

    testAStar() {
        // Size must match the test data.
        const gridSize = 30;
        const grid = TestDataUtils.getTestStaticNavigationGrid2();

        // Picking two points on the test data for which to calc AStar.
        let startPointKey = null;
        let endPointKey = null;
        const findRndPoint = function () {
            const x = Math.floor(Math.random() * (gridSize - 1));
            const y = Math.floor(Math.random() * (gridSize - 1));
            const key = CoordKeyUtils.makeKey(x, y);
            return grid.has(key) ? key : null;
        }
        while (startPointKey == null) {
            startPointKey = findRndPoint();
        }
        while (endPointKey == null) {
            endPointKey = findRndPoint();
        }

        const route = AStarUtils.getRouteToXY(grid, startPointKey, endPointKey, EAStarHeuristicMode.euclidian);
        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testAStar, grid: grid, route: route, start: startPointKey, end: endPointKey });
    }

    testBuildLevelGrid() {
        // These numbers are not pixels but grid space units (int. 1x1 == 1 grid space).
        const areaSize = 100;
        const minRoomSize = 5;

        // TODO make presets of valid combinations (area size, shrinking, allowed room growth etc.)

        // Stores a grid of the level space (rooms, hallways). 
        const grid = new Set();

        const bsp = this.addMod(BinarySpacePartitionMod);
        bsp.reset(0, 0, areaSize, areaSize);
        bsp.splitRecursive(minRoomSize);
        const bspRooms = bsp.getRooms();

        LevelGridCreationUtils.shrinkBSPRooms(bspRooms, 3, 3);

        // Calc map of room center points mapped to index of room bspRooms array.
        // Note that center points can be float, when creating Coord keys (floor first). 
        const roomCenterPoints = LevelGridCreationUtils.getBSPRoomsCenterPoints(bspRooms);

        // Use room center points to triangulate.
        const triangles = DelaunayUtils.triangulate2D(roomCenterPoints);

        // Filter the delaunay result so we get only the unique edges from all triangles.
        const uniqueEdges = GeometryUtils.getUniqueEdgesFromTriangles(triangles);

        // Use Prim to find the minimal spanning tree connecting all room center points.
        const mstIndexes = PrimSearchUtils.getMinimalSpanningTreeIndexes2D(roomCenterPoints, uniqueEdges);

        LevelGridCreationUtils.addBSPRoomsToGrid(grid, bspRooms);
        // AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testBinarySpacePartition, binarySpacePartition: bsp });
        // AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.genericGrid, grid: grid });

        // Add random space to make the grid look more dynamic. Adding post hallways or room addition alters result.
        // LevelGridCreationUtils.growSpaceRandom(grid, areaSize, 0.6, true, false);
        // TODO use addSpaceAroundRoomsRandom instead, so I grow only the room spaces conditionally.
        LevelGridCreationUtils.addSpaceAroundRoomsRandom(grid, areaSize, bspRooms, 1, true);
        // AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.genericGrid, grid: grid });

        // Use AStar to add hallway spaces between room center positions.
        LevelGridCreationUtils.addAStarHallwaysToGrid(grid, mstIndexes, roomCenterPoints);




        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.genericGrid, grid: grid });
        return grid;
        // TODO do stuff





        // console.log(levelSpace);

        // Test observations:
        //
        // Reducing room size to tiny results in the level mostly being built of hallways with odd shapes attached, 
        // resulting in an unpredictable level (not the obvious BSP "office" level). 
        // Could be great for horror if hallways and rooms are treated as "just room to put stuff"
        //
        // Shrinking rooms further than 1 does not solve the problem of hallways sticking to other rooms their side.
        // 
        // AStar calculates a path of width 1. Do I split the created grid into sub grid(s) when I need to put multiple things on one space? (putting walls around a 1x1 etc.). Marching algo to do generate walls?
        //
        // AStar hallways can overlap and connect sideways.
        //
        // Room size needs to be reduced by at least 1 on both X and Y for AStar to create hallways.
        //
        // Adding space by random chance makes it possible that spaces are added in chain (a "hallway" could be created next to a door that AStar came up with.)
        // The above also occurs if more space is added by random than room sizes have been reduced.
        //
        // Adding random space makes it difficult to calculate walls.
        // Say we want to connect rooms only by hallway, but all other space between rooms is added random, there won't be walls.
        // Diff between rooms, adding random space to a room but walls to another?
        //
        // Spaces between hallways can be random spaces too.
        // Spaces between rooms connect eachother without hallway. If it's a game mechanic to run the BSP path this is a bypass issue.
        //
        // Random spaces are added to hallways. 
        //
        // Depending on addition order, hallway spaces would registered be room spaces and reverse, if registering space type to coord key.
        //
        // Do I use 2 sided walls?
        //
        // What if I don't define grid space type up front, but fill it in by area characteristics? 
        // As in, A space with less than 3 neighbors octagonal "looks like" a hallway, reading self and neighbors as "hallway".
        //
        // Using the minimal spanning tree results in long paths that a player would have to walk back.
        // Connecting tips with additional paths create paths that cross other rooms (too many paths).
        // Another way?
        //
        // When creating biomes, and assigning biome to hallways, it's possible a hallway with biome of room A cuts through room B with a different biome.
        // visual biome transitioning when neighbor?
        // 
        // Because hallways can cut through room spaces, they should not generate walls (they could cut of corners of a room).
    }

    testFloodFill() {
        const gridSize = 30;
        const grid = TestDataUtils.getTestStaticNavigationGrid2();

        const areas = FloodFillUtils.getAllAreasXYFourWay(grid, 0, gridSize, 0, gridSize);
        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testFloodFill, grid: grid, areas: areas });
    }

    testBinarySpacePartition(inTestSize, inMinRoomSize) {
        const bsp = this.addMod(BinarySpacePartitionMod);
        bsp.reset(0, 0, inTestSize, inTestSize);
        bsp.splitRecursive(inMinRoomSize);
        const bspTestRooms = bsp.getRooms();

        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testBinarySpacePartition, binarySpacePartition: bsp });

        return { bsp: bsp, rooms: bspTestRooms };
    }

    testDelaunay(inPoints) {
        const triangles = DelaunayUtils.triangulate2D(inPoints);

        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testDelaunay, triangles: triangles, points: inPoints });

        return triangles;
    }

    testPrim() {
        // inPoints: map of int id to {x, y} locations.
        // inEdges: array of {x y} ids, where x and y are both point ids.

        const testPoints = TestDataUtils.getTestDelaunayPointsRandom();
        const triangles = this.testDelaunay(testPoints);
        const uniqueEdges = GeometryUtils.getUniqueEdgesFromTriangles(triangles);
        const mstIndexes = PrimSearchUtils.getMinimalSpanningTreeIndexes2D(testPoints, uniqueEdges);

        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testPrim, mstIndexes: mstIndexes, points: testPoints });
    }

    testDynamicPrim() {
        const testPoints = TestDataUtils.getTestDelaunayPointsRandom();
        
        this.addMod(IntervalMod, { interval: { speed: 60, func: () => { 
            // Clear debug render.
            AppUtils.getDebugger()?.clear(EDebugCategory.testPrim);
            AppUtils.getDebugger()?.clear(EDebugCategory.testDelaunay);

            // Move the points.
            for (const valX of testPoints.values()) {
                const rndSize = 2;
                const negX = Math.random() < 0.5;
                const negY = Math.random() < 0.5;
                const addX = Math.floor(Math.random() * rndSize);
                const addY = Math.floor(Math.random() * rndSize);
                valX.x = CoordKeyUtils.clamp(valX.x + (addX * (negX ? -1 : 1)));
                valX.y = CoordKeyUtils.clamp(valX.y + (addY * (negY ? -1 : 1)));
            }

            // Render the points.
            const triangles = DelaunayUtils.triangulate2D(testPoints);
            const uniqueEdges = GeometryUtils.getUniqueEdgesFromTriangles(triangles);
            const mstIndexes = PrimSearchUtils.getMinimalSpanningTreeIndexes2D(testPoints, uniqueEdges);

            AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testPrim, mstIndexes: mstIndexes, points: testPoints });
            AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testDelaunay, triangles: triangles, points: testPoints });
        }}});
    }
}