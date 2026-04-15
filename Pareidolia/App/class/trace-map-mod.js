/*****
** Map to store line trace obstacles. Comes with line trace utilities.
*****/
class TraceMapMod extends Mod {
    #traceMap = new Map();

    prepareRemoval() {
        this.getTraceMap().clear();

        super.prepareRemoval();
    }

    getTraceMap() {
        return this.#traceMap;
    }

    traceLine(inAbsStart, inAbsEnd, inTraceMode, inDebugCat) {
        switch(inTraceMode) {
            case (ETraceMode.simple): {
                return this.traceSimple(inAbsStart, inAbsEnd, inDebugCat);
            }
            // case (ETraceMode.complex): 

            //     return false;
            default:
                console.error('Trace mode not implemented');
        }

        return false;
    }

    intersectLineCircle(inStart, inEnd, inCPos, inCRadius) {
        // inStart: abs position obj.
        // inEnd: abs position obj.
        // inCPos: abs position obj of object to test collision with.
        // inCRadius: abs radius float of object to test collision with.

        // TODO test when complex trace mode is ready.

        const dx = inEnd.x - inStart.x;
        const dy = inEnd.y - inStart.y;
        const l2 = dx * dx + dy * dy;
        
        if (l2 === 0) {
            return (inStart.x - inCPos.x) ** 2 + (inStart.y - inCPos.y) ** 2 <= inCRadius * inCRadius;
        }

        // Circle to line projection (0-1).
        const tFact = MathUtils.clamp(((inCPos.x - inStart.x) * dx + (inCPos.y - inStart.y) * dy) / l2, 0, 1);

        // Distance squared from circle to closest point on line segment.
        const distSq = (inStart.x + tFact * dx - inCPos.x) ** 2 + (inStart.y + tFact * dy - inCPos.y) ** 2;

        // Return if intersects.
        return distSq <= inCRadius * inCRadius;
    }

    traceSimple(inAbsStart, inAbsEnd, inDebugCat = EDebugCategory.trace) {
        // Does a simple trace by only checking if a space is present in the trace map. 
        // Does not check space contents.
        // Note: Because a grid system is used, the trace is only as accurate as the grid resolution.
        // - When compared to absolute position, grid coords appear as top left aligned absolute coordinates.
        // - TODO review: if manual alignment (center) or a code change would look better for say cam tile visibility traces.
        // inAbsStart: abs position obj.
        // inAbsEnd: abs position obj.

        if (!CoordKeyUtils.isAbsCoordWithinKeySpace(inAbsStart) || !CoordKeyUtils.isAbsCoordWithinKeySpace(inAbsEnd)) {
            // Reached end of coordkey grid support.
            // TODO review. Return hit then? Currently seems to make sense for visibility trace.
            return true;
        }

        let startX = CoordKeyUtils.getAbsAsKeyUnit(inAbsStart.x);
        let startY = CoordKeyUtils.getAbsAsKeyUnit(inAbsStart.y);
        const endX = CoordKeyUtils.getAbsAsKeyUnit(inAbsEnd.x);
        const endY = CoordKeyUtils.getAbsAsKeyUnit(inAbsEnd.y);

        // Current position.
        let cx = startX;
        let cy = startY;

        // Debugging vars.
        let prevCX = cx;
        let prevCY = cy;

        // Target.
        const dx = Math.abs(endX - startX);
        const dy = Math.abs(endY - startY);
        // Step Direction.
        const sx = (startX < endX) ? 1 : -1;
        const sy = (startY < endY) ? 1 : -1;        

        let err = dx - dy;

        // During the while loop multiple trace lines will be made from space to space.
        // Clear here if you want to clean up the rest before this set debugs.
        //  AppUtils.getDebugger()?.clear(inDebugCat);

        while (true) {
            if (!CoordKeyUtils.canMakeKey(cx, cy)) {
                // Reached end of coordkey grid support.
                // TODO review. Return hit then? Currently seems to make sense for visibility trace.
                return true;
            }

            const curKey = CoordKeyUtils.makeKey(cx, cy);

            // Does a simple hit check by only checking if a space is present in the trace map. 
            const hitResult = this.getTraceMap().has(curKey)

            // To debug all the grid steps from start to end.
            AppUtils.getDebugger()?.watch({ debugCategory: inDebugCat, continuous: true, startX: prevCX, startY: prevCY, endX: cx, endY: cy, hitResult: hitResult });
            // To debug all the grid steps from start to end "net view".
            // AppUtils.getDebugger()?.watch({ debugCategory: inDebugCat, continuous: true, startX: cx, startY: cy, endX: endX, endY: endY, hitResult: hitResult });

            // If present in grid, hit wall.
            if (hitResult) {
                // To debug the trace hit from start to end in a single direct line.
                 // AppUtils.getDebugger()?.watch({ debugCategory: inDebugCat, continuous: true, startX: startX, startY: startY, endX: endX, endY: endY, hitResult: hitResult });
                return true;
            }

            if (cx === endX && cy === endY) {
                // Reached end.
                break;
            }

            prevCX = cx;
            prevCY = cy;

            const stepFuncDefault = function() {
                const e2 = 2 * err;
                if (e2 > -dy) {
                    err = (err - dy) | 0;
                    cx = (cx + sx) | 0;
                }
                if (e2 < dx) {
                    err = (err + dx) | 0;
                    cy = (cy + sy) | 0;
                }
            }
            
            const stepFuncHor = function() {
                let setStep = false;
                const e2 = 2 * err;
                if (e2 > -dy) {
                    err = (err - dy) | 0;
                    cx = (cx + sx) | 0;
                    setStep = true;
                }
                if (!setStep && e2 < dx) {
                    err = (err + dx) | 0;
                    cy = (cy + sy) | 0;
                }
            }

            // TODO Review. Original algo does stepFuncDefault.
            // I use stepFuncHor because using the trace for navigation / visibility checks I was able to go through corners diagonally, of spaces not connected horizontally.
            // Testing both modes by looking at camera visibility, both might / might not show all spaces that I'd pick myself.
            // stepFuncHor seems the better option. 
            // TODO What I need to do is check the algo and see if there's a better way. Currently I only do grid checks / tests but I can't tell yet what stepFuncHor breaks otherwise.
            stepFuncHor();
        }

        // No hit.
        return false;
    }
}