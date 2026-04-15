/*****
** Mod for dev (editor / debugging / testing) purposes.
*****/
class CanvasMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // Canvas seems to come with a default size (300x150). I null it.
        this.getElement().width = 0;
        this.getElement().height = 0;
    } 

    prepareRemoval() {
        const canvas = this.getContext();
        canvas.reset();

        super.prepareRemoval();
    }

    getContext() {
        return this.getElement().getContext("2d");
    }
	
    getHTMLTemplate() {
        return (`<canvas class="canvas-mod"></canvas>`);
    }

    drawEmptyCanvas(inSize) {
        const canvas = this.getContext();
        const oldFillStyle = canvas.fillStyle;
        const oldStrokeStyle = canvas.strokeStyle;

        canvas.reset();
        
        // warning: Resets other canvas properties.
        this.getElement().width = inSize;
        this.getElement().height = inSize;
        this.getElement().style.width = `${inSize}px`;
        this.getElement().style.height = `${inSize}px`;

        // Recover whatever required?
        this.setFillStyle(oldFillStyle);
        this.setStrokeStyle(oldStrokeStyle);

        return canvas;
    }

    isCanvasDrawn() {
        // Easy check to see if we are doing something with this canvas already, since I default size to 0.
        return this.getElement().width > 0;
    }

    setFillStyle(inStyle) {
        const canvas = this.getContext();
        canvas.fillStyle = inStyle;
    }

    setStrokeStyle(inStyle) {
        const canvas = this.getContext();
        canvas.strokeStyle = inStyle;
    }
}


// TODO do a merge / rewrite on all the canvas / debug watch stuff. 
// I want properly controlled position and sizes for the things as they were.