/*****
** TimeMod which tracks ingame time progression from a moment set by setTimestamp.
*****/
class TimeMod extends ListenerMod {
    #timestamp = document.timeline.currentTime;

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        /* Events */

        this.listen(AppUtils.getGameLoopDispatcherElement(), EGameLoop.time, this.actOnGameLoop, { bind: this });
    } 

    getTimestamp() {
        return this.#timestamp;
    }
    
    setTimestamp(inTimestamp) {
        this.#timestamp = inTimestamp;
    }

    /* Events */

    actOnGameLoop(inEvent) {
        this.setTimestamp(this.getTimestamp() + (inEvent.timeData.deltaSeconds * 1000));
    }
}

// TODO date / date time conversion util / getters / setters.