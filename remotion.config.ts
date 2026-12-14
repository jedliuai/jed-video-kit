import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setChromiumOpenGlRenderer('angle');
Config.setBrowserExecutable(
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
);
Config.setConcurrency(6);
Config.setOffthreadVideoCacheSizeInBytes(2 * 1024 * 1024 * 1024);
