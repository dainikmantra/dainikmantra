const { withGradleProperties } = require('expo/config-plugins');

/**
 * Disables unused Fresco animated GIF decoding (`expo.gif.enabled=false`)
 * while preserving WebP (`expo.webp.enabled=true`) for deity portraits.
 */
module.exports = function withOptimizedAndroidGradle(config) {
  return withGradleProperties(config, (cfg) => {
    const props = cfg.modResults;
    const setProp = (key, value) => {
      const existing = props.find((p) => p.type === 'property' && p.key === key);
      if (existing) {
        existing.value = value;
      } else {
        props.push({ type: 'property', key, value });
      }
    };

    setProp('expo.gif.enabled', 'false');
    setProp('expo.webp.enabled', 'true');
    setProp('expo.webp.animated', 'false');
    return cfg;
  });
};
