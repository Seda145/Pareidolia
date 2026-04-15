/*****
** A content page, that can be injected by PageInjector on demand.
*****/
class HelpPageMod extends ElementMod {
	prepareCreation(inPrepData) {
        super.prepareCreation(inPrepData);
		
		this.addHelpItems();
	}

    getHTMLTemplate() {
        return `
<div class="help-page-mod">
	<div class="max-width-wrap">
        <h1>Help</h1>
        
        <ul class="help-links-wrap">
                        
        </ul>

        <div class="help-item-wrap">

        </div>
	</div>
</div>
        `;
    }

    addHelpItems() {
        const eHelpItemWrap = this.getElement().querySelector(".help-item-wrap");
        const eHelpLinksWrap = this.getElement().querySelector(".help-links-wrap");

        const nThis = this;
        const addHelpItem = function (inHelpTitle, inImage, inHelpDescription) {
            const newHelpItem = nThis.addMod(HelpItemMod, { eParent: eHelpItemWrap, title: inHelpTitle, image: inImage, description: inHelpDescription });
			
			// I chose not to make this a simple anchor link because it turns the URL into hashtag garbage globally.
			// Just as elsewhere in the app I prefer a controllable click event without URL modding.
            nThis.addMod(HelpItemLinkMod, { eParent: eHelpLinksWrap, title: inHelpTitle, helpItem: newHelpItem });
        }
        
        addHelpItem("Introduction", null, `  
(First steps of) my browser game / game engine experiment "Pareidolia". 

I built this to: 
    - Implement and test my Web Mods project. 
    - Prototype game concepts quickly.
    - Compare performance of various techniques in a browser app.

Read Readme.md for additional information. During the first steps of development of Pareidolia, things will change a lot, so a more detailed help / readme page can be made in the future.
		`);   

        addHelpItem("What do I do with it?", null, `  
Treat this app like a book to study. You launch it and inspect / interact with javascript. Study the code. There's a license.

This app doesn't visually introduce you. If you are not a programmer, this app is of little interest to you. You might enjoy my other projects (Ferret Tale, Melonade, Heartbeat, Road To The North, etc.).
		`);  

        addHelpItem("Starting the app", "help_start_app.jpg", `  
The app is made for modern desktop web browsers, and tested on Chrome browser using Windows OS. English was used during testing. The recommended minimum screen size is 500x500 pixels. Optimal is 1920x1080 pixels. Mouse and keyboard navigation are implemented. Use full screen mode (F11) for the best experience.

Download the app to a location on your desktop.

To start the app, open "/App/app.htm" in your web browser. The app does not use an internet connection. It works just like a website, but offline.

Next you are asked to load the userdata folder on your PC. You can find this folder within the app's directory. It contains your saved progress.

That's all. You are automatically navigated to the next page. New buttons will appear on the navigation panel.

Read the "Help" page within the app for detailed instructions.
        `);  

        addHelpItem("Saving and loading my data?", "help_save_export_progress.jpg", `  
The app reconstructs its own data from the userdata folder you load. It does not read changes to this folder after it has been loaded. The app never modifies files on your PC.

Progress (settings, other data) is not saved automatically. Don't forget to save your progress before closing or refreshing the app.

Browser security does not (yet) allow automated loading / saving. Save your progress often.

You can do so by clicking "Save" on the top menu bar, or by pressing CTRL+S. Saving should download your progress as a file ("progress.json"). Do check your downloads folder to see if your browser did download it.

You must move the downloaded progress.json file into this app's "/userdata/progress/" folder, overwriting the progress.json file that is already there.

This way you can load the updated userdata folder the next time you start the app.

Invalid userdata is refused. The validation process tests for known problems (such as missing / junk files, known problems or syntax errors.) This process might be more strict in future app updates (adding new bug detections).

Important, and general advice: plan + make + test backups of anything you value. Cloud backups are not expensive. I'm not responsible for data / quality loss or inaccessable data. You manage your own versioning + backup plans. I can change any part of my software at any time.
		`);

        addHelpItem("How do I update the app?", null, `  
1. First make a complete backup of everything. 
2. Read README.md of the update. Replace the downloaded /userdata/ folder with your own existing userdata folder. This transfers your saved data and stories to the new app version.
4. Run the app and test if all works as expected. Keep the backups in case you must (or want to) revert the update. Updates might not be compatible with saved progress.

Git is the recommended way to download updates, because you can track and version updates with it. It is versioning software, not a backup method. Git requires some technical knowledge, and is not required.
		`);

        addHelpItem("Useful keyboard shortcuts", null, `  
-- Browser --

Full screen:
	F11

Zoom in:
	Ctrl +
	Mouse wheel up

Zoom out:
	Ctrl -
	Mouse wheel down

Focus next:
	Tab

Focus previous:
	Shift Tab

Activate:
	Enter

-- App --

Save progress:
	Ctrl S

-- Game --

Open menu:
	Escape

Move up:
    W

Move down:
    S

Move left:
    A

Move right:
    D

Look:
    Mouse

		`);
    }
}
