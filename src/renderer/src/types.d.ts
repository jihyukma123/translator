import type { TranslatorApi } from '../../preload/index';

declare global {
  interface Window {
    translator: TranslatorApi;
  }
}

export {};
