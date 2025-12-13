module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
      [
        'module-resolver',
        {
          root: ['./'],
          extensions: [
            '.ios.js',
            '.android.js',
            '.js',
            '.ts',
            '.tsx',
            '.json',
          ],
          alias: {
            '@': './',
            '@components': './components',
            '@screens': './screens',
            '@assets': './assets',
            '@styles': './styles',
            '@lib': './lib',
            '@app': './app',
          },
        },
      ],
    ],
  };
};