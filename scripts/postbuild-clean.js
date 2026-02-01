const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const buildDir = path.join(rootDir, 'build');

const safeRename = (from, to) => {
	if (!fs.existsSync(from)) {
		return;
	}
	fs.renameSync(from, to);
};

const replaceReferences = (filePath) => {
	if (!fs.existsSync(filePath)) {
		return;
	}
	const contents = fs.readFileSync(filePath, 'utf8');
	let updated = contents.replace(/file:\.\/index\.css/g, 'file:./editor.css');
	updated = updated.replace(/file:\.\/style-index\.css/g, 'file:./style.css');
	if (updated !== contents) {
		fs.writeFileSync(filePath, updated);
	}
};

const removeRtlCss = (targetDir) => {
	if (!fs.existsSync(targetDir)) {
		return;
	}

	for (const entry of fs.readdirSync(targetDir)) {
		if (entry.endsWith('-rtl.css')) {
			fs.rmSync(path.join(targetDir, entry), { force: true });
		}
	}
};

safeRename(path.join(buildDir, 'index.css'), path.join(buildDir, 'editor.css'));
safeRename(path.join(buildDir, 'style-index.css'), path.join(buildDir, 'style.css'));
replaceReferences(path.join(buildDir, 'block.json'));
replaceReferences(path.join(buildDir, 'blocks-manifest.php'));
removeRtlCss(buildDir);
