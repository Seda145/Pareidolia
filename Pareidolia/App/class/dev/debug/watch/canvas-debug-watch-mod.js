
/*****
** 
*****/
class CanvasDebugWatchMod extends DebugWatchMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.injectCanvas();
        this.adjustCanvasStyle();
    } 
    
    injectCanvas() {
        // Don't call manually. Override.
        this.addModProp(CanvasMod);
        document.body.append(this.canvasMod.getElement());
    }

    adjustCanvasStyle() {
        // If debugging directly on screen. Helps if overlaying another canvas.
        this.canvasMod.getElement().style.zIndex = 1000;
        this.canvasMod.getElement().style.position = 'fixed';
        this.canvasMod.getElement().style.top = '100px';
        this.canvasMod.getElement().style.left = '100px';
        // Do whatever with scale. I like to render the entire level on it but that doesn't fit on screen with default abs units.
        this.canvasMod.getElement().style.transformOrigin = 'top left';
        this.canvasMod.getElement().style.scale = 1;
        // this.canvasMod.getElement().style.border = 'thin solid red';
    }

    watch(inData) {
        super.watch(inData);

        // Just to make visible in HTML what canvas belongs to what debug category.
        this.canvasMod.getElement().setAttribute('data-debug-category', inData.debugCategory);

        if (!this.canvasMod.isCanvasDrawn()) {
            // Resetting size has the unfortunate side effect that properties and drawn data are lost, on a canvas.
            // TODO review. For now I'm just putting a warning here if the grid size exceeds what we had, and will not resize to it.
            if (this.canvasMod.width > 0 && this.canvasMod.width < inData.canvasSize) {
                console.warn("New data uses canvas size exceeding previous canvas size. Canvas will not be resized, to preserve drawn data.");
            }
            this.canvasMod.drawEmptyCanvas(inData.canvasSize);
        }
    }

    clear() {
        if (this.canvasMod?.isCanvasDrawn()) {
            this.canvasMod.drawEmptyCanvas(0);
        }

        super.clear();
    }
}