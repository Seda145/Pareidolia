/*****
** The heartbeat of the app. 
** Using animation frame requests, max frames per second lock to your screen's refresh rate.
** Every frame, the game loop runs parts of the app, ordered.
** From here you can pause or run the entire connected process. 
** The game loop calculates and sends the values "fps", "delta seconds" to its sub processes.
** Delta seconds are used as a multiplier for units you use "per second", since those must be framerate independend.
** For example: const speed = 10 * deltaSeconds, gives you a framerate independend speed unit.
*****/
class GameLoopMod extends Mod {
    #prevTimestamp = 0;
    #isPaused = false;
    #delimiterTimestamps = new Map();

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.syncPrevTimestamp();

        this.addModProp(DispatcherMod);
        this.addModProp(AnimationFrameMod);
    }

    syncPrevTimestamp() {
        this.#prevTimestamp = document.timeline.currentTime;
    }

    getPrevTimestamp() {
        return this.#prevTimestamp;
    }

    getDelimiterTimestamps() {
        return this.#delimiterTimestamps;
    }

    isPaused() {
        return this.#isPaused;
    }

    setPaused(inPaused) {
        this.#isPaused = inPaused;
    }

    actOnAnimationFrame(inTimestamp) {
        const nThis = this;
        const timeData = {};
        // Current time.
        timeData.timestamp = inTimestamp;
        // Seconds since last frame.
        timeData.deltaSeconds = (inTimestamp - this.getPrevTimestamp()) / 1000;
        // Frames per second.
        timeData.fps = Math.floor(1 / timeData.deltaSeconds);

        const dispatchEvent = function(inEvent) {
            const event = new Event(inEvent, { bubbles: false });
            event.timeData = timeData;
            nThis.dispatcherMod.dispatch(event);
        }

        const dispatchDelimited = function(inEvent, inDelimiter) {
            const stored = nThis.getDelimiterTimestamps().get(inEvent);
            if (stored == null || inTimestamp - nThis.getDelimiterTimestamps().get(inEvent) > inDelimiter) {
                nThis.getDelimiterTimestamps().set(inEvent, inTimestamp);
                dispatchEvent(inEvent);
            }
        }

        // Update self.
        this.syncPrevTimestamp();

        if (this.isPaused()) {
            // Don't dispatch if paused.
            // Self is updated because we are still tracking browser timestamps.
            return;
        }

        // TODO debugger loop? Multi data watches?
        AppUtils.getDebugger()?.clear(EDebugCategory.trace);
        AppUtils.getDebugger()?.clear(EDebugCategory.camVisibilitytrace);
        AppUtils.getDebugger()?.clear(EDebugCategory.navigatorTrace);

        // Order event dispatching.
        // TODO event limiter per category (update ai x times a second etc.) for optimization.
        dispatchEvent(EGameLoop.time);
        dispatchEvent(EGameLoop.navigator);
        dispatchEvent(EGameLoop.render);
        dispatchEvent(EGameLoop.ai);
        dispatchEvent(EGameLoop.debug);
    }
}