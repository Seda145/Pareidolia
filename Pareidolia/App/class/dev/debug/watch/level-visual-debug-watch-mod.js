
/*****
** 
*****/
class LevelVisualDebugWatchMod extends CanvasDebugWatchMod {
    adjustCanvasStyle() {
        // No super. Full override.
        this.canvasMod.getElement().style.position = 'absolute';
    }

    watch(inData) {
        // Clean up data from the previous frame, before we draw new stuff.
        // Update canvas size, but clears it.
        // If I do this every frame, performance drops.
        this.clear();

        // TODO not so dirty.
        inData.canvasSize = Math.max(this.canvasMod.getElement().parentElement.scrollWidth, this.canvasMod.getElement().parentElement.scrollWidth);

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

        // Match camera position
        const target = AppUtils.getViewport().getActiveCamera().getAbsTransform();
        // Add half size of self to the target position to center the target on screen.
        const newX = target.x - (inData.canvasSize / 2);
        const newY = target.y - (inData.canvasSize / 2);

        this.canvasMod.getElement().style.left = `${newX}px`;
        this.canvasMod.getElement().style.top = `${newY}px`;
        // Draw visuals
        const canvasCtx = this.canvasMod.getContext();
        canvasCtx.reset();
        canvasCtx.lineCap = 'round';
        canvasCtx.lineWidth = 15;
        canvasCtx.strokeStyle = "#ff0000ff";
        canvasCtx.fillStyle = "#ff0000ff";
        for (let visX of inData.visuals.values()) {
            const absTrans = visX.getAbsTransform();

            // Flooring would improve performance.
            const posX = Math.floor(absTrans.x - parseInt(this.canvasMod.getElement().style.left));
            const posY = Math.floor(absTrans.y - parseInt(this.canvasMod.getElement().style.top));
            if (posX < 0 || posX > inData.canvasSize || posY < 0 || posY > inData.canvasSize) {
                // Skip what is "off screen" to debug canvas.
                continue;
            }

            // Draw dot on exact visual position.
            canvasCtx.moveTo(posX, posY);
            canvasCtx.lineTo(posX, posY);
            canvasCtx.stroke();
            // Draw text with visual class name.
            canvasCtx.fillText(`Mod: ${visX.constructor.name}`, posX + 25, posY - 25);
        }
    }
}