/*****
** Used in combination with a page or panel, one that implements a response to this field.
** This class automatically process input through provided display, validation logic.
*****/
class ConfigFieldMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.addModProp(DispatcherMod);

        this.fieldName = inPrepData.fieldName;
		
		const eTitle = this.getElement().querySelector("span");
        eTitle.innerText = `${inPrepData.displayName}:`;
        eTitle.title = inPrepData.helpText;

        const eInput = this.getInputElement();
        eInput.name = `config-field-${this.fieldName}`;

        this.addModProp(ListenerMod);
        this.listenerMod.listen(eInput, 'change', this.actOnChange);

        this.setValue(AppUtils.getConfigData().getConfigVal(this.fieldName), false);
    }

    getInputElement() {
        // Override if different (textarea etc.)
        return this.getElement().querySelector("input");
    }

    getValidatedValue() {
        return this.validatedValue;
    }

    getDisplayFormattedValue() {
        // Override if different.
        return this.getValidatedValue();
    }

    setValue(inValue, inIsUserChange) {
        // Override. Providing a default implementation here would just get confusing.
    }

    /* Events */

    actOnChange() {
        // Override if different for input element (checkbox etc.)
        this.setValue(this.getInputElement().value, true);
    }
}
