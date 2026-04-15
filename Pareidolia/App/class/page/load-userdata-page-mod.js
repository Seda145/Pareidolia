/*****
** A content page, that can be injected by PageInjector on demand.
** Used to let the user upload his user data folder, after which this page is no longer used.
*****/
class LoadUserdataPageMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        const eBackground = this.getElement().querySelector(".load-userdata-page-background");
        eBackground.style.backgroundImage = `url('${PathUtils.getAppImagePath()}app_background.png')`;

        const backgroundLightingMod = this.addMod(BackgroundLightingMod);
        this.getElement().querySelector('[data-component="background-lighting"]').replaceWith(backgroundLightingMod.getElement());

        const eWelcomeToAppHeader = this.getElement().querySelector(".welcome-to-app-header");
        eWelcomeToAppHeader.innerText = `Welcome to ${PathUtils.getAppDisplayName()}!`;

        /* Events */

        const listenerMod = this.addMod(ListenerMod);
        listenerMod.listen(AppUtils.getUserdataPorterDispatcherElement(), "load-data-from-file-critical-error", this.actOnUserdataPorterLoadDataFromFileCriticalError);

        const eInputUserdataFolder = this.getElement().querySelector('.input-userdata-folder');
        listenerMod.listen(eInputUserdataFolder, "change", this.actOnInputUserdataFolderChange);

        const eCopyPath = this.getElement().querySelector(".load-userdata-two-steps-copy-path");
        listenerMod.listen(eCopyPath, "click", this.actOnCopyPathClick);
        listenerMod.listen(eCopyPath, "keyup", this.actOnCopyPathKeyUp);

        const eNavHelpPage = this.getElement().querySelector(".nav-help-page");
        listenerMod.listen(eNavHelpPage, "click", this.actOnNavHelpPageClick);
        listenerMod.listen(eNavHelpPage, "keyup", this.actOnNavHelpPageKeyUp);

        // TODO disable below bypass block of userdata loading. Currently I load test data.
        // Mind the CSS transition time.
        this.addMod(TimeoutMod, { timeout: { time: 1000, bDestroy: true, func: () => { AppUtils.getUserdataPorter().importTestData() }}});
    }

    getHTMLTemplate() {
        return `
<div class="load-userdata-page-mod">
    <div data-component="background-lighting"></div>

    <div class="load-userdata-page-background"></div>

    <div class="max-width-wrap">
        <div class="load-userdata-section">
            <h2 class="welcome-to-app-header"></h2>

            <p>New here? <a class="nav-help-page" tabindex="0">Read the Help page</a></p>

            <p>Ready? Let's load your data:</p>

            <div class="load-userdata-two-steps-wrap">
                <a class="load-userdata-two-steps-copy-path" tabindex="0">1. Click here to copy this app's userdata folder path.</a>

                <p>2. Load that folder:</p>

                <input class="input-userdata-folder button-type-1" type="file" webkitdirectory="true"/>
            </div>
        </div>
    </div>
</div>
        `;
    }

    /* Events */

    actOnUserdataPorterLoadDataFromFileCriticalError() {
        // If I don't reset the value to "",
        // The input element will display that X amount of files have been loaded,
        // And reloading the same path will have no effect.
        //
        // It is also a problem if we edited a file in a text editor to fix something, then try to reload it, which doesn't work.
        //
        const eInputUserdataFolder = this.getElement().querySelector('.input-userdata-folder');
        eInputUserdataFolder.value = "";
        console.warn("A critical error (alert displayed) was detected during import. Fix the mentioned error and try again.");
    }

    async actOnInputUserdataFolderChange(inEvent) {
        inEvent.preventDefault();

        AppUtils.getUserdataPorter().importUserdataFolder(inEvent.currentTarget.files);
    }

    actOnCopyPathClick() {
        // Remove the first / in /C:/, and remove URI symbols (%20 to whitespace etc.).
        const decodePath = decodeURI(PathUtils.getUserdataPath().substring(1));
        // The Readme explains that paths should explain no symbols (although whitespace is allowed),
        // So there "shouldn't" be strings like %20 on the actual app directory path.
        // The URL however displays otherwise, so what I'm decoding here may not be accurate.
        // TODO, can I get rid of that behavior, and add in symbol support after all?
        // The decode is required because you can't paste the original path into Windows File Explorer.

        // console.log("Writing userdata folder path to the clipboard: ");
        // console.log(decodePath);
        navigator.clipboard.writeText(decodePath);
    }

    actOnNavHelpPageClick() {
        // Quick dirty way to include a help page link.
        // The help page is available at all times through the app.
        // Right now I don't do any post building injection of navigation links into content, 
		// and I just declared the help page before all other pages.
        // Then we can do:
        AppUtils.getPageInjector().loadPage(HelpPageMod);
        // I honestly don't expect navigation injection into content to happen anywhere but here. 
        // It's just useful to point new users to the help page on launch page right away instead of letting them search for it.
		// A more common solution could be made if I'm ever going to add in navigation links.
    }

    actOnCopyPathKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnCopyPathClick();
        }
    }

    actOnNavHelpPageKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnNavHelpPageClick();
        }
    }
}