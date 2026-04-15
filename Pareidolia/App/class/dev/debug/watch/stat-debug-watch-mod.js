
/*****
** 
*****/
class StatDebugWatchMod extends DebugWatchMod {
    #prevTimestamp = 0;
    
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.syncPrevTimestamp();

        this.addModProp(ElementMod, null, { html: this.getHTMLTemplate() });
        document.body.append(this.elementMod.getElement());
        const elStyle = this.elementMod.getElement().style;
        elStyle.position = 'fixed';
        elStyle.top = '0px';
        elStyle.left = '0px';
        elStyle.zIndex = '1000';
        elStyle.background = '#000000a0';
        elStyle.padding = '10px';
        elStyle.visibility = 'hidden';
    }

    getHTMLTemplate() {
        return (`
<div class="fps-debug-watch-mod">
    <p class="fps-count"></p>
</div>
        `);
    }

    getPrevTimestamp() {
        return this.#prevTimestamp;
    }

    syncPrevTimestamp() {
        this.#prevTimestamp = document.timeline.currentTime;
    }

    watch(inData) {
        super.watch(inData);

        this.elementMod.getElement().style.visibility = 'visible';

        // Currently no need to pass data.
        // Using the watch method to trigger animation frame requests.
        this.addModProp(ListenerMod);
        this.listenerMod.listen(AppUtils.getGameLoopDispatcherElement(), EGameLoop.debug, this.actOnGameLoop);
    }

    clear() {
        super.clear();

        this.listenerMod.destroy();

        this.elementMod.getElement().style.visibility = 'hidden';
        this.elementMod.getElement().querySelector('.fps-count').innerText = '';
    }

    /* Events */

    actOnGameLoop(inEvent) {
        const timeData = inEvent.timeData;

        // Seconds since last frame.
        this.elementMod.getElement().querySelector('.fps-count').innerText = `FPS: ${timeData.fps}`;

        const elStyle = this.elementMod.getElement().style;
        if (timeData.fps < 50) {
            if (timeData.fps < 30) {
                elStyle.color = 'rgba(148, 13, 6, 1)';
            }
            else {
                elStyle.color = 'rgba(189, 226, 5, 1)';
            }
        }
        else {
            elStyle.color = 'rgba(8, 200, 46, 1)';
        }

        // Update self.
        this.syncPrevTimestamp();
    }
}