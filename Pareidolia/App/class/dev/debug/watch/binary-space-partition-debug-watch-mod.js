
/*****
** 
*****/
class BinarySpacePartitionDebugWatchMod extends CanvasDebugWatchMod {
    watch(inData) {
        inData.canvasSize = Math.max(inData.binarySpacePartition.sizeX, inData.binarySpacePartition.sizeY) * TestDataUtils.getVisualMultiplier();

        super.watch(inData);

        const rooms = inData.binarySpacePartition.getRooms();
        const canvasCtx = this.canvasMod.getContext();
        for (let i = 0; i < rooms.length; i++) {
            const roomX = rooms[i];
            // Color per room.
            canvasCtx.fillStyle = UIUtils.getNextColor(i, rooms.length);

            canvasCtx.fillRect(roomX.x, roomX.y, roomX.sizeX, roomX.sizeY);
        }
    }
}