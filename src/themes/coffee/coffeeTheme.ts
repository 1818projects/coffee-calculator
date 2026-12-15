import {defineTheme} from '@astryxdesign/core/theme';
import {chocolateTheme} from '@astryxdesign/theme-chocolate/built';

export const colorModes = ['dark'];

export const coffeeTheme = defineTheme({
  name: 'coffee',
  extends: chocolateTheme,
  components: {
    // The ratio bar shows coffee as a share of the brew, so its rail has to read against the card.
    'progress-bar-track': {
      base: {backgroundColor: 'var(--color-border-emphasized)'},
    },
  },
});
