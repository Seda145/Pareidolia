/*****
** 
*****/
class GeometryUtils {
    static isEdgeSimilar(inA, inB) {
        return (MathUtils.isNearlyEqual(inA.x, inB.x) && MathUtils.isNearlyEqual(inA.y, inB.y))
            || (MathUtils.isNearlyEqual(inA.y, inB.x) && MathUtils.isNearlyEqual(inA.x, inB.y));
    }

    static getTriSidesLength2D(inPos1, inPos2, inPos3) {
        return {
            x: MathUtils.getDistance2D(inPos1.x, inPos1.y, inPos2.x, inPos2.y),
            y: MathUtils.getDistance2D(inPos2.x, inPos2.y, inPos3.x, inPos3.y),
            z: MathUtils.getDistance2D(inPos3.x, inPos3.y, inPos1.x, inPos1.y),
        };
    }

    static getUniqueEdgesFromTriangles(inTriangles) {
        // Triangles store 3 (int) point ids using x y z.
        const uniqueEdges = [];
        {
            const pushUniqueEdge = function (inEdge) {
                if (uniqueEdges.filter((edgeX) => { return GeometryUtils.isEdgeSimilar(edgeX, inEdge); }).length > 0) {
                    // Edge is already in there, one direction or another.
                    return;
                }
                uniqueEdges.push(inEdge);
            }

            for (const triX of inTriangles) {
                pushUniqueEdge({ x: triX.x, y: triX.y });
                pushUniqueEdge({ x: triX.y, y: triX.z });
                pushUniqueEdge({ x: triX.z, y: triX.x });
            }
        }

        return uniqueEdges;
    }

    static QuatCrossTri(inA, inB, inC) {
        return Math.sqrt (
            (inA + inB + inC) *
            (inA + inB - inC) *
            (inA - inB + inC) *
            (-inA + inB + inC)
        );
    }

    static isInTriCircumCircle2D(inA, inB, inC, inP) {
        const ax = inA.x - inP.x;
        const ay = inA.y - inP.y;
        const bx = inB.x - inP.x;
        const by = inB.y - inP.y;
        const cx = inC.x - inP.x;
        const cy = inC.y - inP.y;

        const det = (ax * ax + ay * ay) * (bx * cy - cx * by) -
            (bx * bx + by * by) * (ax * cy - cx * ay) +
            (cx * cx + cy * cy) * (ax * by - bx * ay);

        // Positive means inP is within the abc circle.
        // Size enough? I'm assuming that all (inA, inB, inC, inP) positions are normalized 0-1.
        return det > 1e-12;
    }
}