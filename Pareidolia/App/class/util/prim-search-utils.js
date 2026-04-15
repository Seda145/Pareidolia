/*****
** 
*****/
class PrimSearchUtils {
    static getMinimalSpanningTreeIndexes2D(inPoints, inEdges) {
        // inPoints: map of int id to {x, y}
        // inEdges: array of {x y} ids, where x and y are both point ids.

        const mst = [];

        if (inPoints.size == 0) {
            return mst;
        }

        const visited = new Set();

        // Add first room
        visited.add(0);

        // Continue until all points are in visited.
        while (visited.size < inPoints.size) {
            let minWeight = Infinity;
            let bestEdge = null;
            
            // check all possible connections.
            for (const edgeX of inEdges) {
                // Point A id
                const pointAId = edgeX.x; 
                const pointA = inPoints.get(pointAId);
                // Point B id
                const pointBId = edgeX.y; 
                const pointB = inPoints.get(pointBId);

                const bVisitedA = visited.has(pointAId);
                const bVisitedB = visited.has(pointBId);

                if (bVisitedA !== bVisitedB) {
                    // TODO calc once cache.
                    const distance = MathUtils.getDistance2D(pointA.x, pointA.y, pointB.x, pointB.y);
                    if (distance < minWeight) {
                        minWeight = distance;
                        bestEdge = edgeX;
                    }
                }
            }

            if (bestEdge != null) {
                mst.push(bestEdge);
                // Add visited point Ids
                visited.add(bestEdge.x);
                visited.add(bestEdge.y);
            }
            else {
                // Found no connection.
                break;
            }
        }

        return mst;
    }
}