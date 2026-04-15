/*****
** Stores transform information, to mark a location in your game level. 
** Commonly done at such location: render, play audio, simulate logic.
** The TransformMod does none of that itself. It stores the transform for such operations.
*****/
class TransformMod extends Mod {
    #transform = TransformMod.getZeroedTransform();
    #absoluteTransform = TransformMod.getZeroedTransform();

    // TODO see how to improve on structuredClone performance. Move props out of object?
    // TODO use 2D vector library? smth else than objects? Vector operator implementation instead of MathUtils?

    static getZeroedTransform() {
        return {
            x: 0,
            y: 0,
            // radians
            rotZ: 0,
        };
    }

    static makeFromLocObj(inXYObj) {
        const result = TransformMod.getZeroedTransform();
        result.x = inXYObj.x;
        result.y = inXYObj.y;
        return result;
    }

    static makeFromLoc(inX, inY) {
        const result = TransformMod.getZeroedTransform();
        result.x = inX;
        result.y = inY;
        return result;
    }

    static combine(inA, inB) {
        return { 
            x: inA.x + inB.x,
            y: inA.y + inB.y,
            rotZ: MathUtils.addRotRadians(inA.rotZ, inB.rotZ)
        }
    }

    static getDifference(inTarget, inSelf) {
        return {
            x: inTarget.x - inSelf.x,
            y: inTarget.y - inSelf.y,
            rotZ: inTarget.rotZ - inSelf.rotZ
        };
    }

    getLoc() {
        return { x: this.getTransform().x, y: this.getTransform().y };
    }

    getAbsLoc() {
        return { x: this.getAbsTransform().x, y: this.getAbsTransform().y };
    }

    addLoc(inX, inY) {
        this.setTransform(TransformMod.combine(this.getTransform(), { x: inX, y: inY, rotZ: 0 }));
    }

    getX() {
        return this.getTransform().x;
    }

    getAbsX() {
        return this.getAbsTransform().x;
    }

    setX(inVal) {
        const newTransform = this.getTransform();
        newTransform.x = inVal;
        this.setTransform(newTransform);
    }
    
    getY() {
        return this.getTransform().Y;
    }

    getAbsY() {
        return this.getAbsTransform().Y;
    }

    setY(inVal) {
        const newTransform = this.getTransform();
        newTransform.y = inVal;
        this.setTransform(newTransform);
    }

    getRotZ() {
        return this.getTransform().rotZ;
    }

    getAbsRotZ() {
        return this.getAbsTransform().rotZ;
    }

    setRotZ(inVal) {
        const newTransform = this.getTransform();
        newTransform.rotZ = inVal;
        this.setTransform(newTransform);
    }

    addRotZ(inVal) {
        this.setTransform(TransformMod.combine(this.getTransform(), { x: 0, y: 0, rotZ: inVal }));
    }

    addTransform(inTransform) {
        this.setTransform(TransformMod.combine(this.getTransform(), inTransform));
    }

    getTransform() {
        return structuredClone(this.#transform);
    }

    setTransform(inTransform) {
        // Sets the local transform. 
        // Inner Transforms will get their absolute transform updated (Example: hands attached to arms move and rotate when the arms do).
        // Note: I'm using x+ == right and y+ == forward / down. Z is not used. rotZ == is a single axis clockwise rotation.

        // Just a check. Disable when done. Currently a bit fragile because JS. Ending up with NaNs during dev.
        // TODO:
        // 1. Just want to do a === type float check / enforce type. NaN is type number in JS. Need strict type.
        // 2. I want prop freeze, not value freeze. (to prevent prop typos etc.).
        // 3. I don't like vector as object and I'd like operators for them and transform data types.
        const testTransform = function(inTransformX) {
            if (typeof inTransformX.x !== 'number' || isNaN(inTransformX.x)
                || typeof inTransformX.y !== 'number' || isNaN(inTransformX.y)
                || typeof inTransformX.rotZ !== 'number' || isNaN(inTransformX.rotZ)
            ){
                console.error("Corrupt transform.");
                return;
            }
        }

        const newDifference = TransformMod.getDifference(inTransform, this.getTransform());

        this.#transform = inTransform;
        testTransform(this.getTransform());
        // The absolute transform is preserved, which can have been calculated by a parent Transform. 
        // Otherwise it's expected zeroed, letting the local transform (this.#transform) take its place.
        this.#absoluteTransform = TransformMod.combine(this.getAbsTransform(), newDifference);
        testTransform(this.getAbsTransform());

        const updateInnerTransform = function (inMod, inLocalTransform) {
            for (let modX of inMod.getMods().values()) {
                if (modX instanceof TransformMod) {
                    // The inner transform is transformed by its parent. 
                    // (like how a hand attached to an arm moves when the arm moves.)
                    const rotatedLocation = MathUtils.rotateVector2DCounter(modX.getLoc(), inLocalTransform.rotZ);
                    const correctedTransform = {
                        x: rotatedLocation.x,
                        y: rotatedLocation.y,
                        rotZ: modX.getRotZ()
                    }

                    // Inner absolute transform is recalculated entirely by the parent.
                    // The absolute transform property serves as a cache for external use,
                    // so that recalculations can be avoided.
                    const newTransform = TransformMod.combine(correctedTransform, inLocalTransform);
                    testTransform(newTransform);
                    modX.#absoluteTransform = newTransform;

                    // Descendands will be updated.
                    updateInnerTransform(modX, newTransform);
                }
            }
        }

        updateInnerTransform(this, this.getAbsTransform());
    }

    getAbsTransform() {
        return structuredClone(this.#absoluteTransform);
    }
}