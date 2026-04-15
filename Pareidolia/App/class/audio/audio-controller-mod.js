/*****
** AudioController is a manager for playing sound effects and background music, managing them in one place.
*****/
class AudioControllerMod extends Mod {
    prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);

        this.addModProp(AudioTrackMod, AudioControllerMod.getMusicTrackId());
        this.addModProp(AudioTrackMod, AudioControllerMod.getAmbienceTrackId());
        this.addModProp(AudioTrackMod, AudioControllerMod.getSoundTrackId());
    }

    static getShortFadeDuration() {
        return 40;
    };

    static getLongFadeDuration() {
        return 500;
    };

    static getMusicTrackId() {
        return "musicAudioTrackMod";
    }

    static getAmbienceTrackId() {
        return "ambienceAudioTrackMod";
    }

    static getSoundTrackId() {
        return "soundAudioTrackMod";
    }

    getAudioTrack(inTrackId) {
        return this[inTrackId];
    }

    setAudioByTrack(inAudioTrack, inDir, inAudioName, inLoop, inAllowReRequest, inFadeDuration, inTargetVolume) {
        if (inAudioTrack != null) {
            inAudioTrack.setAudio(inDir, inAudioName, inLoop, inAllowReRequest, inFadeDuration, inTargetVolume);
        }
    }
    
    setAudio(inAudioTrackId, inDir, inAudioName, inLoop, inAllowReRequest, inFadeDuration, inTargetVolume) {
        this.setAudioByTrack(this[inAudioTrackId], inDir, inAudioName, inLoop, inAllowReRequest, inFadeDuration, inTargetVolume);
    }

    stopAudioByTrack(inAudioTrack, inFadeDuration) {
        this.setAudioByTrack(inAudioTrack, null, null, false, true, inFadeDuration, 1);
    }

    stopAudio(inAudioTrackId, inFadeDuration) {
        this.stopAudioByTrack(this[inAudioTrackId], inFadeDuration);
    }

    stopAllAudio(inFadeDuration) {
        this.stopAudioByTrack(this[AudioControllerMod.getMusicTrackId()], inFadeDuration);
        this.stopAudioByTrack(this[AudioControllerMod.getAmbienceTrackId()], inFadeDuration);
        this.stopAudioByTrack(this[AudioControllerMod.getSoundTrackId()], inFadeDuration);
    }

    // playSimpleSoundEffect(inDir, inAudioName) {
    //     // "Do and forget" type audio meant for short sound effects that can run simultaneously. 
    //     // These sounds don't use audio track logic. They don't loop, don't transition, and don't replace another.
    //     // TODO distance based volume factor.
    //     // TODO context based sound filtering (echo, reverb etc.)
    //     // TODO if desired limit simultaneous play count (or per sound effect, say X is max instead of 200 gunshots.)

    //     const audio = new Audio(inDir + inAudioName);
    //     if (audio == null) {
    //         console.error(`Audio: ${inAudioName}, error`);
    //         return;
    //     }
    //     // console.log(`Audio: ${inAudioName}, Playing`);
    //     audio.loop = false;

    //     // Play does not happen if not interacted with the document first.
    //     audio.play().catch((inErr) => { console.error("Error on audio.play(): " + inErr); });
        
    //     audio.volume = AppUtils.getConfigData().getConfigVal("sound_effects_volume");
    //     // console.log(`Audio: ${inAudioName}, volume: ${audio.volume}`);
    // }
}