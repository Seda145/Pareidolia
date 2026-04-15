/*****
** NavItem instructs Navigation to navigate to a page class.
** This widget is used by the header, to display buttons that navigate through the app.
*****/
class NavItemPageMod extends NavItemMod {
	prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);
		
        this.NavPageClass = inPrepData.navPageClass;

        // Need to simulate the response of actOnNavigationNavigateTo right away,
        // because navigation links are built late (after UI navigation becomes allowed).
        if (AppUtils.getPageInjector().pageMod != null) {
            this.updateActiveStateByPageClass(AppUtils.getPageInjector().pageMod.constructor);
        }

        /* Events */

        this.listenerMod.listen(AppUtils.getPageInjectorDispatcherElement(), "loaded-page", this.actOnPageLoaded);
    }

    updateActiveStateByPageClass(InPageClass) {
        this.getElement().classList.toggle("active", InPageClass == this.NavPageClass);
    }

    /* Events */

    actOnClick() {
        AppUtils.getPageInjector().loadPage(this.NavPageClass);
    }

    actOnPageLoaded(inEvent) {
        this.updateActiveStateByPageClass(inEvent.navPageClass);
    }
}
