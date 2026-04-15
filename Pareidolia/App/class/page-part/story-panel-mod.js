/*****
** A content page, that can be injected by PageInjector on demand.
**
** This component expects that Userdata has already activated a story, and will not swap stories while this component is in use.
** The design favors component recreation over event response complexity.
*****/
class StoryPanelMod extends ElementMod {
    #storyTextBlockMods = [];

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        AppUtils.getReaderData().setActiveStoryTitle(inPrepData.storyTitle);
        if (AppUtils.getReaderData().getActiveStoryTitle() != inPrepData.storyTitle) {
            AppUtils.getReaderData().setActiveStoryTitle(null);
            console.error(`Could not setActiveStoryTitle to: ${inPrepData.storyTitle}`);
            // Story title error would be a critical error elsewhere, must be fixed there, not dealt with here. 
            // Can't call destroy during creation, but can cancel further creation here.
            return;
        }

        const eStoryPageTitle = this.getElement().querySelector(".story-panel-title");
        eStoryPageTitle.innerText = AppUtils.getReaderData().getActiveStoryTitle();

        if (AppUtils.getReaderData().getAbout().hideTitleWhileReading === true) {
            eStoryPageTitle.classList.add("disabled");
        }

        this.addModProp(StoryReaderInteractionBarMod);
		this.getElement().querySelector('[data-component="story-reader-interaction-bar"]').replaceWith(this.storyReaderInteractionBarMod.getElement());

        this.fillInTextBlocksToPath();

        /* Events */

