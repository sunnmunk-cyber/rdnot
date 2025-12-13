const { getDefaultConfig } = require('expo/metro-config');
const exclusionList = require('metro-config/src/defaults/exclusionList');

const config = getDefaultConfig(__dirname);

config.resolver = config.resolver || {};
config.resolver.blacklistRE = exclusionList([
  /\\AppData\\Local\\Google\\Chrome\\/
]);

module.exports = config;
