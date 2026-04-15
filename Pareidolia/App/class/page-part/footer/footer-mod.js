/*****
** Footer for the app. Only one should be made.
*****/
class FooterMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        const eFooterNoticeCopyright = this.getElement().querySelector(".footer-notice-copyright");
        eFooterNoticeCopyright.innerText = `© ${AppUtils.getPublicationYear()}: Roy Wierer. All rights reserved.`;

        const eFooterNoticeVersion = this.getElement().querySelector(".footer-notice-version");
        eFooterNoticeVersion.innerText = `Version: ${AppUtils.getVersion()}`;
    }

    getHTMLTemplate() {
        return `
<footer class="footer-mod">
    <div class="footer-wrap max-width-wrap">
        <p class="footer-notice footer-notice-copyright"></p>
        <p class="footer-notice footer-notice-version"></p>
    </div>
</footer>
        `;
    }
}
