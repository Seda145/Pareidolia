/*****
** StoryTextBlock displays a single text block of the story.
** Used together with StoryPage.
*****/
class StoryTextBlockMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        const textBlockObj = AppUtils.getReaderData().getTextBlockById(inPrepData.textBlockId);

        // Ferret Tale supports several modes. This app shows a compact panel.
        this.getElement().classList.add("appear-row-compact");

        // Some of the elements here are added in the layout by default, even though content is largely optional.
        // The current CSS setup is a bit complex (user selects column / row mode and variants).
        // Removing elements here (sometimes) adds complexity on that side, at other times makes it simpler.

        const eInfoSectionH = this.getElement().querySelector(".info-section h6");
        if (textBlockObj.speaker != null) {
            eInfoSectionH.innerText = textBlockObj.speaker;
        }

        const eContentSection = this.getElement().querySelector(".content-section");

        if (textBlockObj.text != null || AppUtils.getReaderData().getAbout().showEmptyTextColumn) {
            UIUtils.prependInnerHTML(eContentSection, `<div class="text-section"><p></p></div>`)

            const eTextSectionP = eContentSection.querySelector(".text-section p");
            if (textBlockObj.text != null) {
                eTextSectionP.innerText = textBlockObj.text;
            }
        }

        const estoryTextBlockImageWrap = this.getElement().querySelector(".image-wrap");
        if (textBlockObj.image != null) {
            UIUtils.setInnerHTML(estoryTextBlockImageWrap, `
<img src="${PathUtils.getStoryImagesPath(AppUtils.getReaderData().getActiveStoryTitle(), textBlockObj.image)}">
            `);
        }

        if (textBlockObj.text == null || textBlockObj.image == null) {
            // If we don't have text or don't have an image, there's still a css gap.
            // I'm just going to override CSS here. Dirty. Yes. Else CSS complexity goes up a lot.
            eContentSection.style.gap = "0px";
        }

        this.fadeIn();
    }

    prepareRemoval() {
        this.fadeOut();

        super.prepareRemoval();
    }

    getHTMLTemplate() {
        return (`
<div class="story-text-block-mod">
    <div class="info-section">
        <h6></h6>
    </div>

    <div class="content-section">

    
        <div class="image-section">
            <div class="image-wrap">
            
            </div>      
        </div>
    </div>
</div>
        `);
    }

    fadeIn() {
        this.fadeOut();
        this.addModProp(TimeoutMod, null, { timeout: { time: 10, bDestroy: true, func: () => { this.getElement().classList.add("story-text-block-fade-in"); }}});
    }

    fadeOut() {
        this.removeMod(this.timeoutMod);
        // In css the default values would appear as a fade out.
        this.getElement().classList.remove("story-text-block-fade-in");
    }
}
