
/*****
** 
*****/
class TraceDebugWatchMod extends CanvasDebugWatchMod {
    adjustCanvasStyle() {
        // No super. Full override.
        this.canvasMod.getElement().style.position = 'absolute';
        this.canvasMod.getElement().style.zIndex = 1000;
    }

    watch(inData) {
        // TODO Canvas performs horribly!.

        // Clean up data from the previous frame, before we draw new stuff.
        // Update canvas size, but clears it.
        // If I do this every frame, performance drops.
        if (!inData.continuous) {
            this.clear();    
        }
        
        // TODO not so dirty.
        inData.canvasSize = Math.max(this.canvasMod.getElement().parentElement.scrollWidth, this.canvasMod.getElement().parentElement.scrollWidth);

        // Sets up and draws the grid.
        super.watch(inData);

        // There'd be no specific field to draw debug information of.
        if (AppUtils.getViewport().getActiveCamera() == null) {
            return;
        }

        // Injection of debug canvas happens on the viewport element.
        // This is done to get positioning right during watch.
        if (this.canvasMod.getElement().parentElement != AppUtils.getViewport().getElement()) {
            AppUtils.getViewport().getElement().append(this.canvasMod.getElement());
        }

        this.canvasMod.getElement().style.left = `0px`;
        this.canvasMod.getElement().style.top = `0px`;

        const camAbs = AppUtils.getViewport().getActiveCamera().getAbsTransform();
        // I need to calculate how much space to remove for positioning elements in front of the camera rendering just part of a level.
        const remLeft = Math.max(0, camAbs.x - (AppUtils.getViewport().getDrawDistance()));
        const remTop = Math.max(0, camAbs.y - (AppUtils.getViewport().getDrawDistance()));
        // Flooring would improve performance.
        const posX = Math.floor(CoordKeyUtils.getKeyUnitAsAbs(inData.startX) - remLeft);
        const posY = Math.floor(CoordKeyUtils.getKeyUnitAsAbs(inData.startY) - remTop);
        const endPosX = Math.floor(CoordKeyUtils.getKeyUnitAsAbs(inData.endX) - remLeft);
        const endPosY = Math.floor(CoordKeyUtils.getKeyUnitAsAbs(inData.endY) - remTop);

        const canvasCtx = this.canvasMod.getContext();
        // Boost performance before drawing. (Avoids redrawing).
        canvasCtx.beginPath();
        // Draw trace pos.
        canvasCtx.lineCap = 'round';
        canvasCtx.lineWidth = inData.hitResult === true ? 2 : 1;
        canvasCtx.strokeStyle = inData.hitResult === true ? "#5d0000ff" : "#8cff00ff";
        canvasCtx.moveTo(posX, posY);
        canvasCtx.lineTo(endPosX, endPosY);
        canvasCtx.stroke();
    }
}