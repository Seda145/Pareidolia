/*****
** 
*****/
class AppUtils {
    static getVersion() {
        // Increment for every git commit that changes the app itself. 
        // Naming for branches? ("BranchX 1.00")
        return '1.00';
    }
    
    static getPublicationYear() {
        return 2026;
    }

    static getScreenWidthMobile() {
        // Keep in sync with the less variable @screen-width-mobile in var.less!
        return 1024;
    }

    static getRegistry() {
        return app?.getRegistry();
    }

    static getTraceMap() {
        return AppUtils.getLevel()?.traceMapMod;
    }

    static getDebugger() {
        return app?.debuggerMod;
    }

    static getUserdataPorter() {
        return app?.userdataPorterMod;
    }

    static getUserdataPorterDispatcherElement() {
        return AppUtils.getUserdataPorter()?.dispatcherMod?.getElement();
    }

    static getConfigData() {
        return app?.configDataMod;
    }

    static getReaderData() {
        return app?.readerDataMod;
    }

    static getReaderDataDispatcherElement() {
        return AppUtils.getReaderData()?.dispatcherMod?.getElement();
    }

    static getAudioController() {
        return app?.audioControllerMod;
    }

    static getPreloader() {
        return app?.preloaderMod;
    }

    static getPageInjector() {
        return app?.pageInjectorMod;
    }

    static getPageInjectorDispatcherElement() {
        return AppUtils.getPageInjector()?.dispatcherMod?.getElement();
    }

    static getInjectedPage() {
        return app?.pageInjectorMod?.pageMod;
    }

    static getLevel() {
        return AppUtils.getInjectedPage()?.levelMod;
    }

    static getViewport() {
        return AppUtils.getLevel()?.viewportMod;
    }

    static getInputRouter() {
        return AppUtils.getLevel()?.inputRouterMod;
    }

    static getGameLoop() {
        return AppUtils.getLevel()?.gameLoopMod;
    }

    static setPaused(inPaused) {
        return AppUtils.getLevel()?.gameLoopMod?.setPaused(inPaused);
    }

    static getGameLoopDispatcherElement() {
        return AppUtils.getGameLoop()?.dispatcherMod?.getElement();
    }

    static getTime() {
        return AppUtils.getLevel()?.timeMod;
    }
} 