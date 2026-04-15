/*****
** This is the app. Welcome.
*****/
class AppMod extends ElementMod {
    #userdataSetupComplete = false;
    
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        console.log("Hi! I am Roy Wierer (Seda145).\r\n\r\nCurious how my app works?\r\n\r\nType app into the console to inspect its current state. Everything is custom made. The core of this app is inspired by my own older apps (Ferret Tale, Heartbeat). This app works 100% offline.\r\n\r\nEnjoy!\r\n\r\n\r\n\r\n");

        // Inject self in document.
        document.body.querySelector('[data-component="app"]').replaceWith(this.getElement());

        // Display the app title instead of the htm file name.
        document.title = PathUtils.getAppDisplayName();

        // Inject favicon
        UIUtils.appendInnerHTML(document.head, `<link rel="icon" type="image/x-icon" href="${PathUtils.getAppIconsPath()}favicon.ico" />`);

        // With the registry set first, all Mods added later on with addMod get the same Registry.
        // Here I don't set the prop as "registryMod" because Mods will refer to the central registry without having their own RegistryMod. 
        // It's also currently a private prop, so injection wouldn't work.
        this.setRegistry(this.addMod(RegistryMod));
        this.addModProp(DispatcherMod);
        // Early load debugger so other classes can make calls right away.
        this.addModProp(DebuggerMod);
        // Preloader can be used to cache files when the browser does not.
        // Example: Rendering the same image 50 times on canvas can now be done while loading the image just once.
        this.addModProp(PreLoaderMod);
        this.addModProp(AudioControllerMod);
        this.addModProp(ConfigDataMod);
        this.addModProp(ReaderDataMod);
        this.addModProp(UserdataPorterMod);
        this.addModProp(PageInjectorMod);
        this.addModProp(HeaderMod);
        this.addModProp(FooterMod);
        this.addMod(BodyMod);

        this.getElement().append(this.headerMod.getElement());
        this.getElement().append(this.pageInjectorMod.getElement());
        this.getElement().append(this.footerMod.getElement());

        this.pageInjectorMod.loadPage(LoadUserdataPageMod);

        /* Events */

        const listenerMod = this.addMod(ListenerMod);
        listenerMod.listen(this.userdataPorterMod.dispatcherMod.getElement(), "loaded-data-from-file", this.actOnUserdataLoadedDataFromFile, { once: true });
        listenerMod.listen(window, "beforeunload", this.actOnPossibleDataLossOnUnload);
        listenerMod.listen(window, "onclose", this.actOnPossibleDataLossOnUnload);
    }

    isUserdataSetupComplete() {
        return this.#userdataSetupComplete;
    }

    getHTMLTemplate() {
        return (`<div class="app-mod"></div>`);
    }

    /* Events */

    actOnUserdataLoadedDataFromFile() {
        // This event may only run once. LoadUserdataPage will not be used again.
        // We will navigate away from LoadUserData through PageInjector.

        this.#userdataSetupComplete = true;

        console.log(`app completed userdata setup, and will navigate to the next page.`);

        // We move on to the game and never move back to other pages.
        // I even destroy the header and footer so I can let the game and its input logic take over.
        this.headerMod.getElement().classList.add("prepare-removal");
        this.footerMod.getElement().classList.add("prepare-removal");
        this.pageInjectorMod.pageMod.getElement().classList.add("prepare-removal");

        this.addMod(TimeoutMod, { timeout: { time: 1100, bDestroy: true, func: () => { 
            this.headerMod.destroy();
            this.footerMod.destroy();
            const loadingOverlayMod = this.addMod(LoadingOverlayMod, { eParent: this.getElement() });

            // Timeout seems required or the overlay won't show while loading.
            this.addMod(TimeoutMod, { timeout: { time: 20, bDestroy: true, func: () => { 
                this.pageInjectorMod.loadPage(GamePageMod);
                loadingOverlayMod.destroy();
            }}});
        }}});
    }

    actOnPossibleDataLossOnUnload(inEvent) {
        if (!this.isUserdataSetupComplete()) {
            // No need to bother the user if there is no risk of data loss.
            return;
        }

        inEvent.preventDefault();
        // console.log("A default browser alert should pop up now to instruct users to save before unloading the app.");
    }
}
