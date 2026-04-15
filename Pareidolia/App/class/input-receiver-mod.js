/*****
** Mod which registers to the input router to receive input.
** When input is routed to this Mod, input is sent to the parent Mod for processing.
*****/
class InputReceiverMod extends Mod {
    #earlyElement = null;

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.#earlyElement = inPrepData.earlyElement;

        AppUtils.getInputRouter().registerReceiver(this);
    } 
	
	prepareRemoval() {
        AppUtils.getInputRouter()?.unregisterReceiver(this);
        this.#earlyElement = null;

        super.prepareRemoval();
    }

    getInputProcessor() {
        return this.getParentMod();
    }

    getEarlyElement() {
        return this.#earlyElement;
    }

    receiveInput(inInput) {
        this.getInputProcessor()?.processInput(inInput);
    }
}