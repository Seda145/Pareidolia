/*****
** Mod for Pawn Mod, so that it can be controlled by AI.
*****/
class AIMod extends Mod {
    #moveTimestamp = document.timeline.currentTime;
    #moveDirection = { x: 0, y: 0 };

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.addModProp(ListenerMod);
        this.listenerMod.listen(AppUtils.getGameLoopDispatcherElement(), EGameLoop.ai, this.actOnGameLoop);

        // TODO injectable and central management for override state, or, just the pawn picking itself.
        this.getParentMod().setLookDirectionOverride(EPawnLookDirection.walk);
    } 

    prepareRemoval() {
        this.getParentMod().setLookDirectionOverride(null);
        
        super.prepareRemoval();
    }
	
    getAiProcessor() {
        return this.getParentMod();
    }

    getMoveTimestamp() {
        return this.#moveTimestamp;
    }

    getMoveDirection() {
        return this.#moveDirection;
    }

    /* Events */

    actOnGameLoop(inEvent) {
        // Inject behavior tree(s) and control aiProcessor with it by calling its methods.
        // TODO ai model injection.
        // TODO requestMovePath (AStar). I've been thinking of a central navigator (move intention) map to store AStar paths on, and update dynamically only when required.
        // - Because that is still some steps ahead, I'm currently just doing very simple delimited random movement for the idea.

        if (this.getParentMod() == null) {
            return;
        }

        const delimiter = 1000 | 0;
        if (inEvent.timeData.timestamp - this.getMoveTimestamp() > delimiter) {
            this.#moveTimestamp = inEvent.timeData.timestamp;

            // Update walk cycle.
            let bWalk = Math.random() < 0.3;
            if (bWalk) {
                this.getMoveDirection().x = Math.random() * 2 - 1;
                this.getMoveDirection().y = Math.random() * 2 - 1;
            }
            else {
                this.getMoveDirection().x = 0;
                this.getMoveDirection().y = 0;
            }
        }

        this.getParentMod().moveInDirection(this.getMoveDirection().x, this.getMoveDirection().y);
    }
}