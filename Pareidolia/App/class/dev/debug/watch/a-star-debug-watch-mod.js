
/*****
** 
*****/
class AStarDebugWatchMod extends GridDebugWatchMod {
    watch(inData) {
        // Sets up and draws the grid.
        this.canvasMod.setFillStyle('#ffffff11');
        
        super.watch(inData);

        // Draw the route.
        this.canvasMod.setFillStyle('#0080ffff');
        for (const routeSpaceKey of inData.route) {
            const spaceObj = CoordKeyUtils.readKey(routeSpaceKey);
            this.canvasMod.drawGridSpace(spaceObj.x, spaceObj.y);
        }

        // Draw the start and end points.
        this.canvasMod.setFillStyle('#86c1fcff');
        const startObj = CoordKeyUtils.readKey(inData.start);
        const endObj = CoordKeyUtils.readKey(inData.end);
        this.canvasMod.drawGridSpace(startObj.x, startObj.y);
        this.canvasMod.drawGridSpace(endObj.x, endObj.y);
    }
}