// /*****
// ** 
// *****/
// class AudioSourceMod extends TransformMod {
//     #audioInfo = new Map();

//     getAudioInfo() {
//         return this.#audioInfo;
//     }

//     addAudioInfo(inInfoObj) {
//         // Just checking the structure. This gives an overview of what's in it.
//         // A unique id is made (not in inInfoObj), to reference audio with.
//         // The AudioSourceMod itself is used for base information (TransformMod: (distance to audio), etc.).
//         // This mod does not play audio.
        
//         if (inInfoObj.path == null) {
//             console.error('Invalid audio path.');
//             return;
//         }
//         inInfoObj.bLoop = inInfoObj.bLoop ?? false;

//         const audioId = crypto.randomUUID();
//         this.getAudioInfo().set(audioId, inInfoObj);
//         return audioId;
//     }

//     removeAudioInfo(inId) {
//         this.getAudioInfo().delete(inId);
//     }
// }