/*****
** Used with HelpPage. 
** Parent element must be <ul>.
** This class acts as anchor link to HelpItem on HelpPage, without modding URL.
*****/
class HelpItemLinkMod extends ElementMod {
    #helpItem = null;

	prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);
		
        this.#helpItem = inPrepData.helpItem;

        const eHelpTitleA = this.getElement().querySelector("a");
        eHelpTitleA.innerText = inPrepData.title;

        /* Events */

        const listenerMod = this.addMod(ListenerMod);
        listenerMod.listen(eHelpTitleA, "click", this.actOnClick);
        listenerMod.listen(eHelpTitleA, "keyup", this.actOnKeyUp);
    }

    prepareRemoval() {
		this.#helpItem = null;			

        super.prepareRemoval();
    }

    getHTMLTemplate() {
        return `<li class="help-item-link-mod"><p><a tabindex="0"></a></p></li>`;
    }

    getHelpItem() {
        return this.#helpItem
    }

    /* Events */

    actOnClick() {
        this.getHelpItem()?.scrollTo();
    }

    actOnKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnClick();
        }
    }
}
