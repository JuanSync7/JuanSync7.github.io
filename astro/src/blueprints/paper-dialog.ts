import { onDesignSystem, type Blueprint } from './types';

/** PaperDialog: a sheet of the notepad laid over the page. The punched strip keeps the page's
 *  own width down the sheet's left edge, the head carries the title and the close button, and
 *  the body takes the rest. The sheet is as wide as its token up to the window. It is measured on its specimen, which lies in the flow of the page. */
export const PAPER_DIALOG: Blueprint = {
  id: 'paper-dialog',
  kind: 'component',
  title: 'PaperDialog',
  summary: 'A pop-up that is a sheet of the notepad: punched strip, a head with the title and close, a body.',
  source: ['src/components/ui/PaperDialog.astro', 'src/components/ui/paper-dialog.css', 'src/styles/tokens/paper.css'],
  views: onDesignSystem('.ds-component .paper-dialog'),
  parts: [
    { id: 1, name: 'Sheet', selector: '', sizing: 'fixed', aliases: ['dialog', 'pop-up', 'modal'] },
    { id: 2, name: 'Punched strip', selector: '.paper-dialog-strip', sizing: 'fixed', aliases: ['holes', 'binder edge'] },
    { id: 3, name: 'Head', selector: '.paper-dialog-head', sizing: 'fill', aliases: ['title bar'] },
    { id: 4, name: 'Close', selector: '.paper-dialog-close', sizing: 'fixed', aliases: ['close button', 'x'] },
    { id: 5, name: 'Body', selector: '.paper-dialog-body', sizing: 'fill', aliases: ['content'] },
  ],
  sizes: [
    { measure: 'width', part: 1, token: '--pp-dialog-w' },
    { measure: 'width', part: 2, token: '--pp-strip-w' },
    { measure: 'width', part: 4, token: '--nt-hit' },
    { measure: 'height', part: 4, token: '--nt-hit' },
  ],
  number: 'JS-UI-0005',
  revision: 'A',
  drawn: '2026-12-01',
};
