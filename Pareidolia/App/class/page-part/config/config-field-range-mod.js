/*****
** Used in combination with a page or panel, one that implements a response to this field.
** This class automatically process input through provided display, validation logic.
*****/
class ConfigFieldRangeMod extends ConfigFieldMod {
	prepareCreation(inPrepData) {
		super.prepareCreation(inPrepData);
		
        const eInput = this.getInputElement();
        eInput.min = inPrepData.minValue;
        eInput.max = inPrepData.maxValue;
        eInput.step = inPrepData.stepValue;
    }

    getHTMLTemplate() {
        return `
<label class="config-field-mod config-field-range-mod">
    <span></span>
    <input type="range">
</label>
        `;
    }

    getDisplayFormattedValue() {
        return this.getInputElement().value;
    }

    setValue(inValue, inIsUserChange) {
        // Event "change" seems to trigger only when the user finishes editing the field,
        // not when loading a value through code. This is useful to avoid a loop.

        const eInput = this.getInputElement();

        const oldValidatedValue = this.getValidatedValue();

        // inValue is expected a string when input by a user or when loaded from JSON.
        const valueString = inValue != null ? inValue.toString() : "0";
        // This would be enough as validation.
        const valueFloat = MathUtils.clamp(parseFloat(valueString), parseFloat(eInput.min), parseFloat(eInput.max));
        // Just everything stores it as a string. So convert it back again.
        this.validatedValue = valueFloat.toString();

        eInput.value = this.getValidatedValue();

        let userChangeEvent = new Event('user-change', { bubbles: false });
        userChangeEvent.configField = this;
        userChangeEvent.oldValidatedValue = oldValidatedValue;
        userChangeEvent.isUserChange = inIsUserChange;
        this.dispatcherMod.dispatch(userChangeEvent);
    }
}
