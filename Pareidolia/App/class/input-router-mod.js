/*****
** The InputRouterMod throws input it receives to a desired InputReceiverMod.
** Early receivers are HTML Elements with a "UI" purpose (menu panels), for which desired receiver order can be detected.
** A late receiver receives input if nothing else handled the specific before. Commonly a game character.
** If nothing handled the input, the router itself may perform actions.
*****/
class InputRouterMod extends ListenerMod {
    #earlyReceivers = [];
    #lateReceiver = null;
    #pointerPos = { x: 0, y: 0 }

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        /* Events */

        this.listen(window, "keyup", this.actOnKeyUp, { bind: this });
        this.listen(window, "keydown", this.actOnKeyDown, { bind: this });
        this.listen(window, "mousemove", this.actOnMouseMove, { bind: this });
    }
	
	prepareRemoval() {
        this.#earlyReceivers = [];
        this.setLateReceiver(null);

        super.prepareRemoval();
    }

    routeInput(inInput) {
        // inInput:     Object describing input key, modifiers.
        // unhandled input is sent again, to another receiver. 
        inInput.handled = false;

        // Route through ordered early receivers.
        for (const receiverX of this.getEarlyReceivers()) {
            if (inInput.handled) {
                console.debug("input handled by early receiver:");
                console.debug(receiverX);
                break;
            }

            // TODO I think I should route input like this to elements that are "in front of you" (drawn over other elements).
            // Currently I'm just doing a basic check on position in the HTML tree and skipping other factors like z-index, visibility etc.
            // If you arrive at a menu panel with buttons on it, you obviously want an additional check to get the "preferred button".
            // This button is usually the last one navigated to on that menu panel.
            // I suppose the menu panel could route input further to its "prefered inner widget", or handle it itself if that doesn't exist.
            // Possible TODO make part of game loop. Input is now routed whenever received. Might be good though.

            receiverX.receiveInput(inInput);
        }
        if (inInput.handled) {
            return;
        }
        
        // If still not handled, route through the late receiver.
        if (this.getLateReceiver() != null) {
            this.getLateReceiver().receiveInput(inInput);
        }
        if (inInput.handled) {
            console.debug("input handled by late receiver:");
            console.debug(this.getLateReceiver());
            return;
        }

        // If still not handled, route through self (global app interactions).
        if (inInput.bIsDown) {
            if (inInput.key == "s" && inInput.ctrlKey === true) {
                // -- Save Progress --
                // I want to implement ctrl+s, and avoid the browser's "save this HTML page" that we have no use for.
                // Of course this only works with window in focus (not console etc.)
                // It's just a utility to have keyboard users save their progress quickly without having to click the save button.
                if (app.isUserdataSetupComplete()) {
                    // Export all data to progress.json
                    app.userdataPorterMod.exportProgressJson();
                }
            }
            else if (inInput.key == "Escape") {
                // -- Open Menu --
                const levelX = AppUtils.getLevel();
                if (levelX != null) {
                    if (levelX.hasStory()) {
                        levelX.unloadStory();
                    }
                    else {
                        levelX.loadStory('Test');
                    }
                }
            }
        }
    }

    updateEarlyReceiverOrder() {
        // TODO check if sorted correctly.
        const isElemBPostAInHTMLAsSortFunc = function(inA, inB) {
            // -1 == elemB is drawn later.
            return inA.compareDocumentPosition(inB) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
        };

        this.getEarlyReceivers().sort((a, b) => isElemBPostAInHTMLAsSortFunc(a, b));
    }

    getEarlyReceivers() {
        return this.#earlyReceivers;
    }
    
    getLateReceiver() {
        return this.#lateReceiver;
    }

    setLateReceiver(inInputReceiverMod) {
        if (inInputReceiverMod?.getEarlyElement() != null) {
            console.error("Can't set early receiver as late receiver.");
            return;
        }

        this.#lateReceiver = inInputReceiverMod;
    }

    registerReceiver(inInputReceiverMod) {
        if (inInputReceiverMod.getEarlyElement() != null) {
            this.getEarlyReceivers().push(inInputReceiverMod);
            this.updateEarlyReceiverOrder();
        }
    }

    unregisterReceiver(inInputReceiverMod) {
        if (inInputReceiverMod == this.getLateReceiver()) {
            this.setLateReceiver(null);
        } 
        else {
            this.#earlyReceivers = this.getEarlyReceivers().filter((x) => x != inInputReceiverMod);
            this.updateEarlyReceiverOrder();
        }
    }

    getPointerPos() {
        return this.#pointerPos;
    }

    /* Events */

    actOnKey(inEvent, bIsDown) {
        const inputObj = { 
            // Pointer info.
            x:              inEvent.x,
            y:              inEvent.y,
            // General info
            type:           inEvent.type,
            bIsDown:        bIsDown,
            key:            inEvent.key,
            keyCode:        inEvent.keyCode,
            repeat:         inEvent.repeat,
            shiftKey:       inEvent.shiftKey,
            altKey:         inEvent.altKey,
            ctrlKey:        inEvent.ctrlKey,
        };
        // console.log(inEvent);
        this.routeInput(inputObj);
    }

    actOnKeyUp(inEvent) {
        inEvent.preventDefault();

        this.actOnKey(inEvent, false);
    }

    actOnKeyDown(inEvent) {
        // TODO review. I'm currently not respecting default tab navigation.
        // While supported by the base of the app (header, footer, Ferret Tale framework etc.),
        // It would interfere with input routing. Deal with this how?

        const respectBrowserCommandKeys = ["F5", "F11", "F12"];
        if (respectBrowserCommandKeys.includes(inEvent.key)) {
            // Can respect some browser commands. 
            // Some will bypass entirely (like Alt F4).
            return;
        }

        inEvent.preventDefault();

        this.actOnKey(inEvent, true);
    }

    actOnMouseMove(inEvent) {
        // TODO no way to directly get input / pointer data from window?
        this.#pointerPos.x = inEvent.x;
        this.#pointerPos.y = inEvent.y;
        this.actOnKey(inEvent, null);
    }
}