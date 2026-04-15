/*****
** Just a fieldset. Does nothing but exist as HTML wrapper.
*****/
class FieldsetMod extends ElementMod {
	prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);
		
        const eLegend = this.getElement().querySelector("legend");
        eLegend.innerText = inPrepData.title;
    }

    getHTMLTemplate() {
        return (`
<fieldset class="fieldset-mod">
    <legend></legend>
</fieldset>
        `);
    }

}