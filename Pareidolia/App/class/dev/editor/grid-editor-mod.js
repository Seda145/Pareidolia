class GridEditorMod extends GridCanvasMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.grid = new Set();
        this.bIsMouseDrawing = false;
        this.bIsMouseErasing = false;

        /* Events */

        const listener = this.addMod(ListenerMod);
        listener.listen(this.getElement(), "mousedown", this.actOnMouseDown);
        listener.listen(this.getElement(), "mouseup", this.actOnMouseUp);
        listener.listen(this.getElement(), "mousemove", this.actOnMouseMove);
    } 

    drawEmptyCanvas(inGridSize, inGridSpaceSize) {
        super.drawEmptyCanvas(inGridSize, inGridSpaceSize);
        this.gridSpaceSize = inGridSpaceSize;
        this.grid.clear();
    }

    /* Events */

    actOnMouseDown(inEvent) {
        inEvent.preventDefault();
        if (inEvent.ctrlKey === true) {
            this.bIsMouseErasing = true;
        }
        else if (inEvent.altKey === true) {
            // Output grid data so we can copy from log and use it elsewhere.
            console.log("GridEditorMod grid output:");
            console.log(this.grid);
        }
        else {
            this.bIsMouseDrawing = true;
        }
    }

    actOnMouseUp(inEvent) {
        inEvent.preventDefault();
        this.bIsMouseDrawing = false;
        this.bIsMouseErasing = false;
    }

    actOnMouseMove(inEvent) {
        const nThis = this;
        const getCorrectedIntCoord = function() {
            const correctedPos = UIUtils.getTopLeftCoordDiffTo({ x: inEvent.clientX, y: inEvent.clientY }, nThis.getElement());
            const correctedIntCoord = { x: Math.floor(correctedPos.x / nThis.gridSpaceSize), y: Math.floor(correctedPos.y / nThis.gridSpaceSize) };
            return correctedIntCoord;
        }

        const getKey = function(inCoord) {
            return CoordKeyUtils.makeKey(inCoord.x, inCoord.y);
        }

        if (this.bIsMouseDrawing) {
            const correctedIntCoord = getCorrectedIntCoord();
            this.grid.add(getKey(correctedIntCoord));
            this.drawGridSpace(correctedIntCoord.x, correctedIntCoord.y);
        }
        else if (this.bIsMouseErasing) {
            const correctedIntCoord = getCorrectedIntCoord();
            this.grid.delete(getKey(correctedIntCoord));
            this.eraseGridSpace(correctedIntCoord.x, correctedIntCoord.y);
        }
    }
}