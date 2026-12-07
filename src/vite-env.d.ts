/// <reference types="vite/client" />
/// <reference types="@testing-library/jest-dom" />

declare module '*.js' {
  const mod: any;
  export default mod;
  export const __untyped: any;
}
declare module '*.jsx' {
  const mod: any;
  export default mod;
}
