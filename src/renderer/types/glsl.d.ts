declare module '*.glsl?raw' {
  const content: string;
  export default content;
}

declare module '*.vert.glsl?raw' {
  const content: string;
  export default content;
}

declare module '*.frag.glsl?raw' {
  const content: string;
  export default content;
}

interface ElectronAPI {
  toggleFullscreen: () => void;
}

interface Window {
  electronAPI: ElectronAPI;
}
