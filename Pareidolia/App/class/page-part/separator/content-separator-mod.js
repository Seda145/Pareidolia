/*****
** A visual that separates content in any direction, displayed more similar to an icon than a line.
** Used this for an anchor links and as menu transform indicator in the past.
*****/
class ContentSeparatorMod extends ElementMod {
    getHTMLTemplate() {
        return (`
<div class="content-separator-mod">
    <div class="content-separator">
        <div class="separator-icon"></div>
    </div>
</div>
        `);
    }
}