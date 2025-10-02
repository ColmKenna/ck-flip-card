interface FlipCardEventDetail {
    flipped: boolean;
    source: FlipSource;
}
declare global {
    interface HTMLElementTagNameMap {
        'ck-flip-card': CkFlipCard;
    }
    interface HTMLElementEventMap {
        'flip-card-change': CustomEvent<FlipCardEventDetail>;
    }
}
export type FlipSource = 'method' | 'button' | 'click' | 'keyboard';
export type Orientation = 'horizontal' | 'vertical';
export declare class CkFlipCard extends HTMLElement {
    #private;
    static get observedAttributes(): string[];
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string): void;
    get orientation(): Orientation;
    set orientation(v: Orientation);
    get flipped(): boolean;
    set flipped(v: boolean);
    get autoHeight(): boolean;
    set autoHeight(v: boolean);
    get clickable(): boolean;
    set clickable(v: boolean);
    get width(): string;
    set width(v: string | null);
    get height(): string;
    set height(v: string | null);
    get rotationSpeed(): string;
    set rotationSpeed(v: string | null);
    rotate(source?: FlipSource): void;
    showFront(): void;
    showBack(): void;
    equalizeCardHeights(): void;
}
export {};
