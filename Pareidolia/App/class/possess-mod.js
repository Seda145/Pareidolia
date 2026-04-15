/*****
** Mod for Pawn which alters Pawn's Mods based on what controls it (AI or Player).
*****/
class PossessMod extends Mod {
    prepareRemoval() {
        this.unpossess();

        super.prepareRemoval();
    }

    playerPossess() {
        this.unpossess();

        // Inject on parent (Nesting could make getter complexity.)
        this.getParentMod().addModProp(InputReceiverMod);
        AppUtils.getInputRouter().setLateReceiver(this.getParentMod().inputReceiverMod);
    }

    aiPossess() {
        // Inject on parent (Nesting could make getter complexity.)
        // TODO AI behavior model injection.
        this.getParentMod().addModProp(AIMod);
    }

    unpossess() {
        AppUtils.getInputRouter()?.setLateReceiver(null);
        this.getParentMod().inputReceiverMod?.destroy();
        this.getParentMod().aIMod?.destroy();
    }
}