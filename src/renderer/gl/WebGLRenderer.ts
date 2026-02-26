import { AudioFeatures } from '../audio/AudioFeatures';
import { ShaderProgram } from './ShaderProgram';
import { AudioTexture } from './AudioTexture';

export interface UserParams {
  speed: number;
  sensitivity: number;
  hueShift: number;
  complexity: number;
}

export class WebGLRenderer {
  public gl: WebGL2RenderingContext;
  private quadVAO: WebGLVertexArrayObject;
  private audioTexture: AudioTexture;
  private startTime: number;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      throw new Error('WebGL2 not supported');
    }

    this.gl = gl;
    this.quadVAO = this.setupFullscreenQuad();
    this.audioTexture = new AudioTexture(gl);
    this.startTime = performance.now();
  }

  private setupFullscreenQuad(): WebGLVertexArrayObject {
    const gl = this.gl;
    const vertices = new Float32Array([
      -1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1,
    ]);

    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);

    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindVertexArray(null);
    return vao;
  }

  resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const width = this.canvas.clientWidth * dpr;
    const height = this.canvas.clientHeight * dpr;

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
  }

  render(
    program: ShaderProgram,
    features: AudioFeatures,
    params: UserParams
  ): void {
    const gl = this.gl;
    this.resize();

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.useProgram(program.handle);

    const elapsed = (performance.now() - this.startTime) / 1000;

    // Core uniforms
    program.setUniform1f('u_time', elapsed * params.speed);
    program.setUniform2f('u_resolution', gl.canvas.width, gl.canvas.height);
    program.setUniform1f('u_bass', features.bass * params.sensitivity);
    program.setUniform1f('u_mid', features.mid * params.sensitivity);
    program.setUniform1f('u_treble', features.treble * params.sensitivity);
    program.setUniform1f('u_beat', features.beat);
    program.setUniform1f('u_overall', features.overall * params.sensitivity);
    program.setUniform1f('u_hue_shift', params.hueShift);
    program.setUniform1f('u_complexity', params.complexity);
    program.setUniform1f('u_speed', params.speed);

    // Upload FFT texture
    this.audioTexture.updateFFT(features.frequencyData);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.audioTexture.fftTexture);
    program.setUniform1i('u_audio_fft', 0);

    // Upload waveform texture
    this.audioTexture.updateWaveform(features.timeDomainData);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.audioTexture.waveformTexture);
    program.setUniform1i('u_audio_waveform', 1);

    // Draw
    gl.bindVertexArray(this.quadVAO);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
}
