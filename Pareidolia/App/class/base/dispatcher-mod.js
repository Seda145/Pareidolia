/*****
** Mod which adds dispatcher functionality to a parent Mod.
** See (Mod).
*****/
class DispatcherMod extends ElementMod {
    getHTMLTemplate() {
        return `<div class="dispatcher-mod"></div>`;
    }

    dispatch(inEvent) {
        this.getElement().dispatchEvent(inEvent);
    }
}