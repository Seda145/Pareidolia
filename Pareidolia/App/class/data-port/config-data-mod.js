/*****
** Part of user data imported / exported / handled by UserdataPorterMod.
*****/
class ConfigDataMod extends Mod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.addModProp(DispatcherMod);
    }

    prepareRemoval() {
        this.data = null;
        
        super.prepareRemoval();
    }

    setData(inData) {
        // Look at UserdataPorter.exportProgressJson for a struct overview.
        this.data = inData;

        // console.log("ConfigData received new data:");
        // console.log(this.data);
    }

    getConfigVal(inConfigField) {
        const valueX = this.data[inConfigField];
        if (valueX == null) {
            console.error(`The config field does not exist: ${inConfigField}`);
        }
        return valueX;
    }

    setConfigVal(inConfigField, inValue) {
        if (this.data[inConfigField] == null) {
            console.error(`The config field does not exist: ${inConfigField}`);
            return;
        }
        this.data[inConfigField] = inValue;

        let setConfigValEvent = new Event('set-config-val', { bubbles: false });
        setConfigValEvent.configField = inConfigField;
        this.dispatcherMod.dispatch(setConfigValEvent);
    }

    async import(inDataStruct) {
        try {
            let dataToUse = ConfigDataMod.getDefaultDataStructure();

            // console.log("Detected progress.json. Parsing for config: ")
            const importedData = JSON.parse(await inDataStruct.progress.text());

            if (Object.entries(importedData).length == 0) {
                // console.log("progress.json data empty. Using defaults for config.");
            }
            else {
                dataToUse = importedData.config;
                // console.log("config from progress.json used.");
            }

            this.setData(dataToUse);
            return true;
        }
        catch {
            alert("Error: progress.json contains a syntax error.");
            return false;
        }
    }

    static getDefaultDataStructure() {
        return {
            "music_volume": "1",
            "ambience_volume": "1",
            "sound_effects_volume": "1",
            "save_file_download_reminder": true
        };
    }
}