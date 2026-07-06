import { FASTElement, customElement, html, css } from '@microsoft/fast-element';

const template = html<PageGame>`
  <game-scoring-page></game-scoring-page>
`;

const styles = css`
  :host {
    display: block;
    height: 100%;
  }
`;

@customElement({ name: 'page-game', template, styles })
export class PageGame extends FASTElement {}
