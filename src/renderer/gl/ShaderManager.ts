import { ShaderProgram } from './ShaderProgram';

import vertexSrc from '../shaders/common.vert.glsl?raw';
import plasmaSrc from '../shaders/plasma.frag.glsl?raw';
import fractalZoomSrc from '../shaders/fractalZoom.frag.glsl?raw';
import kaleidoscopeSrc from '../shaders/kaleidoscope.frag.glsl?raw';
import tunnelSrc from '../shaders/tunnel.frag.glsl?raw';
import waveformSrc from '../shaders/waveform.frag.glsl?raw';
import vortexSrc from '../shaders/vortex.frag.glsl?raw';

interface ShaderPreset {
  id: string;
  name: string;
  fragmentSrc: string;
}

const PRESETS: ShaderPreset[] = [
  { id: 'plasma', name: 'Plasma', fragmentSrc: plasmaSrc },
  { id: 'fractalZoom', name: 'Fractal Zoom', fragmentSrc: fractalZoomSrc },
  { id: 'kaleidoscope', name: 'Kaleidoscope', fragmentSrc: kaleidoscopeSrc },
  { id: 'tunnel', name: 'Tunnel', fragmentSrc: tunnelSrc },
  { id: 'waveform', name: 'Waveform', fragmentSrc: waveformSrc },
  { id: 'vortex', name: 'Vortex', fragmentSrc: vortexSrc },
];

export class ShaderManager {
  private programs: Map<string, ShaderProgram> = new Map();
  private activeId: string;

  constructor(gl: WebGL2RenderingContext) {
    for (const preset of PRESETS) {
      try {
        const program = new ShaderProgram(gl, vertexSrc, preset.fragmentSrc);
        this.programs.set(preset.id, program);
      } catch (e) {
        console.error(`Failed to compile shader "${preset.name}":`, e);
      }
    }

    this.activeId = PRESETS[0].id;
  }

  get activeProgram(): ShaderProgram {
    return this.programs.get(this.activeId)!;
  }

  get activePresetId(): string {
    return this.activeId;
  }

  setActive(id: string): void {
    if (this.programs.has(id)) {
      this.activeId = id;
    }
  }

  getPresetList(): { id: string; name: string }[] {
    return PRESETS.filter((p) => this.programs.has(p.id)).map((p) => ({
      id: p.id,
      name: p.name,
    }));
  }
}
