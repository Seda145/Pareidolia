
/*****
** 
*****/
class PrimDebugWatchMod extends CanvasDebugWatchMod {
    watch(inData) {
        // Calculate canvas size.
        let canvasSize = 0;
        for (const pointX of inData.points.values()) {
            canvasSize = Math.max(canvasSize, Math.max(pointX.x, pointX.y));
        }
        canvasSize *= TestDataUtils.getVisualMultiplier();

        // Sets up and draws the grid.
        inData.canvasSize = canvasSize;

        super.watch(inData);

        // Draw inData.
        const canvasCtx = this.canvasMod.getContext();
        canvasCtx.lineCap = 'round';
        canvasCtx.lineWidth = 4;
        canvasCtx.strokeStyle = "#ffffff79";

        const mult = TestDataUtils.getVisualMultiplier();

        const drawLine = function (inStartX, inEndX, inStartY, inEndY) {
            canvasCtx.beginPath();
            canvasCtx.moveTo(inStartX, inStartY);
            canvasCtx.lineTo(inEndX, inEndY);
            canvasCtx.stroke();
        }

        for (const mstIndexX of inData.mstIndexes) {
            const pointA = inData.points.get(mstIndexX.x);
            const pointB = inData.points.get(mstIndexX.y);
            drawLine(pointA.x * mult, pointB.x * mult, pointA.y * mult, pointB.y * mult);
        }
    }
}