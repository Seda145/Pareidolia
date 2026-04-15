/*****
** 
*****/
class BodyMod extends Mod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        /* Events */

        const listener = this.addMod(ListenerMod);
        listener.listen(window, "scroll", this.actOnScrollOrResize);
        listener.listen(window, "resize", this.actOnScrollOrResize);
        this.readScrollPosition();

        // Adding this class allows CSS transitions on page load. 
        this.addMod(TimeoutMod, { timeout: { time: 1, bDestroy: true, func: () => { document.body.classList.add("js-loaded-app"); }}});
    }

    readScrollPosition() {
        if (UIUtils.isScrollAtTop()) {
            document.body.classList.add('scroll-at-top');
            document.body.classList.remove('scroll-left-top');
            document.body.classList.remove('scroll-past-header-top');
        } else {
            document.body.classList.add('scroll-left-top');
            document.body.classList.remove('scroll-at-top');

            const el = document.querySelector("header .header-top");
            document.body.classList.toggle('scroll-past-header-top', el != null && UIUtils.isScrollPastElement(el));

            document.body.classList.toggle('scroll-at-bottom', UIUtils.isScrollAtBottom());
        }
    }

    /* Events */

    actOnScrollOrResize() {
        this.readScrollPosition();
    }
}