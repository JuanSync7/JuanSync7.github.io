// Every generated file, by its path under os-theme/.
import { shellPalette, jsonPalette, batTheme, ptyxisPalette, kittyConf, alacrittyToml, weztermToml, fontNames } from './term.mjs';
import { vscodeFiles } from './vscode.mjs';
import { desktopFiles } from './desktop.mjs';
import { shellLogo } from './monogram.mjs';

export function outputs(p) {
  const files = {
    'shell/palette.sh': shellPalette(p),
    'shell/logo.sh': shellLogo(),
    'share/palette.json': jsonPalette(p),
    'themes/ptyxis/juansync.palette': ptyxisPalette(p),
    ...vscodeFiles(p),
    ...desktopFiles(p),
  };
  for (const [name, th] of [['night', p.night], ['day', p.day]]) {
    const title = name === 'night' ? 'Juansync Night' : 'Juansync Day';
    files[`themes/bat/${title}.tmTheme`] = batTheme(title, th);
    files[`themes/kitty/juansync-${name}.conf`] = kittyConf(title, th, p);
    files[`themes/alacritty/juansync-${name}.toml`] = alacrittyToml(title, th);
    files[`themes/wezterm/${title}.toml`] = weztermToml(title, th);
  }
  files['themes/fonts.txt'] = fontNames(p);
  return files;
}
