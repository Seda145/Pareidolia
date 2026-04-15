/*****
** 
*****/
class StoryReaderInfoPanelMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.loadContent(inPrepData.panelKey);

        /* Events */

        const listenerMod = this.addMod(ListenerMod);
        listenerMod.listen(AppUtils.getReaderDataDispatcherElement(), "pushed-story-text-block-id", this.actOnReaderDataPushedStoryTextBlockId);
    }

    prepareRemoval() {
        this.unloadContent();

        super.prepareRemoval();
    }

    getHTMLTemplate() {
		return (`<div class="story-reader-info-panel-mod"></div>`);
    }

    unloadContent() {
        this.panelKey = null;

        for (const modX of this.getModsInstanceOfClass(StoryReaderInfoPanelInfoMod)) {
            this.removeMod(modX);
        }
    }

    loadContent(inPanelKey) {
        // Clean first

        this.unloadContent();

        // Add new 

        this.panelKey = inPanelKey;

        for (const [descKey, descVal] of Object.entries(AppUtils.getReaderData().getInfoDescriptions(this.panelKey))) {
            if (descVal.has_info != null) {
                let infoConditionMet = true;
                for (const infoX of descVal.has_info) {
                    if (!AppUtils.getReaderData().hasInfo(infoX)) {
                        infoConditionMet = false;
                        // Info conditions not met. No need to check further.
                        break;
                    }
                }
                if (!infoConditionMet) {
                    // Info conditions not met. Can't proceed to creation.
                    continue;
                }
            }
            if (descVal.not_info != null) {
                let infoConditionMet = true;
                for (const infoX of descVal.not_info) {
                    if (AppUtils.getReaderData().hasInfo(infoX)) {
                        infoConditionMet = false;
                        // Info conditions not met. No need to check further.
                        break;
                    }
                }
                if (!infoConditionMet) {
                    // Info conditions not met. Can't proceed to creation.
                    continue;
                }
            }

            // If info conditions are met, or if no info conditions exist, proceed to creation.
            this.addMod(StoryReaderInfoPanelInfoMod, { eParent: this.getElement(), infoDescription: descVal });
        }
    }

    updateContent() {
        if (this.panelKey != null) {
            this.loadContent(this.panelKey);
        }
    }

    /* Events */

    actOnReaderDataPushedStoryTextBlockId() {
        this.updateContent();
    }
}