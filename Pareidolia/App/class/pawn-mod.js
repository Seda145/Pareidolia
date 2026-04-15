/*****
** This is an object that will be controlled by a player or AI. Usually it is rendered. A "Game Character".
*****/
class PawnMod extends TransformMod {
    #lookDirection = EPawnLookDirection.pointer;
    #lookDirectionOverride = null;
    #keysDown = new Set();

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // TODO preset building, factories, or injection, for building combination Mods like Pawn.
        // TODO Further implement offline / online states of Mods that are always present but conditionally / partially required (look at VisualMod).

        // Visual.
        // TODO Visual tree complexity (layered / animated Visuals. They can already move relative to a parent Visual through TransformMod.)
        // So TODO use prepdata to pass in advanced configs? (Visual tree presets, anim presets, behavior trees, sound list etc.?).
        this.addModProp(VisualMod, null, { size: inPrepData.size ?? 32, texture: inPrepData.texture, align: EVisualAlign.center });

        // Camera.
        this.addModProp(CameraMod, null, { cameraTrackMode: ECameraTrackMode.selfAndPointer });
        // this.addModProp(CameraMod, null, { cameraTrackMode: inPrepData.self });

        // Navigator.
        this.addModProp(NavigatorMod, null, { possessedTransformMod: this });

        // Possess.
        this.addModProp(PossessMod);

        // When done, set the parent transform which will update everything down the Mods tree.
        this.setTransform(inPrepData.spawnTransform);
    } 

    getLookDirection() {
        return this.#lookDirection;
    }

    setLookDirection(inLookDirection) {
        this.#lookDirection = inLookDirection;
    }

    getLookDirectionOverride() {
        return this.#lookDirectionOverride;
    }

    setLookDirectionOverride(inLookDirection) {
        this.#lookDirectionOverride = inLookDirection;
    }

    getKeysDown() {
        return this.#keysDown;
    }

    processInput(inInput) {
        // Currently Pawn is the input processor.
        // TODO could add in an input processor mod, but if just specific pawn logic it would not be reusable.
        // Probably if input gets more exciting than walking aswd (airplanes, cars etc.), movement models, things are going to get a refactor.

        if (inInput.repeat) {
            // What we are interested in is tracking if a key is still down, or when its up / down state changes.
            // Not interested in repeats. They are caused by holding down a key.
            return;
        }

        if (!inInput.bIsDown) {
            this.getKeysDown().delete(inInput.key);
        }
        else {
            this.getKeysDown().add(inInput.key);
        }

        // Calc walk direction.
        let walkX = 0;
        let walkY = 0;
        for (const keyX of this.getKeysDown()) {
            if (keyX == "w") {
                walkY = -1;
            }
            else if (keyX == "s") {
                walkY = 1;
            }
            else if (keyX == "a") {
                walkX = -1;
            }
            else if (keyX == "d") {
                walkX = 1;
            }
        }
        
        this.moveInDirection(walkX, walkY);
    }

    moveInDirection(inX, inY) {
        // Normalize vector (so pressing s and d at same time does not generate a longer vector).
		let walkDirection = MathUtils.normalize2D({ x: inX, y: inY });
        // console.log(walkDirection);

        // Without adding too many layers directly, I now store 2 variables to allow a preferred default state and a forced state.
        // For example, a Pawn might want to look towards the cursor, but an AI controlled Pawn or cutscene overrides this temporarily.
        // TODO central manager to pick such state (what if it's AI controlled in a cutscene and both conflict?).
        const lookDirectionToUse = this.getLookDirectionOverride() ?? this.getLookDirection();

        // Update look direction immediately.
        // TODO different modes per VisualMod layer (animated, look at pointer, look at walk direction etc.)
        // TODO different sub modes (horizontal, diagonal, exact).
        // TODO rotation model.
        {
            switch(lookDirectionToUse) {
                case (EPawnLookDirection.walk):
                    if (MathUtils.getVector2DLength(walkDirection) > Number.EPSILON) {
                        let targetRadians = MathUtils.vector2DToRadians(walkDirection);
                        // TODO avoid required 90 deg addition?
                        targetRadians = MathUtils.addRotRadians(targetRadians, MathUtils.degreesAsRadians(90));
                        this.setRotZ(targetRadians);
                    }
                    break;
                case (EPawnLookDirection.pointer):
                    if (this.visualMod.isOnline()) {
                        const pointerPos = AppUtils.getInputRouter()?.getPointerPos() ?? { x: 0, y: 0};
                        let visualPos = this.visualMod.elementMod.getElement().getBoundingClientRect();
                        // Get center of rendered visual.
                        // TODO Currently there's a lot of calc between abs / rel pos, rendered visual pos etc. (viewport etc.) going on. Improve?
                        visualPos.x += this.visualMod.getSize() / 2;
                        visualPos.y += this.visualMod.getSize() / 2;
                        const targetVec = { x: pointerPos.x - visualPos.x, y: pointerPos.y - visualPos.y };
                        const targetNormal = MathUtils.normalize2D(targetVec);
                        let targetRadians = MathUtils.vector2DToRadians(targetNormal);
                        // TODO avoid required 90 deg addition?
                        targetRadians = MathUtils.addRotRadians(targetRadians, MathUtils.degreesAsRadians(90));
                        this.setRotZ(targetRadians);
                    }
                    break;
            }
        }

        // Calc distance into direction.
        // TODO speed and curves etc. "the movement behavior model".
        // TODO vectors within 1 grid space.
        // TODO navigator awareness of VisualMod size and center.
        // TODO read input state during loop, not trigger by key repeat.
        // TODO read keys pressed at same time (up left) if implementing diagonal.
        // TODO allow partial vector movement (move X of total towards wall).
        // TODO movement model.
        
        // Distance per second.
        const distance = CoordKeyUtils.getAbsPerKeyUnit() * 3;
        // Turning walkDirection into the walk addition.
        walkDirection.x *= distance;
        walkDirection.y *= distance;

        this.navigatorMod.requestMoveAddition(walkDirection.x, walkDirection.y);
    }
}

// TODO pawn factory.