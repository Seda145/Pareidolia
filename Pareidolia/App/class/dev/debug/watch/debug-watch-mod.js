
/*****
** Mod injected into DebuggerMod.
** This Mod visualizes data you provide for debugging purposes.
*****/
class DebugWatchMod extends Mod {
    prepareRemoval() {
        this.clear();

        super.prepareRemoval();
    }

    watch(inData) {
        // Override. Not clearing by default.
    }

    clear() {
        // Override
    }
}