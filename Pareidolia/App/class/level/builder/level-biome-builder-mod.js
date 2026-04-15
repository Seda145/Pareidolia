/*****
** Utility which provides valid combinations of grid generation methods as presets.
*****/
class LevelBiomeBuilderMod extends Mod {
    buildDevLevelMap() {
        // The idea is to use binary space partition on a large area,
        // Then assign biomes (visual style generation) to connected rooms.

        const result = {};

        const getBiomeConfig = function(inBiome) {
            let obj = {};
            obj.biome = inBiome;

            // TODO add in additional config props (drunkard pathing factor, sub biomes (room: bedroom) etc.)

            switch (inBiome) {
                // selfSize should act as the minimum size.
                // MinSplits should act as a factor of level size. The total grid size is calculated.
                // Example: I make at least 10 (minSplits) of size 8 of rooms in biome X.
                //
                // For binary space partition, the total max size required for BSP is pe calculated.
                // That also adds a problem (extra space (as large rooms / long hallways) not of selfSize (smaller / larger)). 
                // If I add 3 biomes the size 15, (that makes 45 width 15 height), 
                // The BSP bit of the code later on must deal with that.
                case (ELevelBiome.simpleRooms):
                    obj.selfSize = 4 + Math.floor(Math.random() * 2);
                    obj.minSplits = 3 + Math.floor(Math.random() * 4);
                break;
                case (ELevelBiome.field):
                    obj.selfSize = 1;
                    // obj.minSplits = 10 + Math.floor(Math.random() * 6);
                    obj.minSplits = 10;
                break;
                case (ELevelBiome.forest):
                    obj.selfSize = 2;
                    obj.minSplits = 10 + Math.floor(Math.random() * 7);
                break;
                case (ELevelBiome.cave):
                    obj.selfSize = 4 + Math.floor(Math.random() * 3);
                    obj.minSplits = 5 + Math.floor(Math.random() * 30);
                break;
                case (ELevelBiome.water):
                    obj.selfSize = 10 + Math.floor(Math.random() * 20);
                    obj.minSplits = 0;
                break;
                default:
                    console.error(`Unimplemented biome: ${inBiome}`);
            }

            // checks
            if (obj.selfSize < 1) {
                console.error(`selfSize < 1, which can't be done.`);
            }
            if (obj.minSplits < 0) {
                console.error(`minSplits < 0, which can't be done.`);
            }

            return obj;
        }


        const makeBiomeStruct = function(inBiome) {
            const biomeConfig = getBiomeConfig(inBiome);
            const biomeStruct = {};
            biomeStruct.biome = inBiome;
            biomeStruct.depth = 0;
            biomeStruct.selfSize = biomeConfig.selfSize;
            biomeStruct.minSplits = biomeConfig.minSplits;

            const getTips = function(inBiomeStruct) {
                let tips = [];

                if (inBiomeStruct.partA != null) {
                    tips = tips.concat(getTips(inBiomeStruct.partA));
                    tips = tips.concat(getTips(inBiomeStruct.partB));
                }
                else {
                    tips.push(inBiomeStruct);
                }

                return tips;
            }

            const calcSplitSize = function(inBiomeStruct) {
                if (inBiomeStruct.partA != null) {
                    // Return combined partition size;
                    inBiomeStruct.splitSize = calcSplitSize(inBiomeStruct.partA) + calcSplitSize(inBiomeStruct.partB);
                    return inBiomeStruct.splitSize;
                }
                else {
                    // It's a room with no partitions. We return our own size.
                    inBiomeStruct.splitSize = inBiomeStruct.selfSize;
                    return inBiomeStruct.splitSize;
                }
            }

            const getShallowPartition = function() {
                return getTips(biomeStruct).sort((a, b) => a.depth - b.depth)[0];
            };

            let splitCount = 0;
            const split = function() {
                if (splitCount < biomeConfig.minSplits) {
                    // Continue splitting if desired.
                    splitCount++;

                    // TODO I'm trying a bunch of things to avoid long thin hallways and big room remains right away.
                    // No difference by changing the following. Problem lies in BSP generation (calculating required space).
                    // const parentPartition = splitRandomNestedAorB();
                    const parentPartition = getShallowPartition();
                    // const parentPartition = getSmallPartitionPath();
                    // const parentPartition = getLargePartitionPath();
                    
                    // Parent has no self size, because it splits up entirely.
                    parentPartition.selfSize = 0;

                    parentPartition.partA = { 
                        biome: inBiome, 
                        depth: parentPartition.depth + 1,
                        selfSize: biomeConfig.selfSize
                    };

                    parentPartition.partB = structuredClone(parentPartition.partA);

                    split();
                }
            }
            split();

            // Calculate sizes for the BSP I'm going to do.
            calcSplitSize(biomeStruct);
            // console.log(biomeStruct);

            return biomeStruct;
        }

        // Add biomes
        const biomeCollection = [
            makeBiomeStruct(ELevelBiome.simpleRooms),
            makeBiomeStruct(ELevelBiome.field),
            makeBiomeStruct(ELevelBiome.forest),
            makeBiomeStruct(ELevelBiome.cave),
            makeBiomeStruct(ELevelBiome.water)
        ];

        const getBiomeCollectionSize = function() {
            let size = 0;
            for (const biomeStructX of biomeCollection) {
                size += biomeStructX.splitSize;
            }
            return size;
        }
        const biomeCollectionSize = getBiomeCollectionSize();

        // console.debug(`BSP Size will be: ${biomeCollectionSize}`);
        if (biomeCollectionSize > 4086) {
            // This would be a config error (biomes together are too big), so levelMap might not be able to store every space. 
            // TODO write a config tester which tests for largest possible size before creation.
            // TODO see if I want to improve this (split map into maps), so that I can use the entire 4 miljard of coordkey possibilities. Probably not.
            console.error("BSP result might be too big for the Map container used (4086^2 == near 16.7 mil).");
            return;
        }


        // Run BSP.
        const bsp = this.addMod(BinarySpacePartitionMod);
        bsp.reset(0, 0, biomeCollectionSize, biomeCollectionSize);


        const runBSPV1 = function(inBiomeStruct, inBSPartition) {
            if (inBiomeStruct.partA == null) {
                // Then B should be null. There's nothing to pass on to the BSP.
                return;
            }

            if (!inBSPartition.splitExactA(inBiomeStruct.partA.splitSize)) {
                console.error("Unable to create biome. Failed at BSP split. Incompatible size?");
                return;
            }

            // Now A and B must have been created by the split. 

            // Inject biome information on BSP for debugging / possible later use.
            // TODO review if required for actual use besides debug, or delete.
            inBSPartition.partitionA.biome = inBiomeStruct.partA.biome;
            inBSPartition.partitionB.biome = inBiomeStruct.partB.biome;

            // Try recursion.
            runBSPV1(inBiomeStruct.partA, inBSPartition.partitionA);
            runBSPV1(inBiomeStruct.partB, inBSPartition.partitionB);
        }

        const runBSPV2 = function(inBiomeStruct, inBSPartition) {
            if (inBiomeStruct.partA == null) {
                // Then B should be null. There's nothing to pass on to the BSP.
                return;
            }

            if (!inBSPartition.splitExactA(inBiomeStruct.partA.splitSize)) {
                console.error("Unable to create biome. Failed at BSP split. Incompatible size?");
                return;
            }

            // Now A and B must have been created by the split. 

            // Partitioning V2 (removing problem initially generated long hallways / huge rooms),
            // But destroys a room that we asked for in biomeStruct. Does not fix big last biome room.
            // Does not fix long hallways generated at later moment.
            if (inBiomeStruct.depth == 0) {
                inBSPartition.partitionB.destroy();

                inBSPartition.partitionA.biome = inBiomeStruct.partA.biome;
                runBSPV2(inBiomeStruct.partA, inBSPartition.partitionA);
            }
            else {
                // Inject biome information on BSP for debugging / possible later use.
                // TODO review if required for actual use besides debug, or delete.
                inBSPartition.partitionA.biome = inBiomeStruct.partA.biome;
                inBSPartition.partitionB.biome = inBiomeStruct.partB.biome;
    
                // Try recursion.
                runBSPV2(inBiomeStruct.partA, inBSPartition.partitionA);
                runBSPV2(inBiomeStruct.partB, inBSPartition.partitionB);
            }
        }

        const runBSPV3 = function(inBiomeStruct, inBSPartition) {
            if (inBiomeStruct.partA == null) {
                // Attempt to split anyway, because we might have extra space in the BSP.
                // TODO provide splitSize.
                if (inBSPartition.splitExactA(Math.floor(Math.random() * 10) + inBiomeStruct.splitSize)) {
                    // Now A and B must have been created by the split. (TODO B might be an invalid small size now.).
    
                    // Inject biome information on BSP for debugging / possible later use.
                    // TODO review if required for actual use besides debug, or delete.
                    // TODO provide biome.
                    inBSPartition.partitionA.biome = inBiomeStruct.biome;
                    inBSPartition.partitionB.biome = inBiomeStruct.biome;
        
                    // Try recursion.
                    runBSPV3(inBiomeStruct, inBSPartition.partitionA);
                    runBSPV3(inBiomeStruct, inBSPartition.partitionB);
                }
            }
            else {
                if (!inBSPartition.splitExactA(inBiomeStruct.partA.splitSize)) {
                    console.error("Unable to create biome. Failed at BSP split. Incompatible size?");
                    return;
                }

                // Now A and B must have been created by the split. 

                // Inject biome information on BSP for debugging / possible later use.
                // TODO review if required for actual use besides debug, or delete.
                inBSPartition.partitionA.biome = inBiomeStruct.partA.biome;
                inBSPartition.partitionB.biome = inBiomeStruct.partB.biome;
    
                // Try recursion.
                let nextAStruct = inBiomeStruct.partA;
                if (nextAStruct == null) {
                    nextAStruct = structuredClone(inBiomeStruct);
                    delete nextAStruct.partA;
                    delete nextAStruct.partB;
                }
                runBSPV3(nextAStruct, inBSPartition.partitionA);

                let nextBStruct = inBiomeStruct.partB;
                if (nextBStruct == null) {
                    nextBStruct = structuredClone(inBiomeStruct);
                    delete nextBStruct.partA;
                    delete nextBStruct.partB;
                }
                runBSPV3(nextBStruct, inBSPartition.partitionB);
            }
        }

        const runBSPV4 = function(inBiomeStruct, inBSPartition) {
            if (inBiomeStruct.partA == null) {
                // Attempt to split anyway, because we might have extra space in the BSP.
                if (inBSPartition.splitExactA(Math.floor(Math.random() * 10) + inBiomeStruct.splitSize)) {
                // if (inBSPartition.splitExactA(inBiomeStruct.splitSize)) {
                    // Now A and B must have been created by the split. B might be an invalid small size now.
    
                    if (inBSPartition.partitionB.sizeX > inBiomeStruct.splitSize && inBSPartition.partitionB.sizeY > inBiomeStruct.splitSize) {
                        // Inject biome information on BSP for debugging / possible later use.
                        // TODO review if required for actual use besides debug, or delete.
                        inBSPartition.partitionA.biome = inBiomeStruct.biome;
                        inBSPartition.partitionB.biome = inBiomeStruct.biome;
            
                        // Try recursion.
                        runBSPV4(inBiomeStruct, inBSPartition.partitionA);
                        runBSPV4(inBiomeStruct, inBSPartition.partitionB);
                    }
                    else {
                        inBSPartition.partitionB.destroy();

                        inBSPartition.partitionA.biome = inBiomeStruct.biome;
                    }
                }
            }
            else {
                if (!inBSPartition.splitExactA(inBiomeStruct.partA.splitSize)) {
                    console.error("Unable to create biome. Failed at BSP split. Incompatible size?");
                    return;
                }

                // Now A and B must have been created by the split. 

                // Inject biome information on BSP for debugging / possible later use.
                // TODO review if required for actual use besides debug, or delete.
                inBSPartition.partitionA.biome = inBiomeStruct.partA.biome;
                inBSPartition.partitionB.biome = inBiomeStruct.partB.biome;
    
                // Try recursion.
                let nextAStruct = inBiomeStruct.partA;
                if (nextAStruct == null) {
                    nextAStruct = structuredClone(inBiomeStruct);
                    delete nextAStruct.partA;
                    delete nextAStruct.partB;
                }
                runBSPV4(nextAStruct, inBSPartition.partitionA);

                let nextBStruct = inBiomeStruct.partB;
                if (nextBStruct == null) {
                    nextBStruct = structuredClone(inBiomeStruct);
                    delete nextBStruct.partA;
                    delete nextBStruct.partB;
                }
                runBSPV4(nextBStruct, inBSPartition.partitionB);
            }
        }

        // Process biome roots through BSP.
        let newBiomeRoot = bsp;
        for (let i = 0; i < biomeCollection.length; i++) {
            const bIsLast = i == biomeCollection.length - 1;
            const biomeStructX = biomeCollection[i];

            // Current methods have their own problems. 
            // V1 generates rooms that are too big (BSP size calc sideeffect).
            // V2 only partly counters V1 but deletes original (biomeconfig) requested rooms.
            // V3 and V4 look promising. 
            // V4 deletes only extra rooms (extra partitions on the big rooms) if smaller than selfSize. Looks more organic too.
            const bspMethod = runBSPV4;

            if (!bIsLast) {
                if (!newBiomeRoot.splitExactA(biomeStructX.splitSize)) {
                    console.error("Unable to create biome.");
                    return;
                }

                newBiomeRoot.partitionA.biome = biomeStructX.biome;
                bspMethod(biomeStructX, newBiomeRoot.partitionA);
    
                // The current biome is on partitionA.
                // All the next will be contained by partitionB.
                newBiomeRoot = newBiomeRoot.partitionB;
            }
            else {
                // I'm putting the last biome on remaining partition B. No new split.
                newBiomeRoot.biome = biomeStructX.biome;
                bspMethod(biomeStructX, newBiomeRoot);
            }
        }   

        
        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testBinarySpacePartitionBiome, binarySpacePartition: bsp });
        // console.log(biomeCollection);

        const bspRooms = bsp.getRooms();

        // TODO shrink conditionally per biome? Would be fitting for water (no shrink, large body) or field (no shrink, connected with obstacles).
        // If shrinking, do it now. Can't do it after getting room center points (symptom: had missing biomes / map corruption).
        LevelGridCreationUtils.shrinkBSPRooms(bspRooms, 1, 1);

        const roomCenterPoints = LevelGridCreationUtils.getBSPRoomsCenterPoints(bspRooms);

        // Use room center points to triangulate.
        const triangles = DelaunayUtils.triangulate2D(roomCenterPoints);

        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testDelaunay, triangles: triangles, points: roomCenterPoints });

        // Filter the delaunay result so we get only the unique edges from all triangles.
        const uniqueEdges = GeometryUtils.getUniqueEdgesFromTriangles(triangles);

        // Use Prim to find the minimal spanning tree connecting all room center points.
        const mstIndexes = PrimSearchUtils.getMinimalSpanningTreeIndexes2D(roomCenterPoints, uniqueEdges);

        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testPrim, mstIndexes: mstIndexes, points: roomCenterPoints });


        result.levelMap = new Map();

        LevelMapCreationUtils.addBSPRoomsToMap(result.levelMap, bspRooms);

        // LevelMapCreationUtils.addAStarHallwaysToMap(result.levelMap, mstIndexes, roomCenterPoints);
        // TODO move directness factor to biome config?
        LevelMapCreationUtils.addFastHallwaysToMap(result.levelMap, mstIndexes, roomCenterPoints, 0.5);

        // Test that all spaces on levelMap are marked with an id to group them (as rooms, hallways etc.).
        // {
        //     for (const spaceX of result.levelMap.values()) {
        //         if (spaceX.spaceId == null) {
        //             console.error("spaceId corrupt");
        //             break;
        //         }
        //     }
        // }


        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.genericGrid, grid: result.levelMap.keys().toArray()});

        // console.log(result.levelMap);
        

        // Test connections
        // const areas = FloodFillUtils.getAllAreasXYFourWay(grid, 0, bsp.sizeX, 0, bsp.sizeY);
        // AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.testFloodFill, grid: grid, areas: areas });
        // if (areas.length != 1) {
        //     console.error("areas count is not 1. Areas:");
        //     console.log(areas);
        // }

        result.bsp = bsp;
        result.bspRooms = bspRooms;

        return result;
    }
}