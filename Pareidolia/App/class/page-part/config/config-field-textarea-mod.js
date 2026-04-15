// /*****
// ** Used in combination with a page or panel, one that implements a response to this field.
// ** This class automatically process input through provided display, validation logic.
// *****/
// class ConfigFieldTextareaMod extends ConfigFieldMod {
// 	prepareCreation(inPrepData) {
// 		super.prepareCreation(inPrepData);
		
//         this.displayFormatter = inPrepData.displayFormatter;
//         this.validator = inPrepData,validator;

//         /* Events */

//         const eInput = this.getInputElement();
//         this.listenerMod.listen(eInput, 'keydown', this.actOnKeyDown);
//     }

//     getInputElement() {
//         return this.getElement().querySelector("textarea");
//     }

//     getHTMLTemplate() {
//         return `
// <label class="config-field config-field-textarea">
//     <span></span>
//     <textarea></textarea>
// </label>
//         `;
//     }

//     getDisplayFormattedValue() {
//         return this.getInputElement().value;
//     }

//     setValue(inValue, inIsUserChange) {
//         // Event "change" seems to trigger only when the user finishes editing the field,
//         // not when loading a value through code. This is useful to avoid a loop.

//         const oldValidatedValue = this.getValidatedValue();

//         // inValue is always expected to be string.
//         // When input from the user, this should already be so. 
//         // When loaded from JSON, it can be anything.
//         const valueString = inValue != null ? inValue.toString() : "";
        
//         // The validator turns it into what type the app (and JSON) is using.
//         this.validatedValue = this.validator != null ? this.validator(valueString) : valueString;

//         // The display formatter turns it into a string the end user sees, formatted for readability.
//         this.getInputElement().value = this.displayFormatter != null ? this.displayFormatter(this.getValidatedValue()) : this.getValidatedValue();

//         let userChangeEvent = new Event('user-change', { bubbles: false });
//         userChangeEvent.configField = this;
//         userChangeEvent.oldValidatedValue = oldValidatedValue;
//         userChangeEvent.isUserChange = inIsUserChange;
//         this.dispatcherMod.dispatch(userChangeEvent);
//     }

//     actOnKeyDown(inEvent){
//         if (inEvent.key == "PageDown"
//             || inEvent.key == "PageUp"
//         ) {
//             // There seems to be a browser bug (Chrome) when pressing these keys within a textarea.
//             // When I do, the entire page shifts to the left or right if I'm zoomed in a bit.
//             // This effect appears to be reset when I remove (and set again) the negative css margin from an affecting parent container.
//             // Besides that bug, there is no added value to having pageDown and pageUp in these textareas, so I disable it.

//             // console.log(inEvent);
//             inEvent.preventDefault();
//         }
//     }
// }
