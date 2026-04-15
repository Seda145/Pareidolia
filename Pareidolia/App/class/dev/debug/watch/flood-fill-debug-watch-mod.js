
/*****
** 
*****/
class FloodFillDebugWatchMod extends GridDebugWatchMod {
    watch(inData) {
        // Sets up and draws the grid.
        this.canvasMod.setFillStyle('#3f3f3fff');
        
        super.watch(inData);

        // console.log("Flood filled areas:");
        // console.log(inData.areas);

        // Draw all areas in random colors.
        for (let i = 0; i < inData.areas.length; i++) {
            const areaX = inData.areas[i];
            this.canvasMod.setFillStyle(UIUtils.getNextColor(i, inData.areas.length));
            for (const spaceKeyX of areaX) {
                const spaceObj = CoordKeyUtils.readKey(spaceKeyX);
                this.canvasMod.drawGridSpace(spaceObj.x, spaceObj.y);
            }
        }

        // Redraw largest area in specific color.
        this.canvasMod.setFillStyle('#fff1f1ff');
        const largestAreaIndex = FloodFillUtils.getLargestAreaXYFourWay(inData.areas);
        for (const spaceKeyX of inData.areas[largestAreaIndex]) {
            const spaceObj = CoordKeyUtils.readKey(spaceKeyX);
            this.canvasMod.drawGridSpace(spaceObj.x, spaceObj.y);
        }
    }
}