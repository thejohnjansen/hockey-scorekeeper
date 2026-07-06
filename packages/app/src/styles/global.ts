import { designTokens } from './design-tokens.js';

/** Global CSS styles applied to the document */
export const globalStyles = `
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body {
    height: 100%;
    font-family: ${designTokens.fontFamily};
    font-size: ${designTokens.fontSizeMd};
    color: ${designTokens.colorTextPrimary};
    background-color: ${designTokens.colorBackground};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  a {
    color: ${designTokens.colorAccentPrimary};
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
`;

/** Inject global styles into the document head */
export function applyGlobalStyles(): void {
  const style = document.createElement('style');
  style.textContent = globalStyles;
  document.head.appendChild(style);
}
