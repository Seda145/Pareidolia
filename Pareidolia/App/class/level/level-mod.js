/*****
** 
*****/
class LevelMod extends ElementMod {
    #levelMap = new Map();

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // TODO
        // Level size is hardcoded to make the UI work (cam based scrolling of the game viewport)
        // When a Visual reaches the border, it can push the UI beyond this size.
        // Ensure a Visual does not pass the border? Destruct (safely)? 
        // Freeze Transform chain? Ignore (how many px can we have?)?
        this.width = 6000;
        this.height = 6000;

        // Registers game loop ListenerMods, so must load before those.
        this.addModProp(GameLoopMod);

        // Stat debugger (FPS etc.) listens to game loop.
        AppUtils.getDebugger()?.watch({ debugCategory: EDebugCategory.stat });

        // Registers InputReceiverMods, so must load before those.
        // I put this on the level instead of on app, because it only exists for level / level UI interactions (and refers only to them).
        // Basically it hijacks default input behavior by rerouting input it receives conditionally.
        this.addModProp(InputRouterMod);

        // Registers VisualMods, so must load before those.
        this.addModProp(ViewportMod, null, { eParent: this.getElement().querySelector(".viewport-wrap"), width: this.width, height: this.height });

        // TODO private modProps is it possible?
        // Registers Navigator mods, so must load before those.
        // this.addModProp(NavigatorMapMod);
        
        // Holds a static (walls) map and dynamic map (navigation) as navigatable data.
        // (Example: 1. Calc walls for level, 2. Add (static) walls to NavigatorFlowMap, 3. Add Navigators within walls.).
        // this.navigatorGrid = this.addMod(NavigatorGridMod);
		// this.addModProp(NavigatorGridMod);

        // TODO story injection (dialogs, narrative etc.). Use PathUtils.getInjectedPage().loadStory() ?
        // TODO If there's going to be another UI ModProp then I need to start ordering parent append.
        // TODO have whatever injects the story decide if it must be reset first or not etc. (recurring dialogs etc.)
        // TODO have a central info storage object that collects info from (and feeds info to) stories. (because on this project it makes sense to have every dialog / narrative be a new story exported from Ferret Tale.)
        // TODO The central info manager is probably one that also collects info "events" from game events and acts based on info. My UE "Event Manager Plugin"?
        // this.loadStory("Ferret Tale");
    }

    prepareRemoval() {
        AppUtils.getAudioController().stopAllAudio(AudioControllerMod.getLongFadeDuration());

        this.removeMod(this.storyPanelMod);

        AppUtils.getDebugger()?.clearAll();

        super.prepareRemoval();
    }

    getLevelMap() {
        return this.#levelMap;
    }

    setLevelMap(inLevelMap) {
        this.#levelMap = inLevelMap;
    }

    hasStory() {
        return this.storyPanelMod != null;
    }

    loadStory(inStoryTitle) {
        this.unloadStory();

        this.addModProp(StoryPanelMod, null, { eParent: this.getElement().querySelector(".story-wrap"), storyTitle: inStoryTitle });
    }

    unloadStory() {
        // There's only supposed to be 1 StoryPanelMod max at a time,
        // and just 1 ReaderDataMod on the main module for read / write.
        this.removeMod(this.storyPanelMod);
    }

    getHTMLTemplate() {
        return `
<div class="level-mod">
    <div class="viewport-wrap">

    </div>

    <div class="story-wrap">

    </div>
</div>
    `;
    }
}