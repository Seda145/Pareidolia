/*****
** Independend global utility to retrieve filesystem paths.
** Used to build absolute paths when the app's root folder has to be figured out.
*****/
class PathUtils {
	
	// App name.
	
    static getAppName() {
        return "Pareidolia";
    }

    static getAppDisplayName() {
        return "Pareidolia";
    }

	// Path support. 
	// (TODO see if can fix the Ferret Tale support)

    static getUnsupportedUserdataChars() {
        // I ran into the issue earlier that if a user made (Ferret Tale) story has a name with a "#" in it,
        // Any file requests on audio would fail. The get request would cut off the local url at the #.
        // TODO: What exact symbols are a problem and when (what browser, what OS, what about other languages? etc.)
        // Currently I just added a bunch "just in case".
        // If I run a UserdataPorter check on this, we can halt any path with a certain char.
        return ['`', '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '+', '=', '\\', '|', '[', ']', '{', '}', ':', ';', '\'', '"', ',', '<', '>', '?'];
		// TODO On my app "Heartbeat" I didn't get the above symbol issue on audio paths, 
		// perhaps because I take the file references directly from the import data (instead of rebuilding).
		
        // TODO since I'm copying all the above from my previous apps Heartbeat and Ferret Tale I should check if the symbol issue applies at all. There probably won't be a user import of media files. Update help page then as well.
    }

    static findUnsupportedUserdataChars(inString) {
        let unsupportedChars = [];

        for (const charX of inString) {
            if (PathUtils.getUnsupportedUserdataChars().includes(charX)) {
                if (!unsupportedChars.includes(charX)) {
                    // console.log(`unsupported char detected: ${charX} in string: ${inString}`);
                    unsupportedChars.push(charX);
                }
            }
        }

        return unsupportedChars;
    }

	// Path conversion.

    static getImageAsBackgroundUrl(inImage) {
        return `url('${inImage}')`;
    }

    static getAppRootPath() {
        return document.location.pathname.split('/' + PathUtils.getAppName() + '/App/')[0] + '/' + PathUtils.getAppName() + '/App/';
    }
	
	// App paths (image)

    static getAppImagePath() {
        return PathUtils.getAppRootPath() + 'image/';
    }

    static getAppHelpImagePath() {
        return PathUtils.getAppImagePath() + 'help/';
    }

    static getAppIconsPath() {
        return PathUtils.getAppImagePath() + 'icon/';
    }
	
    static getGameImagePath() {
        return PathUtils.getAppImagePath() + 'game/';
    }

    static getGameImage(inImage) {
        return PathUtils.getGameImagePath() + inImage;
    }

    static getGameImageAsBackgroundUrl(inImage) {
        return PathUtils.getImageAsBackgroundUrl(PathUtils.getGameImage(inImage));
    }

	// App paths (audio)
	
	static getAppAudioPath() {
        return PathUtils.getAppRootPath() + 'audio/';
    }
	
	static getGameAudioPath() {
        return PathUtils.getAppAudioPath() + 'game/';
    }

	// App paths (userdata)

    static getUserdataPath() {
        return PathUtils.getAppRootPath() + "userdata/";
    }

	// App paths (stories)

    static getStoriesPath() {
        return PathUtils.getUserdataPath() + "stories/";
    }

    static getStoryPath(inStoryName) {
        return PathUtils.getStoriesPath() + inStoryName + "/";
    }

    static getStoryAudioFolder(inStoryName) {
        return PathUtils.getStoryPath(inStoryName) + "audio/";
    }

    static getStoryAudioPath(inStoryName, inFileName) {
        return PathUtils.getStoryPath(inStoryName) + "audio/" + inFileName;
    }

    static getStoryImagesPath(inStoryName, inFileName) {
        return PathUtils.getStoryPath(inStoryName) + "images/" + inFileName;
    }

    static getStoryTextPath(inStoryName, inFileName) {
        return PathUtils.getStoryPath(inStoryName) + "text/" + inFileName;
    }
}