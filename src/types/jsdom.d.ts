// jsdom ships no type declarations. Only what src/engine/static.ts (build time) uses.
declare module "jsdom" {
  export class JSDOM {
    constructor(html?: string);
    readonly window: Window & typeof globalThis;
  }
}
