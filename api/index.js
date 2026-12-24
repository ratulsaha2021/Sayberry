/* global __dirname */
/* Vercel's way in: every page and AI route goes through Expo's server build. See https://docs.expo.dev/router/web/server-runtime/#vercel */
const path = require('node:path');
const { createRequestHandler } = require('expo-server/adapter/vercel');

module.exports = createRequestHandler({ build: path.join(__dirname, '../dist/server') });
