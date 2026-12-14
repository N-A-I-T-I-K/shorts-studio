import {staticFile} from 'remotion';

let injected = false;

/** Loads the Silkscreen pixel font before anything renders. */
export const loadPixelFont = (): Promise<void> => {
  if (!injected) {
    injected = true;
    const style = document.createElement('style');
    style.textContent = `
@font-face{font-family:'Silkscreen';src:url('${staticFile(
      'fonts/Silkscreen-Regular.ttf',
    )}') format('truetype');font-weight:400;font-style:normal;font-display:block;}
@font-face{font-family:'Silkscreen';src:url('${staticFile(
      'fonts/Silkscreen-Bold.ttf',
    )}') format('truetype');font-weight:700;font-style:normal;font-display:block;}
`;
    document.head.appendChild(style);
  }

  return Promise.all([
    document.fonts.load('400 24px Silkscreen'),
    document.fonts.load('700 24px Silkscreen'),
  ]).then(() => undefined);
};
