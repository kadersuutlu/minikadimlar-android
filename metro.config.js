const { getDefaultConfig } = require("@expo/metro-config");
const config = getDefaultConfig(__dirname);

// Mevcut SVG transformer ayarları
config.transformer.babelTransformerPath = require.resolve(
  "react-native-svg-transformer"
);
config.resolver.assetExts = config.resolver.assetExts.filter(
  (ext) => ext !== "svg"
);
config.resolver.sourceExts = [...config.resolver.sourceExts, "svg"];

// Büyük dosya sorunu için - daha uyumlu yöntem
config.transformer.getTransformOptions = async () => ({
  transform: {
    experimentalImportSupport: false,
    inlineRequires: true,
  },
});

// Performans optimizasyonu
config.transformer.minifierConfig = {
  ecma: 8,
  keep_fnames: true,
};

module.exports = config;
