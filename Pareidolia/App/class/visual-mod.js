/*****
** Stores visual information. 
** Currently used to store texture information that is desired to be displayed for a Modular.
**
** TODO thinking of using this mod as overlaying, possibly animated (GIF), sprites.
** Say 3 layered of these components could be 1. moving feet 2. body 3. guns.
**
** TODO wouldn't it be better to make Visual extend from Mod and require the transform as a parent? 
** That way Transforms can be shared (collision, audio etc. attach)
*****/
class VisualMod extends TransformMod {
    #zIndex = 0;
    #texture = "";
    #size = 64;
    #bIsOnline = false;
    #align = EVisualAlign.topLeft;
    #alignOffset = 0;

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // Everything starts offline until the viewport marks otherwise.
        // TODO review if this is enough. 
        // this.markOffline();
        // For convenience I point to the game image directory here.
        // The VisualMod is really meant for gameplay purposes (animating moving pawns etc.) and not for the "website" UI.
        this.setTexture(PathUtils.getGameImageAsBackgroundUrl(inPrepData.texture));
        this.setSize(inPrepData.size);
        if (inPrepData.align != null) {
            this.setAlign(inPrepData.align);
        }

        AppUtils.getViewport().registerVisual(this);
    } 

    prepareRemoval() {
        AppUtils.getViewport()?.unregisterVisual(this);
        
        super.prepareRemoval();
    }

    getHTMLTemplate() {
        return `<div class="visual-mod"></div>`;
    }

    getTexture() {
        return this.#texture;
    }

    setTexture(inTexture) {
        this.#texture = inTexture;
        if (this.elementMod != null) {
            this.elementMod.getElement().style.backgroundImage = inTexture;
        }
    }

    getZIndex() {
        return this.#zIndex;
    }

    setZIndex(inZIndex) {
        this.#zIndex = inZIndex;
        if (this.elementMod != null) {
            this.elementMod.getElement().style.zIndex = this.getZIndex();
        }
    }

    getSize() {
        return this.#size;
    }

    setSize(inSize) {
        this.#size = inSize;
        if (this.elementMod != null) {
            this.elementMod.getElement().style.height = `${this.getSize()}px`;
            this.elementMod.getElement().style.width = `${this.getSize()}px`;
        }
        this.updateAlignOffset();
    }
    
    isOnline() {
        return this.#bIsOnline;
    }

    markOffline() {
        if (!this.isOnline()) {
            return;
        }
        
        this.#bIsOnline = false;
        
        this.removeMod(this.elementMod);

        // console.log("VisualMod offline:");
        // console.log(this);
    }

    markOnline() {
        if (this.isOnline()) {
            return;
        }

        this.addModProp(ElementMod, null, { html: this.getHTMLTemplate() });
        // Push data to new element.
        this.setZIndex(this.getZIndex());
        this.setTexture(this.getTexture());
        this.setSize(this.getSize());

        this.#bIsOnline = true;

        // console.log("VisualMod online:");
        // console.log(this);
    }

    setIsOnline(bInIsOnline) {
        if (bInIsOnline) {
            this.markOnline();
        }
        else {
            this.markOffline();
        }
    }

    
    getAlign() {
        return this.#align;
    }

    setAlign(inAlign) {
        this.#align = inAlign;
        this.updateAlignOffset();
    }

    updateAlignOffset() {
        switch(this.getAlign()) {
            case (EVisualAlign.topLeft):
                this.#alignOffset = 0;
                break;
            case (EVisualAlign.center):
                this.#alignOffset = -(this.getSize() / 2);
                break;
            default:
                console.error('align type not implemented.');
        }
    }

    getAlignOffset() {
        // This value is not added to the transform.
        return this.#alignOffset;
    }
}