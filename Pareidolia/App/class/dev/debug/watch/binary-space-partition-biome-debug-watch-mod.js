
/*****
** 
*****/
class BinarySpacePartitionBiomeDebugWatchMod extends CanvasDebugWatchMod {
    watch(inData) {
        inData.canvasSize = Math.max(inData.binarySpacePartition.sizeX, inData.binarySpacePartition.sizeY) * TestDataUtils.getVisualMultiplier();

        super.watch(inData);

        const rooms = inData.binarySpacePartition.getRooms();
        const canvasCtx = this.canvasMod.getContext();
        for (let i = 0; i < rooms.length; i++) {
            const roomX = rooms[i];
            canvasCtx.fillStyle = "#1b1b1bff";
            switch (roomX.biome) {
                case (ELevelBiome.simpleRooms):
                    canvasCtx.fillStyle = "#b6756f73";
                break;
                case (ELevelBiome.field):
                    canvasCtx.fillStyle = "#37ae5f72";
                break;
                case (ELevelBiome.forest):
                    canvasCtx.fillStyle = "#023c187a";
                break;
                case (ELevelBiome.cave):
                    canvasCtx.fillStyle = "#74747d82";
                break;
                case (ELevelBiome.water):
                    canvasCtx.fillStyle = "#27337079";
                break;
                default:
                    console.error(`Unimplemented biome: ${roomX.biome}`);
            }

            // canvasCtx.fillRect(roomX.x, roomX.y, roomX.sizeX, roomX.sizeY);
            // To debug room size as visualization, shrink rect size by getCanvasSpaceMultiplier.
            // I'm using small numbers coord key format during biome generation (which this watches),
            // so I'm also scaling up the visualization here.
            const drawMult = TestDataUtils.getVisualMultiplier();
            // const drawMult = 3;
            const drawPosX = roomX.x * drawMult;
            const drawPosY = roomX.y * drawMult;
            // const drawSizX = (roomX.sizeX * drawMult) - drawMult;
            // const drawSizY = (roomX.sizeY * drawMult) - drawMult;
            const drawSizX = roomX.sizeX * drawMult;
            const drawSizY = roomX.sizeY * drawMult
            canvasCtx.fillRect(drawPosX, drawPosY, drawSizX, drawSizY);
        }
    }
}