/*****
** Modifier which uses css to alter cursor appearance within elements.
*****/
class CursorMod extends Mod {
    #eCursorParent = null;
    #cursorClass = '';

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.#eCursorParent = inPrepData.eCursorParent;
        this.setCursorClassByPrefix(inPrepData.cursorClass);
    } 

    prepareRemoval() {
        this.setCursorClassByPrefix('');
        this.#eCursorParent = null;

        super.prepareRemoval();
    }

    getECursorParent() {
        return this.#eCursorParent;
    }

    getCursorClass() {
        return this.#cursorClass;
    }

    setCursorClassByPrefix(inPrefix) {
        // Currently I override the cursor itself through css, instead of adding "a cursor widget mod".

        if (typeof inPrefix !== 'string') {
            console.error('Arg expected to be string.');
            return;
        }

        // Remove old value.
        if (this.getCursorClass() != '') {
            this.getECursorParent().classList.remove(this.getCursorClass());
        }

        // Set new value.
        this.#cursorClass = inPrefix;
        if (this.getCursorClass() != '') {
            this.#cursorClass += '-cursor-mod';
            this.getECursorParent().classList.add(this.getCursorClass());
        }
    }
}