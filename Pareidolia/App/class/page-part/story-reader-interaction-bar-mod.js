/*****
** StoryReaderInteractionBar displays ways to interact with the story to the reader. 
**
** This component expects that Userdata has already activated a story, and will not swap stories while this component is in use.
** The app design favors component recreation over event response complexity.
*****/
class StoryReaderInteractionBarMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // Ferret Tale supports several modes. This app shows a compact panel.
        this.getElement().classList.add("appear-row-compact");

        const eInteractionIconPlaceholder = this.getElement().querySelector('[data-component="content-separator"]');
        const interactionIcon = this.addMod(ContentSeparatorMod);
        eInteractionIconPlaceholder.replaceWith(interactionIcon.getElement());

        this.updateInteractionModeButton();

        this.updateInteractionMenu();

        // "action" is the default mode in which the reader can progress through the story. This mode is always available.
        this.enableInteractionModeAction();

        /* Events */

        const listenerMod = this.addMod(ListenerMod);

        listenerMod.listen(AppUtils.getReaderDataDispatcherElement(), "pushed-story-text-block-id", this.actOnReaderDataPushedStoryTextBlockId);

        const eInteractionContinue = this.getElement().querySelector(".story-reader-interaction-continue");
        listenerMod.listen(eInteractionContinue, "click", this.actOnActionContinueClick);
        listenerMod.listen(eInteractionContinue, "keyup", this.actOnActionContinueKeyUp);

        const eInteractionEnd = this.getElement().querySelector(".story-reader-interaction-end");
        listenerMod.listen(eInteractionEnd, "click", this.actOnActionEndClick);
        listenerMod.listen(eInteractionEnd, "keyup", this.actOnActionEndKeyUp);

        const eInteractionModeButton = this.getElement().querySelector(".story-reader-interaction-bar-mode-button");
        listenerMod.listen(eInteractionModeButton, "click", this.actOnInteractionModeButtonClick);
        listenerMod.listen(eInteractionModeButton, "keyup", this.actOnInteractionModeButtonKeyUp);
    }

    prepareRemoval() {
        this.unloadInfoPanel();

        super.prepareRemoval();
    }

    getHTMLTemplate() {
        return (`
<div class="story-reader-interaction-bar-mod">
    <div class="story-reader-interaction-bar-top max-width-wrap">
        <div data-component="content-separator"></div>
     
        <div class="story-reader-interaction-single story-reader-interaction-continue" tabindex="0">
            <p>Continue</p>
        </div>       

        <div class="story-reader-interaction-single story-reader-interaction-end" tabindex="0">
            <p>End</p>
        </div>
    </div>

    <div class="story-reader-interaction-bar-inner-wrap max-width-wrap">
        <div class="story-reader-interaction-bar-actions-wrap">
            
        </div>

        <div data-component="story-reader-info-panel"></div>
    </div>

    <div class="story-reader-interaction-bar-mode-button-wrap max-width-wrap">
        <div class="story-reader-interaction-bar-mode-button" tabindex="0"></div>
    </div>
</div>
        `);
    }

    updateInteractionModeButton() {
        // If there aren't any navigatable info panels to show, then hide the button to toggle to info mode.
        // This can be done at any time info changes, because the info panels are not interactive (they don't modify info),
        // So we don't ever get stuck on an info panel while we disable the button.
        const eInteractionModeButton = this.getElement().querySelector(".story-reader-interaction-bar-mode-button");
        eInteractionModeButton.classList.toggle("disabled", !AppUtils.getReaderData().isAnyInfoPanelNavigatable());
    }

    clearInteractionMenu() {
        // Remove the multi choice actions from our menu, if any.
        for (const modX of this.getModsInstanceOfClass(StoryReaderInteractionActionMod)) {
            this.removeMod(modX);
        }
    }

    updateInteractionMenu() {
        // First clean up if required.
        this.clearInteractionMenu();

        // Check if the user has to make a choice from the menu, or can simply continue.
        // If there are no nextIds, then the end of the story is reached. 
        const nextIds = AppUtils.getReaderData().getNextNavigatableTextBlockIds();
        // If we random continue, we don't want to display a choice menu, just "continue".
        const randomContinue = AppUtils.getReaderData().getTextBlock().rnd_next == true;

        this.getElement().classList.toggle("end-reached", nextIds.length == 0);
        this.getElement().classList.toggle("continue-choice", (randomContinue && nextIds.length != 0) || nextIds.length == 1);
        this.getElement().classList.toggle("multi-choice", !randomContinue && nextIds.length > 1);

        if (!randomContinue && nextIds.length > 1) {
            const eInteractionActionsWrap = this.getElement().querySelector(".story-reader-interaction-bar-actions-wrap");
            // Now add the multi choice options to our menu.
            for (let i = 0; i < nextIds.length; i++) {
                const newPrepData = { eParent: eInteractionActionsWrap, actionIndex: i, textBlockId: nextIds[i] };
                this.addMod(StoryReaderInteractionActionMod, newPrepData);
            }
        }
    }

    enableInteractionModeAction() {
        this.unloadInfoPanel();

        this.interactionMode = "action";
        this.infoPanelKey = null;

        this.getElement().classList.add("interaction-mode-action");
        this.getElement().classList.remove("interaction-mode-info");
        // "r" for "reading". Trying to figure out what looks most understandable to a reader.
        const eInteractionModeButton = this.getElement().querySelector(".story-reader-interaction-bar-mode-button");
        eInteractionModeButton.style.backgroundImage = PathUtils.getGameImageAsBackgroundUrl('icon_r.png');

        // console.log(`Enabled interaction mode: "${this.interactionMode}"`);
    }

    enableInteractionModeInfo(inPanelKey) {
        this.unloadInfoPanel();

        this.interactionMode = "info";
        this.infoPanelKey = inPanelKey;

        this.addModProp(StoryReaderInfoPanelMod, null, { panelKey: inPanelKey });
		this.getElement().querySelector('[data-component="story-reader-info-panel"]').append(this.storyReaderInfoPanelMod.getElement());

        // Scroll back to top instantly, or a scroll position from another panel will be used.
        const eInnerWrap = this.getElement().querySelector(".story-reader-interaction-bar-inner-wrap");
        eInnerWrap.scrollTo({ top: 0, behavior: 'instant' });

        this.getElement().classList.remove("interaction-mode-action");
        this.getElement().classList.add("interaction-mode-info");
        const eInteractionModeButton = this.getElement().querySelector(".story-reader-interaction-bar-mode-button");
        // "i" for "info". Trying to figure out what looks most understandable to a reader.
        // TODO I don't yet have a selection menu or info panel index indicator icon. Should I?
        eInteractionModeButton.style.backgroundImage = PathUtils.getGameImageAsBackgroundUrl('icon_i.png');

        // console.log(`Enabled interaction mode: "${this.interactionMode}", panel key: "${this.infoPanelKey}"`);
    }

    unloadInfoPanel() {
        this.removeMod(this.storyReaderInfoPanelMod);

        // console.log("Unloaded info panel.");
        // I don't null this.infoPanelKey here, because we need to remember it for when switching interaction mode.
    }

    /* Events */

    actOnReaderDataPushedStoryTextBlockId() {
        this.updateInteractionModeButton();
        this.updateInteractionMenu();
    }

    actOnActionContinueClick() {
        const nextIds = AppUtils.getReaderData().getNextNavigatableTextBlockIds();
        const randomContinue = AppUtils.getReaderData().getTextBlock().rnd_next == true;
        if (nextIds.length == 0) {
            // Just ignore the click event. Element should be hidden though.
            return;
        }

        // "Continue" is not the multi choice mode, but we can have random next set true.
        // Random next automatically selects a next of one or more options, and is triggered like "continue".

        if (randomContinue) {
            AppUtils.getReaderData().pushRandomNavigatableNextId();
        }
        else {
            AppUtils.getReaderData().pushStoryTextBlockId(nextIds[0]);
        }
    }

    actOnActionContinueKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnActionContinueClick();
        }
    }

    actOnActionEndClick() {
        AppUtils.getLevel().unloadStory();
    }

    actOnActionEndKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnActionEndClick();
        }
    }

    actOnInteractionModeButtonClick() {
        const panelIndexInt = this.interactionMode == "action" ? -1 : parseInt(this.infoPanelKey);
        const maxPanelIndex = Object.keys(AppUtils.getReaderData().getInfoPanels()).length - 1;

        if (maxPanelIndex == -1) {
            // This point should not be reached.
            // I don't want to show the button at all if there is nothing to switch to.
            console.error("Can't switch interaction modes if there are no info panels.");
            return;
        }

        const tryNextIndex = panelIndexInt + 1;
        let nextNavigatableIndex = -1;
        for (let i = tryNextIndex; i <= maxPanelIndex; i++) {
            if (AppUtils.getReaderData().isInfoPanelNavigatable(i)) {
                nextNavigatableIndex = i;
                break;
            }
        }

        if (nextNavigatableIndex == -1) {
            // If there is no next info panel we can view, switch back to action mode.
            this.enableInteractionModeAction();
        }
        else {
            this.enableInteractionModeInfo(nextNavigatableIndex.toString())
        }
    }

    actOnInteractionModeButtonKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnInteractionModeButtonClick();
        }
    }
}