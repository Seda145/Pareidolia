/*****
** HelpItem displays a single block of text information.
** Used together with HelpPage.
*****/
class HelpItemMod extends ElementMod {
	prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);
		
        const eHelpTitle = this.getElement().querySelector(".help-title");
        eHelpTitle.innerText = inPrepData.title;

        const eHelpContentWrap = this.getElement().querySelector(".help-content-wrap");
        if (inPrepData.image != null) {
            UIUtils.appendInnerHTML(eHelpContentWrap, `<div class="help-image-wrap"><img src="${PathUtils.getAppHelpImagePath()}${inPrepData.image}"></div>`);
        }

        const eHelpDescription = this.getElement().querySelector(".help-description");
        eHelpDescription.innerText = inPrepData.description;

        /* Events */

        const listenerMod = this.addMod(ListenerMod);
        listenerMod.listen(eHelpTitle, "click", this.actOnClickHelpTitle);
    }

    getHTMLTemplate() {
        return `
<div class="help-item-mod">
    <h4 class="help-title"></h4>

    <div class="help-content-wrap">
        <div class="help-description-wrap">
            <p class="help-description"></p>
        </div>
    </div>
</div>
        `;
    }

    scrollTo() {
        const eHelpTitle = this.getElement().querySelector(".help-title");
        eHelpTitle.scrollIntoView();
    }

    /* Events */

    actOnClickHelpTitle() {
        this.scrollTo();
    }
}
