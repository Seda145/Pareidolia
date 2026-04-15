/*****
** Used in combination with a page or panel, one that implements a response to this field.
** This class automatically process input through provided display, validation logic.
*****/
class ConfigFieldCheckboxMod extends ConfigFieldMod {
	prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);
		
        this.listenerMod.listen(this.getInputElement(), 'keyup', this.actOnChange);
    }

    getHTMLTemplate() {
        return `
<label class="config-field-mod config-field-checkbox-mod">
    <span></span>
    <input type="checkbox">
</label>
        `;
    }

    setValue(inValue, inIsUserChange) {
        // Event "change" seems to trigger only when the user finishes editing the field,
        // not when loading a value through code. This is useful to avoid a loop.

        const oldValidatedValue = this.getValidatedValue();

        // inValue is always expected to be bool.
        // When input from the user, this should already be so. 
        // When loaded from JSON, it can be anything.
        this.validatedValue = inValue === true;
        this.getInputElement().checked = this.validatedValue;

        let userChangeEvent = new Event('user-change', { bubbles: false });
        userChangeEvent.configField = this;
        userChangeEvent.oldValidatedValue = oldValidatedValue;
        userChangeEvent.isUserChange = inIsUserChange;
        this.dispatcherMod.dispatch(userChangeEvent);
    }

    actOnChange() {
        this.setValue(this.getInputElement().checked, true);
    }

    actOnKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnChange();
        }
    }
}