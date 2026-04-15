/*****
** NavItem instructs Navigation to navigate to a page class.
** This widget is used by the header, to display buttons that navigate through the app.
*****/
class NavItemMod extends ElementMod {
	prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);
		
        this.navTitle = inPrepData.navTitle;
        this.getElement().innerText = this.navTitle;

        /* Events */

        this.addModProp(ListenerMod);
        this.listenerMod.listen(this.getElement(), "click", this.actOnClick);
        this.listenerMod.listen(this.getElement(), "keyup", this.actOnKeyUp);
    }

    getHTMLTemplate() {
        return `<span class="nav-item-mod" tabindex="0"></span>`;
    }

    /* Events */

    actOnClick() {
        console.log("Override this method.");
    }

    actOnKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnClick();
        }
    }
}
