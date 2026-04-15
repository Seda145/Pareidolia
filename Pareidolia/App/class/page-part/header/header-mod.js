/*****
** Header for the app. Only one should be made. Displays navigation menus.
*****/
class HeaderMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.addModProp(ListenerMod);

        const eNavOverlay = this.getElement().querySelector(".navigation-overlay");

        const contentSeparatorMod = this.addMod(ContentSeparatorMod, { eParent: eNavOverlay });
        contentSeparatorMod.getElement().classList.add("navigation-overlay-icon");

        this.addNavItems("Load", NavItemPageMod, LoadUserdataPageMod);
        this.addNavItems("Help", NavItemPageMod, HelpPageMod);

        /* Events */

        const eMobileMenuIcon = this.getElement().querySelector(".mobile-menu-icon");
        this.listenerMod.listen(eMobileMenuIcon, "click", this.actOnMobileMenuIconClick);
        this.listenerMod.listen(eMobileMenuIcon, "keyup", this.actOnMobileMenuIconKeyUp);

        this.listenerMod.listen(eNavOverlay, "click", this.actOnNavOverlayClick);

        this.listenerMod.listen(window, "resize", this.actOnWindowResize);
        this.listenerMod.listen(AppUtils.getPageInjectorDispatcherElement(), "loaded-page", this.actOnLoadedPage);
    }

    prepareRemoval() {
        this.navItems = {};
        this.mobileNavItems = {};

        super.prepareRemoval();
    }

    getHTMLTemplate() {
        return `
<header class="header-mod">
    <div class="header-top">
        <div class="header-top-wrap max-width-wrap">
            <div class="banner-logo" style="background-image: url('${PathUtils.getAppImagePath() + 'logo_text_480x100.png'}')"></div>
        </div>
    </div>

    <div class="header-bottom">
        <div class="header-bottom-wrap max-width-wrap">
            <div class="header-bottom-logo" style="opacity: 0; background-image: url('${PathUtils.getAppImagePath() + 'logo_text_480x100.png'}')"></div>

            <nav class="header-nav-menu">
                <div class="header-nav-menu-inner">
                    <div class="fake-mobile-menu-icon" tabindex="0">
                        <div class="mobile-menu-icon-line"></div>
                        <div class="mobile-menu-icon-line"></div>
                        <div class="mobile-menu-icon-line"></div>
                    </div>
                </div>
            </nav>

            <div class="mobile-menu-icon" tabindex="0">
                <div class="mobile-menu-icon-line"></div>
                <div class="mobile-menu-icon-line"></div>
                <div class="mobile-menu-icon-line"></div>
            </div>
        </div>
    </div>

    <div class="navigation-overlay">
        
    </div>

    <nav class="mobile-nav-menu">
        <div class="mobile-nav-menu-inner">
 
        </div>
    </nav>
</header>
        `;
    }

    isNavigationStyleMobile() {
        return this.getElement().classList.contains("mobile-nav");
    }

    setNavigationStyleMobile() {
        this.getElement().classList.add("mobile-nav");
        // Nothing else is currently affecting the body scroll.
        document.body.classList.add("disable-scroll");

        // If we are showing a banner above the header bar, we should scroll down to content to ensure the menu and mobile icon fill the screen and align top right.
        // Then disable scroll on the page.

        const eHeaderTop = this.getElement().querySelector(".header-top");
        if (!UIUtils.isScrollPastElement(eHeaderTop)) {
            const eMain = document.getElementsByTagName("main")[0];
            if (eMain != null) {
                eMain.scrollIntoView();
            }
        }
    }

    removeNavigationStyleMobile() {
        this.getElement().classList.remove("mobile-nav");
        // Nothing else is currently affecting the body scroll.
        document.body.classList.remove("disable-scroll");
    }

    addNavItems(inNavTitle, InNavItemClass, InNavPageClass) {
        const eMobileNavMenuInner = this.getElement().querySelector(".mobile-nav-menu .mobile-nav-menu-inner");
        const eNavMenuInner = this.getElement().querySelector(".header-nav-menu .header-nav-menu-inner");

        this.addMod(InNavItemClass, { eParent: eMobileNavMenuInner, navTitle: inNavTitle, navPageClass: InNavPageClass });
        const pcNav = this.addMod(InNavItemClass, { navTitle: inNavTitle, navPageClass: InNavPageClass });
        // I prepend the desktop version manually instead of the default append to get the visual order right.
        eNavMenuInner.prepend(pcNav.getElement());
    }
	
	removeAllNavItems() {
        for (const modX of this.getModsInstanceOfClass(NavItemMod)) {
            this.removeMod(modX);
        }
	}

    removeNavItems(inNavTitle) {
        for (const modX of this.getModsInstanceOfClass(NavItemMod)) {
            if (modX.navTitle == inNavTitle) {
                this.removeMod(modX);
            }
        }
    }

    /* Events */

    actOnMobileMenuIconClick() {
        const eNavMenu = this.getElement().querySelector(".header-nav-menu");
        if (eNavMenu) {
            if (this.isNavigationStyleMobile()) {
                this.removeNavigationStyleMobile();
            }
            else {
                this.setNavigationStyleMobile();
            }
        }
    }

    actOnMobileMenuIconKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnMobileMenuIconClick();
        } 
    }

    actOnNavOverlayClick() {
        this.removeNavigationStyleMobile();
    }

    actOnWindowResize() {
        if (!this.isNavigationStyleMobile()) {
            return;
        }

        if (window.innerWidth > AppUtils.getScreenWidthMobile()) {
            this.removeNavigationStyleMobile();
        }
    }

    actOnLoadedPage(inEvent) {
        if (this.isNavigationStyleMobile()) {
            this.removeNavigationStyleMobile();
        }
    }
}