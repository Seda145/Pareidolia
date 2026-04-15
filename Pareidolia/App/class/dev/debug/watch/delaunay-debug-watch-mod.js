
/*****
** 
*****/
class DelaunayDebugWatchMod extends CanvasDebugWatchMod {
    watch(inData) {
        // Calculate canvas size.
        let canvasSize = 0;
        for (const pointX of inData.points.values()) {
            canvasSize = Math.max(canvasSize, Math.max(pointX.x, pointX.y));
        }
        const originalSize = canvasSize;
        canvasSize *= TestDataUtils.getVisualMultiplier();

        // Sets up and draws the grid.
        inData.canvasSize = canvasSize;

        super.watch(inData);

        // Draw inData.
        const canvasCtx = this.canvasMod.getContext();

        const mult = TestDataUtils.getVisualMultiplier();

        const drawPoint = function (inPoint) {
            canvasCtx.beginPath();
            canvasCtx.moveTo(inPoint.x * mult, inPoint.y * mult);
            canvasCtx.lineTo(inPoint.x * mult, inPoint.y * mult);
            canvasCtx.stroke();
        }

        const drawLine = function(inPointA, inPointB) {
            canvasCtx.beginPath();
            canvasCtx.moveTo(inPointA.x * mult, inPointA.y * mult);
            canvasCtx.lineTo(inPointB.x * mult, inPointB.y * mult);
            canvasCtx.stroke();
        }

        canvasCtx.lineCap = 'round';
        canvasCtx.lineWidth = 2;
        // canvasCtx.strokeStyle = "#869833ff";
        for (let i = 0; i < inData.triangles.length; i++) {
            const triX = inData.triangles[i];
            const color = UIUtils.getNextColor(i, originalSize);
            canvasCtx.strokeStyle = color;
            drawLine(inData.points.get(triX.x), inData.points.get(triX.y));
            drawLine(inData.points.get(triX.y), inData.points.get(triX.z));
            drawLine(inData.points.get(triX.z), inData.points.get(triX.x));
        }

        canvasCtx.lineCap = 'round';
        canvasCtx.lineWidth = 10;
        canvasCtx.strokeStyle = "#b4dda1ff";
        for (const pointX of inData.points.values()) {
            drawPoint(pointX);
        }
    }
}