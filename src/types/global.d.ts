export {};

declare global {
  interface Window {
    __APP_THEME_COLOR__: string;
    myMethod: (name: string) => void;
  }
}