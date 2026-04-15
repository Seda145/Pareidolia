/*****
** Mod for dev (editor / debugging / testing) purposes.
*****/
class GridCanvasMod extends CanvasMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.gridSize = 0;
        this.setFillStyle('#760000ff');
    } 

    drawGridSpace(inX, inY) {
        const canvas = this.getElement().getContext("2d");
        const mult = TestDataUtils.getVisualMultiplier();
        canvas.fillRect(inX * mult, inY * mult, mult, mult);
    }

    drawImage(inPath, inX, inY) {
        AppUtils.getPreloader().loadImage(inPath, (data) => {
            if (this.getElement() != null) {
                const canvas = this.getElement().getContext("2d");
                const mult = TestDataUtils.getVisualMultiplier();
                canvas.drawImage(data, inX * mult, inY * mult, mult, mult);
            }
        });
    }

    drawGrid(inGrid) {
        for (const key of inGrid) {
            const coordObj = CoordKeyUtils.readKey(key);
            this.drawGridSpace(coordObj.x, coordObj.y);
        }
    }

    eraseGridSpace(inX, inY) {
        const canvas = this.getElement().getContext("2d");
        const mult = TestDataUtils.getVisualMultiplier();
        canvas.clearRect(inX * mult, inY * mult, mult, mult);
    }
}