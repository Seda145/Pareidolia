/*****
** Mod which helps with navigating a movement requests. Specifically, it validates a movement request.
*****/
class NavigatorMod extends Mod {
    #moveAddition = { x: 0, y: 0 };
    #possessedTransformMod = null;

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // This mod is not added here, but referenced so that we can control it.
        this.#possessedTransformMod = inPrepData.possessedTransformMod;

        /* Events*/

        const listenerMod = this.addMod(ListenerMod);
        listenerMod.listen(AppUtils.getGameLoopDispatcherElement(), EGameLoop.navigator, this.actOnGameLoop);
    } 

    prepareRemoval() {
        this.#possessedTransformMod = null;

        super.prepareRemoval();
    }

    getPossessedTransformMod() {
        return this.#possessedTransformMod;
    }

    getMoveAddition() {
        return this.#moveAddition;
    }

    clearMoveAddition() {
        this.#moveAddition.x = 0;
        this.#moveAddition.y = 0;
    }

    requestMoveAddition(inX, inY) {
        this.#moveAddition.x = inX;
        this.#moveAddition.y = inY;
    }

    /* Events*/

    actOnGameLoop(inEvent) {
        // Don't clear automatically. Example use: Then we can continue until an input key is released.
        // this.clearMoveAddition();

        if (this.getPossessedTransformMod() == null) {
            // Nothing to control.
            return;
        }

        if (MathUtils.isNearlyEqual(this.getMoveAddition().x, 0) && MathUtils.isNearlyEqual(this.getMoveAddition().y, 0)) {
            // Quit early to avoid calculations. We're not moving.
            return;
        }

        const moveX = this.getMoveAddition().x * inEvent.timeData.deltaSeconds;
        const moveY = this.getMoveAddition().y * inEvent.timeData.deltaSeconds;

        // TODO just use the TransformMod struct everywhere?
        const curAbsTrans = this.getPossessedTransformMod().getAbsTransform();
        const targetAbs = TransformMod.combine(curAbsTrans, TransformMod.makeFromLoc(moveX, moveY));
        
        if (!AppUtils.getTraceMap().traceLine(this.getPossessedTransformMod().getAbsTransform(), targetAbs, ETraceMode.simple, EDebugCategory.navigatorTrace)) {
            // Navigatable check is currently simple:
            // 1. Is the abs coord within coord key space (between min and max)?
            // 2. Is the coord key on the level map.
            // 3. Do a trace from start to target (so I avoid jumping the grid diagonally or by large distance.)
            this.getPossessedTransformMod().setTransform(targetAbs);
            // TODO shorten move vector to remain within trace hit distance, instead of cancelling it out entirely.
        }
    } 
}