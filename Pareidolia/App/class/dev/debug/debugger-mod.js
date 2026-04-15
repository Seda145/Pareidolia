
/*****
** The central debugger program of the app.
** This controls what can be debugged and how.
** The "how" is called a debug watch (see debug watch mod).
** If you don't want to debug a category, don't add the debug watch.
*****/
class DebuggerMod extends Mod {
    #debugWatches = new Map();

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        console.log("DebuggerMod active.");

        // Add desired debug categories and the object that debugs it.
        // Calls to "watch" will be processed if the category is present.
        // Ordered categories by likeliness of draw order. (prim on top of delaunay etc.) orders canvas elements.

        // this.addDebugWatch(EDebugCategory.genericGrid,                       GridDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.testFloodFill,                     FloodFillDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.testBinarySpacePartition,          BinarySpacePartitionDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.testBinarySpacePartitionBiome,     BinarySpacePartitionBiomeDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.testDelaunay,                      DelaunayDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.testPrim,                          PrimDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.testAStar,                         AStarDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.levelVisuals,                      LevelVisualDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.trace,                             TraceDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.camVisibilitytrace,                TraceDebugWatchMod);
        // this.addDebugWatch(EDebugCategory.navigatorTrace,                    TraceDebugWatchMod);
        this.addDebugWatch(EDebugCategory.stat,                              StatDebugWatchMod);
    }

    getDebugWatches() {
        return this.#debugWatches;
    }

    addDebugWatch(inDebugCategory, inDebugwatchModClass) {
        this.getDebugWatches().set(inDebugCategory, this.addMod(inDebugwatchModClass));
    }

    removeDebugWatch(inDebugCategory) {
        this.removeMod(this.getDebugWatches().get(inDebugCategory));
        this.getDebugWatches().delete(inDebugCategory);
    }

    watch(inData) {
        // Watch if a debug watch is present.
        this.getDebugWatches().get(inData.debugCategory)?.watch(inData);
    }

    clear(inDebugCategory) {
        // Clear debug watch if present. Does not remove it.
        this.getDebugWatches().get(inDebugCategory)?.clear();
    }

    clearAll() {
        // Clear debug watches present. Does not remove them.
        for (const catX of this.getDebugWatches().keys()) {
            this.clear(catX);
        }
    }
}