/// <reference types="vite/client" />

declare const __WHEEL_OPTIONAL_IMAGES__: {
  readonly sundarPortrait: boolean;
  readonly mahoragaFace: boolean;
};

interface ImportMetaEnv {
  readonly VITE_EMAILJS_SERVICE_ID: string;
  readonly VITE_EMAILJS_TEMPLATE_ID: string;
  readonly VITE_EMAILJS_PUBLIC_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
