/*****
** 
*****/
class DelaunayUtils {
    static triangulate2D(inPoints) {
        // inPoints: map of int (index) to coordinate objects (CoordKeyUtils format).

        const pointKeys = inPoints.keys().toArray();
        const triangles = [];
        if (inPoints.size < 3) {
            return triangles;
        }        
        if (inPoints.size == 3) {
            triangles.push({ x: pointKeys[0], y: pointKeys[1], z: pointKeys[2]});
            return triangles;
        }

        // Start (Bowyer Watson) Delaunay triangulation.

        // Get the max amount of expected triangles.
        const trMax = inPoints.size * 4;

        // Get the min / max dimensions of the grid containing the points.
        let minX = inPoints.get(0).x;
        let minY = inPoints.get(0).y;
        let maxX = minX;
        let maxY = minY;

        for (let i = 0; i < inPoints.size; i++) {
            const point = inPoints.get(i);
            minX = Math.min(minX, point.x);
            maxX = Math.max(maxX, point.x);
            minY = Math.min(minY, point.y);
            maxY = Math.max(maxY, point.y);
        }

        const origSize = Math.max(maxX - minX, maxY - minY);

        // Normalize point positions to 0-1 range so we can work with small numbers.
        // I do this now because I ran into a precision problem on GeometryUtils.isInTriCircumCircle2D otherwise.
        // The problem was visible as overlapping edges (bad tris).
        // I'll have to make a structured clone because I'm reading the original sizes externally (log etc.) in the meantime.
        inPoints = structuredClone(inPoints);
        for (const pointX of inPoints.values()) {
            pointX.x = (pointX.x - minX) / origSize;
            pointX.y = (pointX.y - minY) / origSize;
        }

        // To check normalized points etc.
        // Making a copy because the console logs a reference later instead of the data as it is right now.
        // const pointsToLog = [];
        // for (const pointToTestX of inPoints.values()) {
        //     pointsToLog.push(structuredClone(pointToTestX));
        // }
        // console.warn(pointsToLog);

        // Normalize self dimensions
        minX = 0;
        minY = 0;
        maxX = 1;
        maxY = 1;  
        const midX = 0.5;
        const midY = 0.5;

        // We're using 0-1 ranges, so a hardcoded 10 should be ok.
        const superTriScale = 10;

        // Add Super Triangle. Ensure the IDs don't get mixed up with the existing points, give them a negative which we never use.
        // Triangles and edges are just int vectors storing the IDs of the points they use.
        // Make sure to remove all triangles using the 3 super points before returning the triangle array.
        const suP1Id = -2;
        const suP2Id = -3;
        const suP3Id = -4;
        const suP1 = { x: midX - superTriScale, y: midY - superTriScale, z: 0 };
        const suP2 = { x: midX, y: midY + superTriScale, z: 0 };
        const suP3 = { x: midX + superTriScale, y: midY - superTriScale, z: 0 };

        const superPoints = new Map();
        superPoints.set(suP1Id, suP1);
        superPoints.set(suP2Id, suP2);
        superPoints.set(suP3Id, suP3);

        triangles.push({ x: suP1Id, y: suP2Id, z: suP3Id });

        for (const i of pointKeys) {
            let edges = [];
            const curPoint = inPoints.get(i);

            // For each point, look which triangles their CircumCircle contains this point
            // , in which case we don't want the triangle because it is not a Delaunay triangle.
            for (let j = triangles.length - 1; j >= 0; j--) {
                const curTriangle = triangles[j];
                const pointA = inPoints.has(curTriangle.x) ? inPoints.get(curTriangle.x) : superPoints.get(curTriangle.x);
                const pointB = inPoints.has(curTriangle.y) ? inPoints.get(curTriangle.y) : superPoints.get(curTriangle.y);
                const pointC = inPoints.has(curTriangle.z) ? inPoints.get(curTriangle.z) : superPoints.get(curTriangle.z);

                if (pointA == null || pointB == null || pointC == null) {
                    console.error("null point detected");
                }

                if (GeometryUtils.isInTriCircumCircle2D(curPoint, pointA, pointB, pointC)) {
                    // For each edge, add if not yet present by IsSimilar. If a similar edge is present, remove all and add nothing.
                    const addEdgeOrRemoveSimilar = function(inEdge) {
                        const oldLen = edges.length;
                        edges = edges.filter((edgeX) => { return !GeometryUtils.isEdgeSimilar(edgeX, inEdge); });
                        const removed = oldLen - edges.length;
                        if (removed > 1) {
                            console.warn(removed);
                        }

                        if (removed == 0) {
                            edges.push(inEdge);
                        }
                    };
                    addEdgeOrRemoveSimilar({ x: curTriangle.x, y: curTriangle.y });
                    addEdgeOrRemoveSimilar({ x: curTriangle.y, y: curTriangle.z });
                    addEdgeOrRemoveSimilar({ x: curTriangle.z, y: curTriangle.x });

                    // Remove the unwanted triangle
                    triangles.splice(j, 1);
                }
            }

            for (let j = 0; j < edges.length; j++) {
                if (triangles.length > trMax) {
                    console.error("Made more tris than required.");
                }

                triangles.push({ x: edges[j].x, y: edges[j].y, z: i });
            }
        }

        // Remove the Super triangle
        for (let i = triangles.length - 1; i >= 0; i--) {
            const triangle = triangles[i];

            if (triangle.x == suP1Id || triangle.y == suP1Id || triangle.z == suP1Id
                || triangle.x == suP2Id || triangle.y == suP2Id || triangle.z == suP2Id
                || triangle.x == suP3Id || triangle.y == suP3Id || triangle.z == suP3Id
            ) {
                triangles.splice(i, 1);
            }
        }

        // I'm currently not restoring point positions because I made a clone before normalizing.
        // Restore point positions to original scale.
        // for (const pointX of inPoints.values()) {
        //     pointX.x = pointX.x * origSize + minX;
        //     pointX.y = pointX.y * origSize + minY;
        // }
        // console.warn(inPoints);

        return triangles;
    }
}