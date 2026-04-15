/*****
** The window through which you view the game world. 
** A camera must be referenced to look "through". The viewport can hop from camera to camera.
** Additionally, it handles the rendering process.
** Objects within draw distance are rendered relative to the viewport (not the entire level is rendered).
*****/
class ViewportMod extends ElementMod {
    #levelTiles = new Map();
    #visuals = new Map();
    #activeCamera = null;
    // Draw distance from center of view (simply grid spaces, so it's not a circle).
    #drawDistanceGridUnit = 5;
    #drawDistance = this.#drawDistanceGridUnit * CoordKeyUtils.getAbsPerKeyUnit();
    // viewportSize must end up > 0. Drawn edges outside visible viewport exist for changing offline / online state invisibly.
    #viewportEdge = 2 * CoordKeyUtils.getAbsPerKeyUnit();
    #viewportSize = (this.getDrawDistance() * 2) - this.#viewportEdge;

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // Shrink all edges by 1, so that eViewportInner is larger (element can scroll a bit).
        this.getElement().style.width = `${this.getViewportSize()}px`;
        this.getElement().style.height = `${this.getViewportSize()}px`;      

        const eViewportInner = this.getElement().querySelector(".viewport-inner");
        eViewportInner.style.width = `${this.getViewportSize() + this.getViewportEdge()}px`;
        eViewportInner.style.height = `${this.getViewportSize() + this.getViewportEdge()}px`;

        // Add mod once to prepare for visual updates.
        this.addModProp(ListenerMod);
        this.listenerMod.listen(AppUtils.getGameLoopDispatcherElement(), EGameLoop.render, this.actOnGameLoop);

