/*****
** Mod which acts as a central registry, which all mods register to.
** See (Mod).
*****/
class RegistryMod extends Mod {
    #modRegistry = new Map();

    prepareRemoval() {
        // If the registry is going to be removed, everything else should already be breaking / broken down.
        // So I'm not unregistering stuff here through unregister method.
        this.getModRegistry().clear();

        super.prepareRemoval();
    }

    getModRegistry() {
        return this.#modRegistry;
    }
	
    addMod(InModClass) {
        return super.addMod(InModClass, this);
    }

    register(inMod) {
        // Max map size is 16.7 million.
        this.getModRegistry().set(inMod.getModID(), inMod);
    }

    unregister(inMod) {
        this.getModRegistry().delete(inMod.getModID());
    }
}