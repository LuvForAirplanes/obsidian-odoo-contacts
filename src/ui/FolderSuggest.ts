import { AbstractInputSuggest, App, TFolder } from "obsidian";

export class FolderSuggest extends AbstractInputSuggest<TFolder> {
	constructor(app: App, inputEl: HTMLInputElement) {
		super(app, inputEl);
	}

	getSuggestions(query: string): TFolder[] {
		const lowerQuery = query.toLowerCase();
		const folders: TFolder[] = [];

		const collect = (folder: TFolder) => {
			if (folder.path !== "/" && folder.path.toLowerCase().includes(lowerQuery)) {
				folders.push(folder);
			}
			for (const child of folder.children) {
				if (child instanceof TFolder) collect(child);
			}
		};

		collect(this.app.vault.getRoot());
		return folders;
	}

	renderSuggestion(folder: TFolder, el: HTMLElement): void {
		el.setText(folder.path);
	}

	selectSuggestion(folder: TFolder): void {
		this.setValue(folder.path);
		this.close();
	}
}