        // TODO When I make a central manager for UI, I can easily change cursor class based on what's showing.
        this.addModProp(CursorMod, null, { eCursorParent: this.getElement(), cursorClass: 'game' });
    } 
	
	prepareRemoval() {
        this.#visuals.clear();
        this.setActiveCamera(null);
        
        super.prepareRemoval();
    }

    getHTMLTemplate() {
        return (`
<div class="viewport-mod">
    <div class="viewport-inner">

    </div>
</div>
        `);
    }
    
    getVisuals() {
        return this.#visuals;
    }    

    getDrawDistanceGridUnit() {
        return this.#drawDistanceGridUnit;
    }

    getDrawDistance() {
        return this.#drawDistance;
    }

    getViewportEdge() {
        return this.#viewportEdge;
    }

    getViewportSize() {
        return this.#viewportSize;
    }

    getActiveCamera() {
        return this.#activeCamera;
    }

    setActiveCamera(inCamera) {
        this.#activeCamera = inCamera;
    }

    actOnGameLoop(inEvent) {
        // Not checking elementMod here because we extend from it (it's not going null before the game loop listener during prepareRemoval).
        // TODO way to further reduce checks if everything is a component (Mod)?
        if (this.getActiveCamera() == null) {
            return;
        }

        // Find cam target.
        // This is where the cam wants us to look (its own absolute position, or modified.).
        let camAbs = { x: 0, y: 0};
        {
            switch (this.getActiveCamera().getCameraTrackMode()) {
                case (ECameraTrackMode.self): 
                    camAbs = this.getActiveCamera().getAbsTransform();
                    break;
                case (ECameraTrackMode.selfAndPointer): {
                    const pointerPos = AppUtils.getInputRouter()?.getPointerPos() ?? { x: 0, y: 0};
                    const thisRect = this.getElement().getBoundingClientRect();
                    const pointerDiff = { x: pointerPos.x - (thisRect.x + thisRect.width / 2), y: pointerPos.y - (thisRect.y + thisRect.height / 2) };
                    const pointerDiffLength = MathUtils.getVector2DLength(pointerDiff);
                    const normalPointerDiff = { x: pointerDiffLength > 0 ? pointerDiff.x / pointerDiffLength : 0, y: pointerDiffLength > 0 ? pointerDiff.y / pointerDiffLength : 0 };

                    camAbs = this.getActiveCamera().getAbsTransform();
                    const maxAddition = CoordKeyUtils.getAbsPerKeyUnit() / 2;
                    camAbs.x += normalPointerDiff.x * (Math.min(maxAddition, pointerDiffLength));
                    camAbs.y += normalPointerDiff.y * (Math.min(maxAddition, pointerDiffLength));
                    break;
                }
                default:
                    console.error('Camera track mode not implemented.');
            }
        }

        // Find view target.
        // This is where the viewport should look at (scroll to) within its own coordinate bounds (a viewport is not as big as the level).
        let viewTarget = { x: 0, y: 0};
        let remLeft = 0;
        let remTop = 0;
        {
            // Add half size of self to the target position to center the target on screen.
            // I need to calculate how much space to remove for positioning elements in front of the camera rendering just part of a level.
            remLeft = Math.max(0, camAbs.x - (this.getDrawDistance()));
            remTop = Math.max(0, camAbs.y - (this.getDrawDistance()));
            const camRel = { x: camAbs.x - remLeft, y: camAbs.y - remTop };
            viewTarget = { x: camRel.x - (this.getElement().offsetWidth / 2), y: camRel.y - (this.getElement().offsetHeight / 2) };
        }

        // Scroll self to camera position.
        this.getElement().scrollTo(viewTarget.x, viewTarget.y);

        // Build arrays of level spaces that do and don't exist on levelMap within our draw distance. Uses its grid unit, not abs positions.
        const camAbsKeyObj = CoordKeyUtils.getAbsCoordAsKeyCoordObj(camAbs);
        const levelSpaceExist = [];
        {
            for (let i = camAbsKeyObj.x - this.getDrawDistanceGridUnit(); i <= camAbsKeyObj.x + this.getDrawDistanceGridUnit(); i++) {
                for (let k = camAbsKeyObj.y - this.getDrawDistanceGridUnit(); k <= camAbsKeyObj.y + this.getDrawDistanceGridUnit(); k++) {
                    if (!CoordKeyUtils.canMakeKey(i, k)) {
                        continue;
                    }

                    const checkKey = CoordKeyUtils.makeKey(i, k);
                    if (AppUtils.getLevel().getLevelMap().has(checkKey)) {
                        // The spaces that exist on levelMap within our draw distance.
                        levelSpaceExist.push(checkKey);
                    }
                }
            }
        }

        // Figure out what level spaces we can actually see from our active camera (rough sketch).
        const canSeelevelSpace = new Set();
        {
            for (const spaceKeyX of levelSpaceExist) {
                const absObj = CoordKeyUtils.getKeyCoordAsAbsCoord(spaceKeyX);
                if (this.getActiveCamera().canSee(absObj)) {
                    canSeelevelSpace.add(spaceKeyX);
                }
            }

            const camKeyCoord = CoordKeyUtils.getAbsCoordAsKeyCoord(this.getActiveCamera().getAbsTransform());
            // It should be in here if the cam is valid, but I check anyway.
            if (levelSpaceExist.includes(camKeyCoord)) {
                // I add the cam position so that the cam itself (and space its on) won't be marked invisible.
                // I had that issue when I moved the cam to the corner of a room and looked to the wall (FOV based visibility couldn't see room).
                canSeelevelSpace.add(camKeyCoord);
            }
        }

        // I could render the entire room or hallway if one space in it is visible.
        // const canSeeSpaceIds = new Set();
        // {
        //     for (const levelSpaceKey of canSeelevelSpace) {
        //         const spacePlace = AppUtils.getLevel().getLevelMap().get(levelSpaceKey);
        //         canSeeSpaceIds.add(spacePlace.spaceId)
        //     }

        //     for (const spaceKeyX of levelSpaceExist) {
        //         const spacePlace = AppUtils.getLevel().getLevelMap().get(spaceKeyX);
        //         if (canSeeSpaceIds.has(spacePlace.spaceId)) {
        //             canSeelevelSpace.add(spaceKeyX);
        //         }
        //     }
        // }

        // TODO so currently I decided to just put VisualMods in draw distance online and alter visibility / style based on other factors (spaceID grouping visibility etc.)
        // I'm thinking it would be nice to remember what spaceIds have been seen so that those tiles never fade out entirely. Review later.
        // TODO also would like to implement pawn FOV to influence this.

        // Update level tiles.
        {
            const getTileTex = function(inBiome) {
                switch(inBiome) {
                    case(ELevelBiome.simpleRooms):
                        return "tile_simple_rooms.png";
                    case(ELevelBiome.field):
                        return "tile_field.png";
                    case(ELevelBiome.forest):
                        return "tile_forest.png";
                    case(ELevelBiome.cave):
                        return "tile_cave.png";
                    case(ELevelBiome.water):
                        return "tile_water.png";
                    default:
                        console.error(`Biome not implemented: ${inBiome}`);
                }
            }

            // Clean up level tiles generated before, if required.
            {
                let levelTileKeysToDelete = [];
                for (const keyX of this.#levelTiles.keys()) {
                    if (!levelSpaceExist.includes(keyX)) {
                        levelTileKeysToDelete.push(keyX);
                    }
                }
                for (const keyX of levelTileKeysToDelete) {
                    this.#levelTiles.get(keyX).destroy();
                    this.#levelTiles.delete(keyX);
                }
                levelTileKeysToDelete = [];
            }

            // Build new level tiles if required.
            {
                for (const keyX of levelSpaceExist) {
                    if (this.#levelTiles.has(keyX)) {
                        // Tile already exists.
                        continue;
                    }

                    const placeAtCoord = AppUtils.getLevel().getLevelMap().get(keyX);
                    if (placeAtCoord == null) {
                        continue;
                    }

                    const visMod = this.addMod(VisualMod, { size: CoordKeyUtils.getAbsPerKeyUnit(), texture: getTileTex(placeAtCoord.biome) });
                    const absAtCoord = CoordKeyUtils.getKeyCoordAsAbsCoord(keyX);
                    visMod.setTransform(TransformMod.makeFromLoc(absAtCoord.x, absAtCoord.y));
                    visMod.setZIndex(-1);
                    visMod.renderType = EViewportRenderType.tile;
                    this.#levelTiles.set(keyX, visMod);
                }
            }
        }


        // With all VisualMods present, decide what to render on camera.
        const nThis = this;
        const eViewportInner = this.getElement().querySelector(".viewport-inner");

        const isWithinDrawBounds = function(inAbsPos) {
            return inAbsPos.x >= camAbs.x - nThis.getDrawDistance()
                && inAbsPos.x <= camAbs.x + nThis.getDrawDistance()
                && inAbsPos.y >= camAbs.y - nThis.getDrawDistance()
                && inAbsPos.y <= camAbs.y + nThis.getDrawDistance();
        };

        for (let visX of this.getVisuals().values()) {
            visX.setIsOnline(isWithinDrawBounds(visX.getAbsTransform()));

            if (visX.isOnline()) {
                if (visX.elementMod.getElement().parentElement == null) {
                    eViewportInner.append(visX.elementMod.getElement());
                }

                // Tile detail texturing testing.
                {
                    if (visX.renderType == EViewportRenderType.tile) {
                        let newBrightness = 1;

                        // Checkered. TODO detail textures and optimizing.
                        const visXKeyCoordObj = CoordKeyUtils.getAbsCoordAsKeyCoordObj(visX.getAbsTransform());
                        const bYEven = visXKeyCoordObj.y % 2 == 0;
                        const bAlt = (visXKeyCoordObj.x + (bYEven ? 1 : 0)) % 2 == 0;
                        if (bAlt) {
                            newBrightness = 0.92;
                        }

                        // Sine 2D. TODO detail textures and optimizing. Could look well on outdoor grass / forest biome.
                        if (visX.renderType == EViewportRenderType.tile) {
                            const visXKeyCoordObj = CoordKeyUtils.getAbsCoordAsKeyCoordObj(visX.getAbsTransform());
                            const spreadFact = 10;
                            const effectReductionFact = 7;
                            newBrightness -= ((Math.sin((visXKeyCoordObj.x + visXKeyCoordObj.y / spreadFact)) + 1 ) / 2) / effectReductionFact;
                        }

                        // TODO I'm thinking that transitioning randomized brightness could look like a rain effect on the grid.
    
                        // Set new brightness.
                        visX.elementMod.getElement().style.filter = `brightness(${newBrightness})`;
                    }
                }

                // Instead of marking tiles completely offline, I can process them as dark space. Prevents tile popping.
                const bCanSee = canSeelevelSpace.has(CoordKeyUtils.getAbsCoordAsKeyCoord(visX.getAbsTransform()));
                const newTranslateX = `${Math.floor(visX.getAbsTransform().x - remLeft + visX.getAlignOffset())}px`;
                const newTranslateY = `${Math.floor(visX.getAbsTransform().y - remTop + visX.getAlignOffset())}px`;
                const newTranslateXY = `${newTranslateX} ${newTranslateY}`;
                const newRot = `${visX.getAbsRotZ()}rad`;
                const curOpacity = visX.elementMod.getElement().style.opacity != '' ? parseFloat(visX.elementMod.getElement().style.opacity) : 0;

                const curveOpacityUp = function(input, delay, p=2) {
                    // Avoid 0 division.
                    delay = MathUtils.isNearlyEqual(1, delay) ? delay + Number.EPSILON : delay;
                    return (input <= delay) ? 1 : 1 - Math.pow((input - delay) / (1 - delay), p);
                }

                const deltaScaled = function(inVal) {
                    return inVal * inEvent.timeData.deltaSeconds;
                }

                // TODO check formulas, would rather say 200ms delay, 100ms duration etc. The CSS way.
                // Also: I tested this the "css way" and had 40 FPS drops when I used css class or css opacity transition.
                // Besides opacity, I tried the same with filter brightness (worse FPS) and with scale (slightly better fps.)
                // I thought doing it manually (below) should be worse, but surprise now I'm actually getting a stable 60FPS.
                // TODO: I clamp value a bit to avoid the curve getting 'stuck'. Better way?
                let scaledOpacAdd = 0;
                if (bCanSee) {                
                    const delayFact = 0.2;
                    const speed = deltaScaled(2);
                    scaledOpacAdd = speed * Math.max(0.0001, curveOpacityUp(curOpacity, delayFact));  
                }
                else {
                    const delayFact = 0.8;
                    const speed = deltaScaled(1);
                    scaledOpacAdd = speed * Math.max(0.0001, curveOpacityUp(curOpacity, delayFact));
                } 
                scaledOpacAdd *= (bCanSee ? 1 : -1);  

                let newOpacity = Math.max(0, Math.min(1, curOpacity + scaledOpacAdd));

                // I could choose to always render tiles with at least some visibility.
                {
                    if (visX.renderType == EViewportRenderType.tile) {
                        newOpacity = Math.max(0.2, newOpacity);
                    }

                    // TODO a "has seen tiles" map so I can choose to render 0 or 0.2?
                }

                let newZIndex = visX.elementMod.getElement().style.zIndex;
                if (parseInt(newZIndex) >= 0) {
                    // TODO.
                    // If we haven't set a custom zIndex at this point (as with tiles), I could do smth custom here.
                    // I'm thinking it would very often look OK to render a higher zIndex on VisualMod trees that render pixels lower on window than another.
                    // This really just depends on camera angle and doesn't work for all cases. So there's a big here.
                    // When I refactor I might end up categorizing layers of zIndexes (objects on ground, tree tops.), then sub indexing.
                    // Rn I want to test with zIndex by pixel position for a "45 deg" ish top down view just because I can.
                    // TODO is there a limit on zIndex?
                    newZIndex = Math.max(0, Math.floor(visX.getAbsTransform().y - remTop));
                }

                visX.elementMod.getElement().style.translate = newTranslateXY;
                visX.elementMod.getElement().style.rotate = newRot;
                visX.elementMod.getElement().style.zIndex = newZIndex;
                // TODO I'd try to skip small changes but flooring opacity to any point breaks curve calculation.
                // visX.elementMod.getElement().style.opacity = Math.floor(newOpacity * 100) / 100;
                visX.elementMod.getElement().style.opacity = newOpacity;
                if (MathUtils.isNearlyEqual(0, newOpacity)) {
                    visX.elementMod.getElement().style.visibility = 'hidden';
                }
                else {
                    visX.elementMod.getElement().style.visibility = 'visible';
                }
            }

            // TODO have smth like a "DetectableMod" track if detected by a PawnMod's "SenseMod" (audio / visual / trace)?

            // TODO build a visibility registry to store behavior and Visual types (tile, pawn) etc?
        }


        // Debug
        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.levelVisuals, visuals: this.getVisuals() });
    }

    registerVisual(inVisualMod) {
        this.getVisuals().set(inVisualMod.getModID(), inVisualMod);
    }

    unregisterVisual(inVisualMod) {
        this.getVisuals().delete(inVisualMod.getModID());
        // A Visual unregistering should mean it is preparing for removal,
        // So I assume it removes its own element from its parent as well.
    }
}