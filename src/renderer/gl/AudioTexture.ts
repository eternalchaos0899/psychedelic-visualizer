export class AudioTexture {
  public fftTexture: WebGLTexture;
  public waveformTexture: WebGLTexture;
  private gl: WebGL2RenderingContext;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.fftTexture = this.createTexture();
    this.waveformTexture = this.createTexture();
  }

  private createTexture(): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  updateFFT(frequencyData: Uint8Array): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.fftTexture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R8,
      frequencyData.length,
      1,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      frequencyData
    );
  }

  updateWaveform(timeDomainData: Uint8Array): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.waveformTexture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R8,
      timeDomainData.length,
      1,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      timeDomainData
    );
  }

  destroy(): void {
    this.gl.deleteTexture(this.fftTexture);
    this.gl.deleteTexture(this.waveformTexture);
  }
}
