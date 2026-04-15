
/*****
** 
*****/
class GridDebugWatchMod extends CanvasDebugWatchMod {
    injectCanvas() {
        // Don't call super. Full override.
        this.addModProp(GridCanvasMod, 'canvasMod');
        document.body.append(this.canvasMod.getElement());
    }

    calculateGridSize(inGrid) {
        // For grids starting at 0 (which supports the coord keys).
        let maxX = 0;
        let maxY = 0;
        for (const coordX of inGrid) {
            const coordObj = CoordKeyUtils.readKey(coordX);
            maxX = Math.max(maxX, coordObj.x);
            maxY = Math.max(maxY, coordObj.y);
        }
        // + 1 go go from index to size.
        const gridSize = Math.max(maxX, maxY) + 1;

        return gridSize;
    }

    watch(inData) {
        this.canvasMod.setFillStyle('#970808ed');

        // Calculate the max size of x and y bounds
        const gridSize = this.calculateGridSize(inData.grid);
        // Override size (if any was set).
        inData.canvasSize = gridSize * TestDataUtils.getVisualMultiplier();

        super.watch(inData);

        // Draw grid spaces.
        for (const coordX of inData.grid) {
            const coordObj = CoordKeyUtils.readKey(coordX);
            this.canvasMod.drawGridSpace(coordObj.x, coordObj.y);
        }
    }
}