/*****
** AudioTrack plays audio and fades out / in volume when requested to play new audio.
** Used together with AudioController.
*****/
class AudioTrackMod extends Mod {
    // fadeDuration: Integer >= 1.
    #fadeDuration = 500;
    #fadePosition = 0;
    // Integer >= 0 && <= 1.
    #targetVolume = 1;
    #audio = null;
    #audioName = null;
    #requestedDir = null;
    #requestedAudioName = null;

	prepareRemoval() {
        this.stopAudioDirectly();
        
        super.prepareRemoval();
    }

    getFadeDuration() {
        return this.#fadeDuration;
    }

    getFadePosition() {
        return this.#fadePosition;
    }

    getTargetVolume() {
        return this.#targetVolume;
    }

    getAudio() {
        return this.#audio;
    }
    
    getAudioName() {
        return this.#audioName;
    }  

    getRequestedDir() {
        return this.#requestedDir;
    }

    getRequestedAudioName() {
        return this.#requestedAudioName;
    }

    stopAudioDirectly() {
		this.#audioName = null;
		if (this.getAudio() != null) {
			// console.log(`Audio: ${this.getAudioName()}, Stopping.`);
			this.getAudio().pause();
			this.#audio = null;
		}
    }

    setAudio(inDir, inAudioName, inLoop, inAllowReRequest, inFadeDuration, inTargetVolume) {
        if (!inAllowReRequest
            && inDir == this.getRequestedDir() 
            && inAudioName == this.getRequestedAudioName()
            ) {
            // No change. Do nothing. Don't restart.
            // console.debug(`Audio: ${this.getRequestedAudioName()}, already requested.`);
            return;
        }

        this.#requestedDir = inDir;
        this.#requestedAudioName = inAudioName;

        this.removeMod(this.intervalMod);

        this.#fadeDuration = Math.max(1, inFadeDuration);
        this.#fadePosition = this.getAudio() != null ? this.getFadeDuration() * -1 : 0;
        this.#targetVolume = Math.max(0, Math.min(1, inTargetVolume));

        this.addModProp(IntervalMod, null, { interval: { speed: 1, func: () => {
            if (this.getAudio() != null) {
                // 1 to 0, then 0 to 1, assuming this.getTargetVolume() == 1.
                let volInterp = Math.abs(this.getFadePosition() / this.getFadeDuration()) * this.getTargetVolume();
                // When fading out, avoid bumping up volume back to one for requrring requests.
                // The latest audio request will be fading in after the first fade out completes.
                const isFadingOut = this.getFadePosition() < 0;
                if (isFadingOut) {
                    if (volInterp > this.getAudio().volume) {
                        // console.log(`Audio: ${this.getAudioName()}, clamping volume to resume fade out.`);
                        volInterp = this.getAudio().volume;
                    }
                }

                this.getAudio().volume = volInterp;
            }

            if (this.getFadePosition() == 0) {
                // Stop current audio.

				this.stopAudioDirectly();

                // Start new audio.

                this.#audioName = inAudioName;

                if (this.getAudioName() != null) {
                    this.#audio = new Audio(this.getRequestedDir() + this.getAudioName());
                    if (this.getAudio() == null) {
                        console.error(`Audio: ${this.getAudioName()}, error`);
                        this.removeMod(this.intervalMod);
                        return;
                    }
                    // console.log(`Audio: ${this.getAudioName()}, Playing`);
                    this.getAudio().loop = inLoop;
                    // Play does not happen if not interacted with the document first.
                    this.getAudio().play().catch((inErr) => { console.error("Error on audio.play(): " + inErr); });
                    
                    // console.log(`Audio: ${this.getAudioName()}, target volume: ${this.getTargetVolume()}`);
                }
                else {
                    // Can stop here, because there is no new audio. We faded out to null.
                    // console.log(`Audio: ${this.getAudioName()}, fade out completed.`);
                    this.removeMod(this.intervalMod);
                }
            } 
            else if (this.getFadePosition() >= this.getFadeDuration() - 1) {
                // console.log(`Audio: ${this.getAudioName()}, fade out and in completed.`);
                this.removeMod(this.intervalMod);
            }

            // Increment with 1MS, just like the interval.
            this.#fadePosition++;
        }}});
    }
}