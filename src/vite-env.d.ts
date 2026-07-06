/// <reference types="vite/client" />

declare interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  // add other VITE_ env vars here as needed
}

declare interface ImportMeta {
  readonly env: ImportMetaEnv;
}
