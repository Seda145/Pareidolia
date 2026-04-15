/*****
** Camera mod is used to implement camera effects and visibility logic.
** fov (field of view) marks how many degrees the camera can see.
** cameraTrackMode is used to calculate an offset for where the viewport should anchor to the camera position.
** Camera visibility is a modular system. If you can see all, or fov, or by line trace, is up to you.
** Camera itself does not handle rendering (see Viewport).
*****/
class CameraMod extends TransformMod {
    // Currently using the cam as an info source for top down rendering (viewport), 
    // so I prefer a default more human-like FOV than the common "30-90 first person fov" style cams.
    // See what works best for gameplay / rendering.
    #fov = 160;
    #cameraTrackMode = ECameraTrackMode.self;

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        if (inPrepData.fov != null) {
            this.setFOV(inPrepData.fov);
        }
        if (inPrepData.cameraTrackMode != null) {
            this.setCameraTrackMode(inPrepData.cameraTrackMode);
        }
    } 

    getFOV() {
        return this.#fov;
    }

    setFOV(inFOV) {
        this.#fov = MathUtils.clamp(inFOV, 0, 360);
    }

    isInFOV(inTargetAbsPosObj) {
        // Get direction from current position to target.
        const toTargetNormal = MathUtils.normalize2D(MathUtils.minVector2D(inTargetAbsPosObj, this.getAbsTransform()));
        // Turn abs rotZ into a vector.
        const rotZNormal = MathUtils.normalize2D(MathUtils.rotateVector2DCounter({ x: 0, y: -1 }, this.getAbsRotZ()));
        // If direction matches the direction we are looking at (mathes "somewhat" (using FOV as margin)), then it's within FOV.
        // dot 1 	fov 0       OR  dot 2	fov 0
        // dot 0	fov 180     OR  dot 1	fov 180
        // dot -1	fov 360     OR  dot 0	fov 360
        const fact = MathUtils.dotProduct2D(toTargetNormal, rotZNormal) + 1;
        // I just map dot to a 0 - 2 range and match it to FOV 0 - 360, where 0 is in front and 360 is behind.
        const onField = 360 - (fact * 180);
        return this.getFOV() >= onField;
    }

    getCameraTrackMode() {
        return this.#cameraTrackMode;
    }

    setCameraTrackMode(inMode) {
        this.#cameraTrackMode = inMode;
    }

    canSee(inTargetAbsPosObj) {
        return (
            this.isInFOV(inTargetAbsPosObj) 
            && !AppUtils.getTraceMap().traceLine(this.getAbsTransform(), inTargetAbsPosObj, ETraceMode.simple, EDebugCategory.camVisibilitytrace)
        );
    }
}


// TODO merge with a SenseMod? (audio visual pawn sense)
