/*****
** 
*****/
class StoryReaderInfoPanelInfoMod extends ElementMod {
	prepareCreation(inPrepData) {
		super.prepareCreation(inPrepData);

		if (inPrepData.infoDescription.header != null) {
			const eHeader = UIUtils.appendInnerHTML(this.getElement(), `<p class="story-reader-info-panel-info-header"></p>`);
			eHeader.innerText = inPrepData.infoDescription.header;

			// I'm not expecting a null or bad value but I default to a value anyway.
			let headerSizeSuffix = "n";
			if (inPrepData.infoDescription.header_size == "Large") {
				headerSizeSuffix = "l";
			}
			else if (inPrepData.infoDescription.header_size == "Extra Large") {
				headerSizeSuffix = "xl";
			}

			const headerTypeClass = "appear-header-size-" + headerSizeSuffix;

			eHeader.classList.add(headerTypeClass);
		}

		let eDescriptionAndImageWrap = null;
		// If eDescription or eImage are going to be created, create a wrapper for them.
		// This is required to let css flex set row or column mode.
		if (inPrepData.infoDescription.description != null || inPrepData.infoDescription.image != null) {
			eDescriptionAndImageWrap = UIUtils.appendInnerHTML(this.getElement(), `<div class="story-reader-info-panel-info-description-and-image-wrap"></div>`);
		}

		if (inPrepData.infoDescription.image != null) {
			const eImage = UIUtils.appendInnerHTML(eDescriptionAndImageWrap, `<img class="story-reader-info-panel-info-image">`);
			eImage.src = PathUtils.getStoryImagesPath(AppUtils.getReaderData().getActiveStoryTitle(), inPrepData.infoDescription.image);

			// I'm not expecting a null or bad value but I default to a value anyway.
			let imageModeSuffix = "col";
			if (inPrepData.infoDescription.image_mode == "Row") {
				imageModeSuffix = "row";
			}

			const imageModeTypeClass = "appear-image-mode-" + imageModeSuffix;

			eDescriptionAndImageWrap.classList.add(imageModeTypeClass);
		}

		if (inPrepData.infoDescription.description != null) {
			const eDescription = UIUtils.appendInnerHTML(eDescriptionAndImageWrap, `<p class="story-reader-info-panel-info-description"></p>`);
			eDescription.innerText = inPrepData.infoDescription.description;
		}
	}

    getHTMLTemplate() {
		return (`<div class="story-reader-info-panel-info-mod"></div>`);
    }
}