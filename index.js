'use strict'

const os = require('os')
const path = require('path')

const targets = [
  'darwin_x64',
  'linux_x64',
  'win32_x64',
];

const platform = process.env.npm_config_platform || os.platform()
const arch = process.env.npm_config_arch || os.arch()

if (targets.indexOf(`${platform}_${arch}`) === -1) {
  module.exports = {
    ffmpegPath: null,
    ffprobePath: null,
  };
} else {
  const ffmpegPath = path.join(
    __dirname,
    'bin',
    platform,
    arch,
    platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'
  );
  const ffprobePath = path.join(
    __dirname,
    'bin',
    platform,
    arch,
    platform === 'win32' ? 'ffprobe.exe' : 'ffprobe'
  );

  module.exports = {
    ffmpegPath,
    ffprobePath,
  };
}
