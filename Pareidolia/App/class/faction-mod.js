/*****
** Mod which tracks "faction" (group) it belongs to, and its relation to other factions.
** Could be used to group friendly characters vs neutral or enemy character groups.
*****/
class FactionMod extends TransformMod {
    #faction = null;

    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.#faction = inPrepData.faction;
        if (this.getFaction() == null) {
            console.error('missing faction.');
        }
    }

    getFaction() {
        return this.#faction;
    }

    static getRelations() {
        // TODO const static map?
        const relationMap = new Map([
            [ EFaction.human, new Map([ 
                [ EFaction.human,   EFactionRelation.neutral ],
                [ EFaction.monster, EFactionRelation.enemy ],
            ])],
            [ EFaction.monster, new Map([ 
                [ EFaction.human,   EFactionRelation.enemy ],
                [ EFaction.monster, EFactionRelation.friendly ],
            ])],
        ]);

        return relationMap;
    }

    static getRelationTo(inFromFaction, inToFaction) {
        return FactionMod.getRelations().get(inFromFaction).get(inToFaction);
    }

    getRelationWith(inFaction) {
        return FactionMod.getRelationTo(this.getFaction(), inFaction);
    }
}