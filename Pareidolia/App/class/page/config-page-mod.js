/*****
** A content page, that can be injected by PageInjector on demand.
*****/
class ConfigPageMod extends ElementMod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        const eConfigFieldsetWrap = this.getElement().querySelector(".config-fieldset-wrap");

        const supportFieldset = this.addMod(FieldsetMod, { eParent: eConfigFieldsetWrap, title: "Support" })
        const audioFieldset = this.addMod(FieldsetMod, { eParent: eConfigFieldsetWrap, title: "Audio" })

        this.addModProp(ListenerMod);

        const buildConfigField = function(inThis, inConfigFieldClass, newPrepData) {
            const configFieldX = inThis.addMod(inConfigFieldClass, newPrepData);
            inThis.listenerMod.listen(configFieldX.dispatcherMod.getElement(), "user-change", inThis.actOnAnyConfigFieldChange);
        }

        buildConfigField(this, ConfigFieldCheckboxMod, { eParent: supportFieldset.getElement(), fieldName: 'save_file_download_reminder', displayName: 'Remind to check downloads', helpText: 'Enabling this will show a popup when you download your progress. This popup reminds you to check if your file(s) arrived in your downloads folder.' });
        buildConfigField(this, ConfigFieldRangeMod, { eParent: audioFieldset.getElement(), fieldName: 'music_volume', displayName: 'Music volume', minValue: 0, maxValue: 1, stepValue: 0.1, helpText: 'Music is often continuous background audio, but not related to environmental sounds.' });
        buildConfigField(this, ConfigFieldRangeMod, { eParent: audioFieldset.getElement(), fieldName: 'ambience_volume', displayName: 'Ambience volume', minValue: 0, maxValue: 1, stepValue: 0.1, helpText: 'Ambience is background audio related to the environment, such as continuous rain or city sounds.' });
        buildConfigField(this, ConfigFieldRangeMod, { eParent: audioFieldset.getElement(), fieldName: 'sound_effects_volume', displayName: 'Sound effect volume', minValue: 0, maxValue: 1, stepValue: 0.1, helpText: 'A sound effect is a short sound which does not play continuously.' });
    }

    getHTMLTemplate() {
        return `
<div class="config-page-mod">
    <div class="max-width-wrap">
        <h1>Settings</h1>

        <div class="config-fieldset-wrap">
        
        </div>
    </div>
</div>
        `;
    }

    /* Events */

    actOnAnyConfigFieldChange(inEvent) {
        if (inEvent.isUserChange) {
            AppUtils.getConfigData().setConfigVal(inEvent.configField.fieldName, inEvent.configField.getValidatedValue());
        }
    }
}