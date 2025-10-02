export interface FlipCardChangeDetail {
  flipped: boolean;
  source: string;
}

export class CkFlipCard extends HTMLElement {
  orientation: 'horizontal' | 'vertical';
  flipped: boolean;
  autoHeight: boolean;
  clickable: boolean;
  width: string;
  height: string;
  rotate(source?: string): void;
  showFront(): void;
  showBack(): void;
  equalizeCardHeights(): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'ck-flip-card': FlipCard;
  }
}
