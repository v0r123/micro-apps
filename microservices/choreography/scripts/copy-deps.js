const fs = require('fs');
const path = require('path');

const cwd = process.cwd();
const build = require(path.join(cwd, 'tsconfig.build.json'));
const alias = require(path.join(cwd, 'tsconfig.alias.json'));

const buildPaths = build.compilerOptions.paths;
const aliasPaths = alias.compilerOptions.paths;

function getFiles(dir) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter(f => f.isFile() && f.name.endsWith('.js'))
        .map(f => path.join(f.parentPath ?? f.path, f.name));
}

function needsSync(src, dest) {
    const buildInfo = path.join(path.dirname(src), 'tsconfig.tsbuildinfo');
    const marker = path.join(dest, '.last-sync');

    if (!fs.existsSync(buildInfo) || !fs.existsSync(marker)) return true;

    const buildTime = fs.statSync(buildInfo).mtimeMs;
    const syncTime = fs.statSync(marker).mtimeMs;

    return buildTime > syncTime;
}

function removeEmptyDirs(dir, root) {
    if (dir === root) return;
    if (!fs.existsSync(dir)) return;

    const entries = fs.readdirSync(dir);
    if (entries.length === 0) {
        fs.rmdirSync(dir);
        console.log(`Removed empty dir: ${path.relative(root, dir)}`);
        removeEmptyDirs(path.dirname(dir), root);
    }
}

function sync(src, dest) {
    if (!needsSync(src, dest)) {
        console.log(`Skip (unchanged): ${path.basename(src)}`);
        return;
    }

    const srcFiles = getFiles(src);
    for (const srcFile of srcFiles) {
        const relative = path.relative(src, srcFile);
        const destFile = path.join(dest, relative);
        const srcStat = fs.statSync(srcFile);

        if (!fs.existsSync(destFile)) {
            fs.mkdirSync(path.dirname(destFile), { recursive: true });
            fs.copyFileSync(srcFile, destFile);
            console.log(`Created: ${relative}`);
        } else if (fs.statSync(destFile).mtimeMs < srcStat.mtimeMs) {
            fs.mkdirSync(path.dirname(destFile), { recursive: true });
            fs.copyFileSync(srcFile, destFile);
            console.log(`Updated: ${relative}`);
        }
    }

    const destFiles = getFiles(dest);
    for (const destFile of destFiles) {
        const relative = path.relative(dest, destFile);
        const srcFile = path.join(src, relative);
        if (!fs.existsSync(srcFile)) {
            fs.unlinkSync(destFile);
            console.log(`Deleted: ${relative}`);
            removeEmptyDirs(path.dirname(destFile), dest);
        }
    }

    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(path.join(dest, '.last-sync'), '');
}

for (const [key, buildTargets] of Object.entries(buildPaths)) {
    if (key.endsWith('/*')) continue;

    const src = path.join(cwd, buildTargets[0].replace(/\/\*$/, ''));
    const destRelative = aliasPaths[key]?.[0].replace(/\/\*$/, '');

    if (!destRelative) {
        console.warn(`No alias path for ${key}, skipping`);
        continue;
    }

    const dest = path.join(cwd, 'dist', destRelative);
    console.log(`Syncing ${src} -> ${dest}`);
    sync(src, dest);
}