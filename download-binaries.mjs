import decompressTarXz from '@felipecrs/decompress-tarxz';
import decompressUnzip from '@xhmikosr/decompress-unzip';
import download from '@xhmikosr/downloader';
import { hashFile } from 'hasha';

import fs from 'fs';
import path from 'path';
import process from 'process';

const hashes = {
  'bin/darwin/x64/ffmpeg': 'fa7cff6d1f37d0f0bf39561d2beae9cc',
  'bin/darwin/x64/ffmpeg.LICENSE': 'd32239bcb673463ab874e80d47fae504',
  'bin/darwin/x64/ffprobe': '4a6842d05c1be1aef23023655a50d3ee',
  'bin/darwin/x64/ffprobe.LICENSE': 'd32239bcb673463ab874e80d47fae504',
  'bin/linux/x64/ffmpeg': '0fe34c9c3ca533d2b612ca55037fd453',
  'bin/linux/x64/ffmpeg.LICENSE': 'd32239bcb673463ab874e80d47fae504',
  'bin/linux/x64/ffprobe': 'f0987ba4b98d4bc617da3d18c528ebac',
  'bin/linux/x64/ffprobe.LICENSE': 'd32239bcb673463ab874e80d47fae504',
  'bin/win32/x64/ffmpeg.exe': '8ca3729cbde1f7d4e2ea0891dc4552fe',
  'bin/win32/x64/ffmpeg.LICENSE': 'd32239bcb673463ab874e80d47fae504',
  'bin/win32/x64/ffprobe.exe': '696acb94b800ff0e7bbc9f3791986105',
  'bin/win32/x64/ffprobe.LICENSE': 'd32239bcb673463ab874e80d47fae504',
};

const archives = [
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/releases/download/v7.1.3-5/jellyfin-ffmpeg_7.1.3-5_portable_mac64-gpl.tar.xz',
    path: 'bin/darwin/x64/',
  },
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/releases/download/v7.1.3-5/jellyfin-ffmpeg_7.1.3-5_portable_linux64-gpl.tar.xz',
    path: 'bin/linux/x64/',
  },
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/releases/download/v7.1.3-5/jellyfin-ffmpeg_7.1.3-5_portable_win64-clang-gpl.zip',
    path: 'bin/win32/x64/',
  },
];

const files = [
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/raw/refs/tags/v7.1.3-5/COPYING.GPLv3',
    path: 'bin/darwin/x64/ffmpeg.LICENSE',
  },
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/raw/refs/tags/v7.1.3-5/COPYING.GPLv3',
    path: 'bin/darwin/x64/ffprobe.LICENSE',
  },
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/raw/refs/tags/v7.1.3-5/COPYING.GPLv3',
    path: 'bin/linux/x64/ffmpeg.LICENSE',
  },
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/raw/refs/tags/v7.1.3-5/COPYING.GPLv3',
    path: 'bin/linux/x64/ffprobe.LICENSE',
  },
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/raw/refs/tags/v7.1.3-5/COPYING.GPLv3',
    path: 'bin/win32/x64/ffmpeg.LICENSE',
  },
  {
    url: 'https://github.com/jellyfin/jellyfin-ffmpeg/raw/refs/tags/v7.1.3-5/COPYING.GPLv3',
    path: 'bin/win32/x64/ffprobe.LICENSE',
  },
];

const binaries = [
  'bin/darwin/x64/ffmpeg',
  'bin/darwin/x64/ffprobe',
  'bin/linux/x64/ffmpeg',
  'bin/linux/x64/ffprobe',
  'bin/win32/x64/ffmpeg.exe',
  'bin/win32/x64/ffprobe.exe',
];

/**
 * @returns {Promise<boolean>}
 */
async function checkHashes() {
  for (const [path, expected] of Object.entries(hashes)) {
    // check if file exists
    if (!fs.existsSync(path)) {
      console.log(`File ${path} is missing`);
      return false;
    }
    const md5 = await hashFile(path, { algorithm: 'md5' });
    if (md5 !== expected) {
      console.log(`Hash mismatch for ${path}: expected ${expected}, got ${md5}`);
      return false;
    }
  }
  return true;
}

if (await checkHashes()) {
  console.log('Binaries already downloaded');
  process.exit();
}

for (const archive of archives) {
  console.log(`Downloading ${archive.url}...`);
  await download(archive.url, archive.path, {
    extract: true,
    decompress: {
      plugins: [
        decompressUnzip(),
        decompressTarXz(),
      ],
    },
  });
}

for (const file of files) {
  console.log(`Downloading ${file.path}...`);
  await download(file.url, path.dirname(file.path), { filename: path.basename(file.path) });
}

for (const binary of binaries) {
  console.log(`Setting permissions for ${binary}...`);
  await fs.chmodSync(binary, 0o755);
}
