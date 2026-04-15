/*****
** Note: Injection design is as follows:
**
** Contrary to what I usually do, I don't default to using the observer pattern to have components update themselves.
** In this app, components are often destroyed and replaced with new ones.
** Example: PageInjector recreates all its inner components, in just one response to Navigation.
**
** This app is compact and planned very specifically. Only the plan allows the code reduction.
** Benefit: a lot of code (observers, checks, UI, etc.) is not required.
**
** The plan: 
** 1. Allowed user navigation is conditional and ordered.
** 2. Before having valid userdata, a user navigates only to "help", or "load userdata".
** 3. After getting valid userdata, a user can no longer navigate to "load userdata", but more navigation is allowed.
** 4. Content type is very specific to a page (No component listens to settings, etc.).
** 5. PageInjector recreates a full Page, so that a new page will load in the app's latest state. 
** 6. Handle content external to Page properly (audioController playing audio for a page should be stopped when navigating, etc.).
**
** The intended user's interaction with the app could look like:
** 1. User nav to settings page. 2. User changes settings. 3. User nav to game page. 4. game page is recreated using new settings.
**
** TODO all the above is copied from my previous app, but recreation of the game page on this app might be undesired. Review this.
*****/
class PageInjectorMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.addModProp(DispatcherMod);
    }

    getHTMLTemplate() {
        return `<main class="page-injector-mod"></main>`;
    }

    unloadPage() {
        if (this.pageMod != null) {
            document.body.classList.remove("injected-page-" + this.pageMod.constructor.name);
        }

        this.removeMod(this.pageMod);

        this.getElement().classList.remove("page-injector-mod-fade-in");
		
        this.removeMod(this.timeoutMod);
    }

    loadPage(inModClass) {
        const hasPreviousNav = this.pageMod != null;

        this.unloadPage();

        this.addModProp(inModClass, "pageMod", { eParent: this.getElement() });

        document.body.classList.add("injected-page-" + this.pageMod.constructor.name);

        // After navigating, we scroll up to main content.
        // Otherwise scroll position from the previous page is used on the new page.
        //
        // I had the idea to top scroll the front page to top on page load (the mobile menu isn't open then), 
        // But chrome seems to override it in an odd attempt to restore scroll.
        //
        // I don't want to scroll down to main initially (we'd be on the front page).
        //
        if (hasPreviousNav) {
            this.getElement().scrollIntoView({ behavior: 'instant' });
        }

        this.addModProp(TimeoutMod, null, { timeout: { time: 50, bDestroy: true, func: () => { this.getElement().classList.add("page-injector-mod-fade-in"); }}});

        let event = new Event('loaded-page', { bubbles: false });
        event.navPageClass = this.pageMod.constructor;
        this.dispatcherMod.dispatch(event);
    }
}