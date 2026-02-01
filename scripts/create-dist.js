const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist', 'sbird-show-attached-images');
const distRoot = path.join(rootDir, 'dist');
const zipPath = path.join(distRoot, 'sbird-show-attached-images.zip');

const copyTargets = [
	'build',
	'sbird-show-attached-images.php',
	'readme.txt',
	'README.md',
	'LICENSE',
];

const copyRecursive = (source, destination) => {
	const stats = fs.statSync(source);

	if (stats.isDirectory()) {
		fs.mkdirSync(destination, { recursive: true });
		for (const entry of fs.readdirSync(source)) {
			copyRecursive(path.join(source, entry), path.join(destination, entry));
		}
		return;
	}

	fs.copyFileSync(source, destination);
};

const copyDirectoryContents = (sourceDir, destinationDir) => {
	for (const entry of fs.readdirSync(sourceDir)) {
		copyRecursive(path.join(sourceDir, entry), path.join(destinationDir, entry));
	}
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

const replacePluginRegisterPath = (filePath) => {
	if (!fs.existsSync(filePath)) {
		return;
	}
	const contents = fs.readFileSync(filePath, 'utf8');
	const updated = contents.replace(
		/register_block_type\(\s*__DIR__\s*\.\s*['"]\/build['"]\s*\)/,
		'register_block_type( __DIR__ )'
	);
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

const renameCss = (targetDir) => {
	const indexCss = path.join(targetDir, 'index.css');
	const styleIndexCss = path.join(targetDir, 'style-index.css');
	const editorCss = path.join(targetDir, 'editor.css');
	const styleCss = path.join(targetDir, 'style.css');

	if (fs.existsSync(indexCss)) {
		fs.renameSync(indexCss, editorCss);
	}
	if (fs.existsSync(styleIndexCss)) {
		fs.renameSync(styleIndexCss, styleCss);
	}
};

if (fs.existsSync(distDir)) {
	fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });

for (const target of copyTargets) {
	const sourcePath = path.join(rootDir, target);
	if (!fs.existsSync(sourcePath)) {
		continue;
	}

	if (target === 'build') {
		const nestedBuild = path.join(sourcePath, 'sbird-show-attached-images');
		const sourceBuildDir = fs.existsSync(nestedBuild) ? nestedBuild : sourcePath;
		copyDirectoryContents(sourceBuildDir, distDir);
		const manifest = path.join(sourcePath, 'blocks-manifest.php');
		if (fs.existsSync(manifest)) {
			copyRecursive(manifest, path.join(distDir, 'blocks-manifest.php'));
		}
		continue;
	}

	copyRecursive(sourcePath, path.join(distDir, target));
}

renameCss(distDir);
replaceReferences(path.join(distDir, 'block.json'));
replaceReferences(path.join(distDir, 'blocks-manifest.php'));
replacePluginRegisterPath(path.join(distDir, 'sbird-show-attached-images.php'));
removeRtlCss(distDir);

console.log('dist ready:', distDir);

try {
	if (fs.existsSync(zipPath)) {
		fs.rmSync(zipPath, { force: true });
	}
	// Use system zip to create dist/sbird-show-attached-images.zip from dist/sbird-show-attached-images.
	execFileSync('zip', ['-r', zipPath, 'sbird-show-attached-images'], {
		cwd: distRoot,
		stdio: 'inherit',
	});
	console.log('zip ready:', zipPath);
} catch (error) {
	console.warn('zip skipped:', error.message);
}
