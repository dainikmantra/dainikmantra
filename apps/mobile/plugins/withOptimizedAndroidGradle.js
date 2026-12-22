const { withAndroidManifest, withGradleProperties } = require('expo/config-plugins');

/**
 * 1. Disables unused Fresco animated GIF decoding (`expo.gif.enabled=false`)
 *    while preserving WebP (`expo.webp.enabled=true`) for deity portraits.
 * 2. Hardens AndroidManifest application flags (`android:allowBackup="false"`,
 *    `android:usesCleartextTraffic="false"`) per OWASP MASVS-STORAGE/NETWORK.
 */
module.exports = function withOptimizedAndroidGradle(config) {
  const withGradle = withGradleProperties(config, (cfg) => {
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

  return withAndroidManifest(withGradle, (cfg) => {
    const app = cfg.modResults.manifest.application?.[0];
    if (app && app.$) {
      app.$['android:allowBackup'] = 'false';
      app.$['android:usesCleartextTraffic'] = 'false';
    }
    return cfg;
  });
};