        const listenerMod = this.addMod(ListenerMod);
        listenerMod.listen(AppUtils.getReaderDataDispatcherElement(), "pushed-story-text-block-id", this.actOnReaderDataPushedStoryTextBlockId);
    }

    prepareRemoval() {
        // TODO stop only story audio, when other audio is implemented on the audioController.
        AppUtils.getAudioController().stopAllAudio(AudioControllerMod.getLongFadeDuration());

        this.removeTextBlocks();

        super.prepareRemoval();

        // After everything is destroying I mark the active story title as null.
        // Doing this post super call because sounds logical. Didn't test another order.
        // The original Ferret Tale framework didn't null the active story title.
        // (one remained active. StoryListPage (which doesn't exist here) also read that as "last read story").
        AppUtils.getReaderData().setActiveStoryTitle(null);
    }

    getHTMLTemplate() {
        return (`
<div class="story-panel-mod">
    <h1 class="story-panel-title"></h1>

    <div class="story-text-block-wrap">

    </div>

    <div data-component="story-reader-interaction-bar"></div>
</div>
        `);
    }

    getStoryTextBlockMods() {
        return this.#storyTextBlockMods;
    }

    removeTextBlocks() {
        for (let storyTextBlockModX of this.getStoryTextBlockMods()) {
            this.removeMod(storyTextBlockModX);
        }
        this.#storyTextBlockMods = [];
    }

    fillInTextBlocksToPath() {
        // This method compares this.#storyTextBlockMods.length to AppUtils.getReaderData().getTextBlockPath().length.
        // On a mismatch, we read the missing id(s) from readerData, and add those to this.#storyTextBlockMods to match the path length again.
        // This method does not do any validation, historic alteration or other extras.

        // console.log(`Reconstructing story from text block path: ${AppUtils.getReaderData().getTextBlockPath()}`);
        console.debug(`Id: ${AppUtils.getReaderData().getTextBlockId()}: Showing text block.`);

        const MyPathLength = this.getStoryTextBlockMods().length;
        const userdataPathLength = AppUtils.getReaderData().getTextBlockPath().length;

        if (MyPathLength > userdataPathLength) {
            console.error("StoryPage text block amount > userdata text block path length. This should never happen.");
            return;
        }
        if (MyPathLength == userdataPathLength) {
            // Nothing to do.
            return;
        }

        const lengthDiff = userdataPathLength - MyPathLength;

        const eStoryTextBlockWrap = this.getElement().querySelector(".story-text-block-wrap");

        for (let i = AppUtils.getReaderData().getTextBlockPath().length - lengthDiff; i < AppUtils.getReaderData().getTextBlockPath().length; i++) {
            const tId = AppUtils.getReaderData().getTextBlockPath()[i];
            const storyTextBlockMod = this.addMod(StoryTextBlockMod, { eParent: eStoryTextBlockWrap, textBlockId: tId});
            this.getStoryTextBlockMods().push(storyTextBlockMod);
        }

        // Immediately move scroll to the latest text block.
        if (lengthDiff > 1) {
            // If there are more than one new text blocks, scroll behavior should be instant.
            // This avoids a looooong scroll down the story when a story is opened.
            this.getStoryTextBlockMods()[this.getStoryTextBlockMods().length - 1].getElement().scrollIntoView({ behavior: 'instant' });
        }
        else {
            this.getStoryTextBlockMods()[this.getStoryTextBlockMods().length - 1].getElement().scrollIntoView();
        }

        // Need to walk back over the path to see if we can recover music to play. 
        // Currently required because not every text block has to trigger a change (or stop) in music.
        // Same mechanism for ambience audio.
        let musicRequest = null;
        let musicOnce = null;
        let musicRequestId = null;
        let ambienceRequest = null;
        let ambienceRequestId = null;
        for (let i = AppUtils.getReaderData().getTextBlockPath().length - 1; i >= 0; i--) {
            const tId = AppUtils.getReaderData().getTextBlockPath()[i];
            const textBlockData = AppUtils.getReaderData().getTextBlockById(tId);
            if (musicRequest == null) {
                if (textBlockData.music != null) {
                    musicRequest = textBlockData.music;
                    musicOnce = textBlockData.music_once;
                    musicRequestId = tId;
                }
            }
            if (ambienceRequest == null) {
                if (textBlockData.ambience != null) {
                    ambienceRequest = textBlockData.ambience;
                    ambienceRequestId = tId;
                }
            }
            if (musicRequest != null && ambienceRequest != null) {
                // Found them both already.
                break;
            }
        }
        if (musicRequest != null) {
            // "stop" stops the audio, otherwise it keeps playing. So if a field is null (or missing), it keeps playing as well. Reduces writer work.
            const audioName = musicRequest == "stop" ? null : musicRequest;
            const canLoop = musicOnce != null ? musicOnce != true : true;
            const currentRequest = AppUtils.getAudioController().getAudioTrack(AudioControllerMod.getMusicTrackId()).getRequestedAudioName();

            if (currentRequest != audioName) {
                // AudioController.setAudio already handles requesting the same title, 
                // but I perform this check here to reduce the console.debug call to changing requests only. 
                // Here I can log the text block Id as well.
                console.debug(`Id: ${musicRequestId}: requests music: ${musicRequest}`);
                AppUtils.getAudioController().setAudio(AudioControllerMod.getMusicTrackId(), PathUtils.getStoryAudioFolder(AppUtils.getReaderData().getActiveStoryTitle()), audioName, canLoop, false, AudioControllerMod.getLongFadeDuration(), AppUtils.getConfigData().getConfigVal("music_volume"));
            }
        }
        if (ambienceRequest != null) {
            // "stop" stops the audio, otherwise it keeps playing. So if a field is null (or missing), it keeps playing as well. Reduces writer work.
            const audioName = ambienceRequest == "stop" ? null : ambienceRequest;
            const currentRequest = AppUtils.getAudioController().getAudioTrack(AudioControllerMod.getAmbienceTrackId()).getRequestedAudioName();

            if (currentRequest != audioName) {
                // AudioController.setAudio already handles requesting the same title, 
                // but I perform this check here to reduce the console.debug call to changing requests only. 
                // Here I can log the text block Id as well.
                console.debug(`Id: ${ambienceRequestId}: requests ambience: ${ambienceRequest}`);
                AppUtils.getAudioController().setAudio(AudioControllerMod.getAmbienceTrackId(), PathUtils.getStoryAudioFolder(AppUtils.getReaderData().getActiveStoryTitle()), audioName, true, false, AudioControllerMod.getLongFadeDuration(), AppUtils.getConfigData().getConfigVal("ambience_volume"));
            }
        }

        // Play the audio effect for the latest text block, if any.
        const tId = AppUtils.getReaderData().getTextBlockId();
        const soundRequest = AppUtils.getReaderData().getTextBlockById(tId).sound;
        if (soundRequest != null) {
            console.debug(`Id: ${tId}: requests sound effect: ${soundRequest}`);
            AppUtils.getAudioController().setAudio(AudioControllerMod.getSoundTrackId(), PathUtils.getStoryAudioFolder(AppUtils.getReaderData().getActiveStoryTitle()), soundRequest, false, true, AudioControllerMod.getShortFadeDuration(), AppUtils.getConfigData().getConfigVal("sound_effects_volume"));
        }
    }

    /* Events */

    actOnReaderDataPushedStoryTextBlockId() {
        this.fillInTextBlocksToPath();
    }
}