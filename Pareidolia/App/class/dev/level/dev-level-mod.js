/*****
** 
*****/
class DevLevelMod extends LevelMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        let pawnToPossess = this.addMod(PawnMod, { texture: 'icon_question_red.png', spawnTransform: { x: 1, y: 1, rotZ: 0} });;
        pawnToPossess.possessMod.playerPossess();
        this.viewportMod.setActiveCamera(pawnToPossess.cameraMod);

        // To test on the game viewport.

        let attachedVisual = pawnToPossess.visualMod.addMod(VisualMod, { texture: 'icon_question_blue.png' });
        attachedVisual.setTransform({
            x: 100,
            y: 0,
            rotZ: 0
        });

        let attachedVisual2 = attachedVisual.addMod(VisualMod, { texture: 'icon_question_green.png' });
        attachedVisual2.setTransform({
            x: 200,
            y: 0,
            rotZ: 0
        });

        this.addMod(IntervalMod, { interval: { speed: 16, func: () => { 
            let newTransform = structuredClone(pawnToPossess.getTransform());
            newTransform.x += 1;
            newTransform.y += 2;
            newTransform.rotZ = MathUtils.addRotRadians(newTransform.rotZ, 0.05);
            pawnToPossess.setTransform(newTransform);

            let newTransform2 = structuredClone(attachedVisual.getTransform());
            // newTransform2.x += 0.2;
            // newTransform2.y += 0.1;
            newTransform2.rotZ = MathUtils.addRotRadians(newTransform.rotZ, -0.05);
            attachedVisual.setTransform(newTransform2);
        }}});
    }
}