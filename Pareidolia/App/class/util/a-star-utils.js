/*****
** 
*****/
class AStarUtils {
    static getRouteToXY(inGrid, inStart, inEnd, inAStarMode) {
        // InGrid:      Set of CoordKeyUtils keys (x y values combined).
        //              If null, AStar gets complete freedom with no bounds or obstacles.
        // inStart:     CoordKeyUtils key (x y int values combined).
        // inEnd:       CoordKeyUtils key (x y int values combined).
        // inAStarMode: EAStarHeuristicMode.

        if (inAStarMode > EAStarHeuristicMode.max) {
            console.error("Invalid A Star Mode");
            return [];
        }

        const openSet = new Set();
        openSet.add(inStart);
        const cameFrom = new Map();
        const gScore = new Map();
        gScore.set(inStart, 0);
        const fScore = new Map();
        fScore.set(inStart, AStarUtils.getDistanceByKey(inStart, inEnd, inAStarMode));

        while(openSet.size > 0) {
            const [firstOpen, secondOpen] = openSet;
            let current = secondOpen == null ? firstOpen : fScore[firstOpen] < fScore[secondOpen] ? firstOpen : secondOpen;
            if (current == inEnd) {
                return AStarUtils.reconstructPath(cameFrom, current);
            }

            openSet.delete(current);

            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    if (i == 0 && j == 0) {
                        // If self (center), skip
                        continue;
                    }

                    if (inAStarMode != EAStarHeuristicMode.octagonal) {
                        if (i % 2 != 0 && j % 2 != 0) {
                            // If diagonal, skip. Other current modes are horizontal.
                            continue;
                        }
                    }

                    const currentAsObj = CoordKeyUtils.readKey(current);

                    const neighCoordObj = { x: currentAsObj.x + i, y: currentAsObj.y + j };
                    if (!CoordKeyUtils.canMakeKey(neighCoordObj.x, neighCoordObj.y)) {
                        // Then our neighbour would be at an impossible coord key.
                        continue;
                    }
                    const neighKey = CoordKeyUtils.makeKey(neighCoordObj.x, neighCoordObj.y);

                    if (inGrid != null && !inGrid.has(neighKey)) {
                        // skip if out of bounds, but only if a grid was provided.
                        continue;
                    }

                    let tentativeG = gScore.get(current) + 1;
                    if (tentativeG < (gScore.get(neighKey) ?? Infinity)) {
                        cameFrom.set(neighKey, current);
                        // TODO had the browser hang on "max size exceeded". Seems rare. Bug? Max map size does it support coord key max?
                        // TODO review. js map size limit 16.7 mil.
                        // Could split into sub maps or force a limit to enforce checking only nearby positions.
                        gScore.set(neighKey, tentativeG);
                        fScore.set(neighKey, tentativeG + AStarUtils.getDistanceByKey(neighKey, inEnd, inAStarMode));
                        openSet.add(neighKey);
                    }
                }
            }
        }
        // Found no path
        return [];
    }

    static getDistanceByKey(inA, inB, inAStarMode) {
        const objA = CoordKeyUtils.readKey(inA);
        const objB = CoordKeyUtils.readKey(inB);
        return inAStarMode == EAStarHeuristicMode.manhattan ? AStarUtils.getManhattanDistanceByObj(objA, objB)
            : inAStarMode == EAStarHeuristicMode.euclidian ? AStarUtils.getEuclidianDistanceByObj(objA, objB)
            : inAStarMode == EAStarHeuristicMode.octagonal ? AStarUtils.getOctagonalDistanceByObj(objA, objB)
            : null
    }

    static getManhattanDistanceByObj(inA, inB) {
        return Math.abs(inA.x - inB.x) + Math.abs(inA.y - inB.y)
    }

    static getEuclidianDistanceByObj(inA, inB) {
        return Math.sqrt((inA.x - inB.x) ** 2 + (inA.y - inB.y) ** 2);
    }

    static getOctagonalDistanceByObj(inA, inB) {
        const dx = Math.abs(inA.x - inB.x);
        const dy = Math.abs(inA.y - inB.y);
        // Cost for straight.
        const d = 1;   
        // Cost for diagonal.
        const d2 = Math.SQRT2;
        return d * (dx + dy) + (d2 - 2 * d) * Math.min(dx, dy);
    }

    static reconstructPath(inFrom, inCurrent) {
        const path = [inCurrent];
        while (inFrom.has(inCurrent)) {
            inCurrent = inFrom.get(inCurrent);
            path.push(inCurrent);
        }
        return path.reverse();
    }
}