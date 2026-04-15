/*****
** A content page, that can be injected by PageInjector on demand.
*****/
class GamePageMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        // this.loadLevel(TestLevelMod);
        // this.loadLevel(DevLevelMod);
        this.loadLevel(DevLevel2Mod);
    }

    getHTMLTemplate() {
        return `<div class="game-page-mod"></div>`;
    }

    loadLevel(InLevelClass) {
        this.unloadLevel();

        this.addModProp(InLevelClass, 'levelMod', { eParent: this.getElement() });
    }

    unloadLevel() {
        this.removeMod(this.levelMod);
    }
}