/*****
** StoryReaderInteractionAction displays a single option a user can choose from to progress from the current text block to the next.
** Made to be used with StoryReaderInteractionBar.
*****/
class StoryReaderInteractionActionMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.textBlockId = inPrepData.textBlockId;

        const eIndexP = this.getElement().querySelector(".story-reader-interaction-action-index");
        eIndexP.innerText = `${inPrepData.actionIndex.toString()}: `;

        const eTextP = this.getElement().querySelector(".story-reader-interaction-action-text");
        eTextP.innerText = AppUtils.getReaderData().getTextBlockById(this.textBlockId).text;

        /* Events */

        const listenerMod = this.addMod(ListenerMod);
        listenerMod.listen(this.getElement(), "click", this.actOnClick);
        listenerMod.listen(this.getElement(), "keyup", this.actOnClick);
    }

    getHTMLTemplate() {
        return (`
<div class="story-reader-interaction-action-mod" tabindex="0">
    <div class="story-reader-interaction-action-index">
        <p></p>
    </div>

    <div class="story-reader-interaction-action-text">
        <p></p>
    </div>
</div>
        `);
    }

    /* Events */

    actOnClick() {
        AppUtils.getReaderData().pushStoryTextBlockId(this.textBlockId);
    }

    actOnKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnClick();
        }
    }
}