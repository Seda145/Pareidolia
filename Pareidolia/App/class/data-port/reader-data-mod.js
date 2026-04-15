/*****
** Part of user data imported / exported / handled by UserdataPorterMod.
*****/
class ReaderDataMod extends Mod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.addModProp(DispatcherMod);
    }

    prepareRemoval() {
        this.data = null;

        super.prepareRemoval();
    }

    setData(inData) {
        // Look at UserdataPorter.exportProgressJson for a struct overview.
        this.data = inData;

        // console.log("ReaderData received new data:");
        // console.log(this.data);
    }

    // Story data

    getStories() {
        return this.data.stories;
    }

    getStoryByTitle(inTitle) {
        return this.getStories()[inTitle];
    }

    getStory() {
        return this.getStoryByTitle(this.getActiveStoryTitle());
    }

    getAbout() {
        return this.getStory().about;
    }
	
	getInfoPanels() {
        return this.getStory().infoPanels;
    }  

    getInfoPanel(inPanelKey) {
        return this.getInfoPanels()[inPanelKey];
    }  

    isInfoPanelNavigatable(inPanelKey) {
        const infoPanel = this.getInfoPanel(inPanelKey);

        if (infoPanel.has_info != null) {
            for (const infoX of infoPanel.has_info) {
                if (!this.hasInfo(infoX)) {
                    // Info conditions not met. No need to check further.
                    return false;
                }
            }
        }
        if (infoPanel.not_info != null) {
            for (const infoX of infoPanel.not_info) {
                if (this.hasInfo(infoX)) {
                    // Info conditions not met. No need to check further.
                    return false;
                }
            }
        }

        return true;
    }  

    isAnyInfoPanelNavigatable() {
        for (const panelKey of Object.keys(this.getInfoPanels())) {
            if (this.isInfoPanelNavigatable(panelKey)) {
                return true;
            }
        }
        
        return false;
    }  

    getInfoDescriptions() {
        return this.getStory().infoDescriptions;
    }  

    getInfoDescriptions(inPanelKey) {
        return this.getInfoPanel(inPanelKey).infoDescriptions;
    }  
    
    getInfoDescriptionByIndex(inPanelKey, inIndexString) {
        return this.getInfoDescriptions(inPanelKey)[inIndexString];
    }
	
	// getPresentableInfoDescriptions () {}

    getTextBlockById(inId) {
        return this.getStory().story[inId];
    }

    getTextBlock() {
        return this.getTextBlockById(this.getTextBlockId());
    }

    // Progress data

    resetStoryProgress(inStoryTitle) {
        // Added in this method to make story progress restartable from StoryListPage.
        this.data.progress.stories[inStoryTitle] = ReaderDataMod.GetDefaultProgressStructure();
    }
    
    getActiveStoryTitle() {
        return this.getProgress().active_story_title;
    }

    setActiveStoryTitle(inStoryTitle) {
        if (inStoryTitle == null) {
            // Mark active story as null when "closing" it in game.
            this.getProgress().active_story_title = null;
            return;
        }

        if (this.getStoryByTitle(inStoryTitle) == null) {
            console.error(`The requested story title does not exist: ${inStoryTitle}. Ignoring request.`);
            return;
        }

        this.getProgress().active_story_title = inStoryTitle;
        console.debug(`Activated story title: ${this.getActiveStoryTitle()}`);
        // console.log("Story: ");
        // console.log(this.getStory());
        // console.log("Story Progress: ");
        // console.log(this.getStoryProgress());

        if (!this.hasStoryStarted()) {
            // Process the first index of the story. This makes our text block path related getters valid.
            this.startStory();
        }
    }

    getProgress() {
        return this.data.progress;
    }

    getStoryProgress() {
        return this.getProgress().stories[this.getActiveStoryTitle()];
    }

    getTextBlockPath() {
        // Get the full text block id reference path that we walked from start of the story to the current text block (including).
        return this.getStoryProgress().text_block_path;
    }

    hasStoryStarted() {
        return this.getTextBlockPath().length > 0;
    }

    hasStoryStartedByStoryTitle(inStoryTitle) {
        // Added in this method for StoryListPage, so it can decide to show the restart button or not.
        return this.getProgress().stories[inStoryTitle].text_block_path.length > 0;
    }

    startStory() {
        if (this.hasStoryStarted()) {
            console.error("attempted to start a story that has already started.");
            return;
        }

        this.pushStoryTextBlockId("0");
    }

    getTextBlockId() {
        // Get the id of the text block we are currently at. This is the last entry within this.getTextBlockPath.
        if (this.getTextBlockPath().length == 0) {
            console.error("attempted to getTextBlockId on a story that has not started.");
            return null;
        }
        return this.getTextBlockPath()[this.getTextBlockPath().length - 1];
    }

    pushStoryTextBlockId(inId) {
        if (!this.hasStoryStarted()) {
            if (inId != 0) {
                console.error(`Attempted to navigate to the first index, but it's not '0': ${inId}`);
                return;
            }
        }
        else {
            if (!this.getNextNavigatableTextBlockIds().includes(inId)) {
                // If this point is hit, either userdata or my code isn't right.
                // console.error(`Navigating from text id: ${this.getTextBlockId()}, to: ${inId}, is not valid.`);
                alert(`Error: Navigating from text id: ${this.getTextBlockId()}, to: ${inId}, is not valid.`);
                return;
            }
        }

        this.getTextBlockPath().push(inId);

        // Update infos.
        const infoToAdd = this.getTextBlockById(inId).add_info;
        const infoToRemove = this.getTextBlockById(inId).rem_info;
        if (infoToAdd != null) {
            for (const infoX of infoToAdd) {
                this.addInfo(infoX);
            }
        }
        if (infoToRemove != null) {
            for (const infoX of infoToRemove) {
                this.removeInfo(infoX);
            }
        }

        // Finally broadcast that we finalized pushing the id.
        const pushedStoryTextBlockIdEvent = new Event('pushed-story-text-block-id', { bubbles: false });
        this.dispatcherMod.dispatch(pushedStoryTextBlockIdEvent);
    }

    pushRandomNavigatableNextId() {
        const navigatableIds = this.getNextNavigatableTextBlockIds();
        if (navigatableIds.length == 0) {
            // This point should not be reached, or there is a system error.
            console.error("There is no navigatable ID to push");
            return;
        }
        this.pushStoryTextBlockId(navigatableIds[Math.floor(Math.random() * navigatableIds.length)]);
    }

    getInfo() {
        return this.getStoryProgress().info;
    }

    hasInfo(inInfo) {
        return this.getInfo().includes(inInfo);
    }

    addInfo(inInfo) {
        if (this.getInfo().includes(inInfo)) {
            console.debug(`Skipped adding info, because it's present: ${inInfo}`);
            return;
        }

        this.getInfo().push(inInfo);
        console.debug(`Id: ${this.getTextBlockId()}: Added info: ${inInfo}`);
    }

    removeInfo(inInfo) {
        // Note to self: "delete" does not work as intended on array entries, as it does on objects.
        this.getStoryProgress().info = this.getStoryProgress().info.filter(function (inVal) { return inVal != inInfo; })
        console.debug(`Id: ${this.getTextBlockId()}: Removed info: ${inInfo}`);
    }

    // Get what text blocks are referenced in "next" of the current text block.
    getNextTextBlockIds() {
        const textBlockX = this.getTextBlockById(this.getTextBlockId());
        if (textBlockX == null) {
            console.error(`No story text block found for Id: ${this.getTextBlockId()}`);
            return;
        }

        return textBlockX.next != null ? textBlockX.next : [];
    }

    // Get what text blocks are referenced in "next" of the current text block, that we can actually navigate to based on "info" conditions.
    getNextNavigatableTextBlockIds() {
        const unfilteredIds = this.getNextTextBlockIds();
        let filteredIds = [];

        for (const idX of unfilteredIds) {
            const textBlockX = this.getTextBlockById(idX);
            if (textBlockX == null) {
                console.error(`textblock with id does not exist: ${idX}`);
                continue;
            }
            let metInfoRequirements = true;

            if (textBlockX.has_info != null) {
                for (const infoX of textBlockX.has_info) {
                    if (!this.hasInfo(infoX)) {
                        metInfoRequirements = false;
                        break;
                    }
                }
            }
            if (metInfoRequirements && textBlockX.not_info != null) {
                for (const infoX of textBlockX.not_info) {
                    if (this.hasInfo(infoX)) {
                        metInfoRequirements = false;
                        break;
                    }
                }
            }

            if (metInfoRequirements) {
                filteredIds.push(idX);
            }
        }

        return filteredIds;
    }

    async import(inDataStruct) {
        let newData = ReaderDataMod.getDefaultDataStructure();

        let result = {
            detectedError: false,
        }

        for (const [key, value] of Object.entries(inDataStruct.stories)) {
            // If not set up yet, set up the default structure for this story.
            let newStory = newData.stories[key];
            if (newStory == null) {
                newStory = ReaderDataMod.getBaseStoryStructure();
            }

            // Import story.
            // Contains the text blocks that make the story, and the About info.
            try {
                newStory = JSON.parse(await value.text.story.text());
            }
            catch {
                alert(`Error: story.json contains a syntax error. Story: ${key}`);
                result.detectedError = true;
            }

            // Do some checks

            const isNullOrEmpty = function(inString) {
                // I used to do just a null check here back when "about" was still edited as a text file about.json,
                // To make sure that fields weren't missing.
                //
                // I'm not doing more than just a basic check. 
                // I want to avoid users of writer mode writing empty strings, 
                // just because there is no point of showing fields to a reader if the values are "".
                // The app's writer mode does field validation on strings, so strings like "     ", already become "". Makes the check simple. 
                // I'm not checking for everything that could go wrong for editing JSON directly with a text editor etc.
                return (inString == null || inString === "");
            }

            if (isNullOrEmpty(newStory.about.author)
                || isNullOrEmpty(newStory.about.genre)
                || isNullOrEmpty(newStory.about.age)
                || isNullOrEmpty(newStory.about.version)
                || isNullOrEmpty(newStory.about.copyright)
                || isNullOrEmpty(newStory.about.language)
                || isNullOrEmpty(newStory.about.description)
                || isNullOrEmpty(newStory.about.storyCoverImage)
                || isNullOrEmpty(newStory.about.showEmptyTextColumn)
                || isNullOrEmpty(newStory.about.hideTitleWhileReading)
            ) {
                alert(`Error: Missing / empty "about" fields detected in story.json. Story: ${key}`);
                result.detectedError = true;
            }
            
            // Done

            newData.stories[key] = newStory;
        }

        // Now that the new story data is present, I want to loop over all text blocks per story to check for missing audio / image files.
        for (const [storyKey, storyVal] of Object.entries(newData.stories)) {
            for (const [blockKey, blockVal] of Object.entries(storyVal.story)) {
                if (blockVal.music != null) {
                    // "stop" Is allowed in the field to stop audio from playing.
                    if (blockVal.music != "stop") {
                        if (!inDataStruct.stories[storyKey].audio.includes(blockVal.music)) {
                            alert(`Error: Missing audio file: ${blockVal.music}, for story: ${storyKey}`);
                            result.detectedError = true;
                        }
                    }
                }
                if (blockVal.ambience != null) {
                    // "stop" Is allowed in the field to stop audio from playing.
                    if (blockVal.ambience != "stop") {
                        if (!inDataStruct.stories[storyKey].audio.includes(blockVal.ambience)) {
                            alert(`Error: Missing audio file: ${blockVal.ambience}, for story: ${storyKey}`);
                            result.detectedError = true;
                        }
                    }
                }
                if (blockVal.sound != null) {
                    if (!inDataStruct.stories[storyKey].audio.includes(blockVal.sound)) {
                        alert(`Error: Missing audio file: ${blockVal.sound}, for story: ${storyKey}`);
                        result.detectedError = true;
                    }
                }
                if (blockVal.image != null) {
                    if (!inDataStruct.stories[storyKey].images.includes(blockVal.image)) {
                        alert(`Error: Missing image file: ${blockVal.image}, for story: ${storyKey}`);
                        result.detectedError = true;
                    }
                }
            }
        }

        // The progress data still needs to be set up.
        try {
            // console.log("Detected progress.json. Parsing for reader progress: ")
            const importedData = JSON.parse(await inDataStruct.progress.text());

            if (Object.entries(importedData).length == 0) {
                // console.log("progress.json data empty. Using defaults for reader progress.");
            }
            else {
                // console.log("Reader progress from progress.json used.");
                newData.progress = importedData.reader.progress;
            }
        }
        catch {
            alert(`Error: progress.json contains a syntax error.`);
            result.detectedError = true;
        }
        // Add in default data structure in progress, for new stories.
        for (const [keyStory, valueStory] of Object.entries(newData.stories)) {
            if (newData.progress.stories[keyStory] != null) {
                // Already got data in there.
                continue;
            }

            newData.progress.stories[keyStory] = ReaderDataMod.GetDefaultProgressStructure();
        }

        // All data is now present. I'm going to do additional validation on text block referencing:

        // TODO now all new data is built, I would really like to validate if all text block are reachable (by info condition).
        // A structedClone of Userdata could simulate the pathing, but,
        // Rn I can't think of a pathing solver that would work with the text block's info field system, 
        // besides walking at random like a reader does.
        // The info system can change the available path and end at each step, and loop back on itself.
		//
		// TODO now I've made the "info panel" and "info panel description" system those have info conditions as well (has_info, not_info),
		// that could use some sort of reachability checks.
        //
        // The above not being implemented, I will do some other checks to filter writer errors:
        for (const [keyStory, valueStory] of Object.entries(newData.stories)) {
            // First collect the mentioned information.

            const addUniqueStrArr = function (inContainer, inDataArr) {
                if (inDataArr != null) {
                    for (const dataX of inDataArr) {
                        if (!inContainer.includes(dataX)) {
                            inContainer.push(dataX);
                        }
                    }
                }
            }

            const addUniqueStr = function (inContainer, inData) {
                if (inData != null) {
                    if (!inContainer.includes(inData)) {
                        inContainer.push(inData);
                    }
                }
            }

            let textValidation = {};
            textValidation.foundStoryEnding = false;
            textValidation.text_ids = [];
            textValidation.next_ids = [];
            textValidation.add_infos = [];
            textValidation.rem_infos = [];
            textValidation.has_infos = [];
            textValidation.not_infos = [];

            // Collect unique strings from all text blocks in this story.
            for (const [keyB, valueB] of Object.entries(valueStory.story)) {
                if (valueB.next == null) {
                    textValidation.foundStoryEnding = true;
                }
                else if (valueB.next.length == 0) {
                    alert(`Error: Story: ${keyStory}, contains a \"next\" of 0 length.`);
                    result.detectedError = true;
                }
                addUniqueStr(textValidation.text_ids, keyB);
                addUniqueStrArr(textValidation.next_ids, valueB.next);
                addUniqueStrArr(textValidation.add_infos, valueB.add_info);
                addUniqueStrArr(textValidation.rem_infos, valueB.rem_info);
                addUniqueStrArr(textValidation.has_infos, valueB.has_info);
                addUniqueStrArr(textValidation.not_infos, valueB.not_info);
            }

            // Collect unique strings from info panels in this story.
            for (const [panelKey, panelVal] of Object.entries(valueStory.infoPanels)) {
                addUniqueStrArr(textValidation.has_infos, panelVal.has_info);
                addUniqueStrArr(textValidation.not_infos, panelVal.not_info);

                for (const [descKey, descVal] of Object.entries(panelVal.infoDescriptions)) {
                    addUniqueStrArr(textValidation.has_infos, descVal.has_info);
                    addUniqueStrArr(textValidation.not_infos, descVal.not_info);
                }
            }

            // console.log(`Story: ${keyStory}, text information collected for validation: `);
            // console.log(textValidation);

            // Now do the tests.

            // - See if at least one text block has no "next" id (story ending).
            if (textValidation.foundStoryEnding == false) {
                alert(`Error: Story: ${keyStory}, ending text block missing.`);
                result.detectedError = true;
            }
            // - See if text id "0" exists (the first text block).
            if (!textValidation.text_ids.includes("0")) {
                alert(`Error: Story: ${keyStory}, text block with id \"0\" is missing.`);
                result.detectedError = true;
            }
            // - See if all text ids exist as "next" id, skip check on "0".
            for (const valX of textValidation.text_ids) {
                if (valX == "0") {
                    // Skip first text block id.
                    continue;
                }
                if (!textValidation.next_ids.includes(valX)) {
                    alert(`Error: Story: ${keyStory}, text block id is not referenced by any \"next\". Id: ${valX}`);
                    result.detectedError = true;
                }
            }
            // - See if all "next" ids exist as text id.
            for (const valX of textValidation.next_ids) {
                if (!textValidation.text_ids.includes(valX)) {
                    alert(`Error: Story: ${keyStory}, \"next\" id does not exist as text block id: ${valX}`);
                    result.detectedError = true;
                }
            }
            // - See if all "rem_info" is present as "add_info".
            for (const valX of textValidation.rem_infos) {
                if (!textValidation.add_infos.includes(valX)) {
                    alert(`Error: Story: ${keyStory}, \"rem_info\" references info that is never added: ${valX}`);
                    result.detectedError = true;
                }
            }
            // - See if all "add_info" is used as "has_info" OR "not_info".
            for (const valX of textValidation.add_infos) {
                if (!textValidation.has_infos.includes(valX) && !textValidation.not_infos.includes(valX)) {
                    alert(`Error: Story: ${keyStory}, \"add_info\" references info that is never used by \"has_info\" or \"not_info\": ${valX}`);
                    result.detectedError = true;
                }
            }
            // - See if all "has_info" is present as "add_info"
            for (const valX of textValidation.has_infos) {
                if (!textValidation.add_infos.includes(valX)) {
                    alert(`Error: Story: ${keyStory}, \"has_info\" references info that is never added: ${valX}`);
                    result.detectedError = true;
                }
            }
            // - See if all "not_info" is present as "add_info"
            for (const valX of textValidation.not_infos) {
                if (!textValidation.add_infos.includes(valX)) {
                    alert(`Error: Story: ${keyStory}, \"not_info\" references info that is never added: ${valX}`);
                    result.detectedError = true;
                }
            }
        }

        // Done!

        if (!result.detectedError) {
            this.setData(newData);
        }
        else {
            alert("Errors must be fixed before this data can be loaded in reader mode.");
        }

        return result;
    }

    static getDefaultDataStructure() {
        return {
            progress: {
                active_story_title: "",
                    stories: { }
            },
            stories: { }
        };
    }

    static getBaseStoryStructure() {
        return {
            about: {
                author: null,
                genre: null,
                age: null,
                version: null,
                copyright: null,
                description: null,
                storyCoverImage: null
            },
            story: {},
            infoPanels: {},
        }
    }

    static GetDefaultProgressStructure() {
        return {
            // "text_block_path" will start at "0", and collect "next" id navigation as a path. Last entry is the latest text block id.
            text_block_path: [],
            // Contains the info that is currently given.
            info: [],
        };
    }
}