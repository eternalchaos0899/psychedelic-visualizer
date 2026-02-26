export class ShaderProgram {
  public handle: WebGLProgram;
  private gl: WebGL2RenderingContext;
  private uniformLocations: Map<string, WebGLUniformLocation | null> = new Map();

  constructor(
    gl: WebGL2RenderingContext,
    vertexSrc: string,
    fragmentSrc: string
  ) {
    this.gl = gl;

    const vs = this.compile(gl.VERTEX_SHADER, vertexSrc);
    const fs = this.compile(gl.FRAGMENT_SHADER, fragmentSrc);

    this.handle = gl.createProgram()!;
    gl.attachShader(this.handle, vs);
    gl.attachShader(this.handle, fs);
    gl.linkProgram(this.handle);

    if (!gl.getProgramParameter(this.handle, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(this.handle);
      gl.deleteProgram(this.handle);
      throw new Error(`Shader link error: ${info}`);
    }

    gl.deleteShader(vs);
    gl.deleteShader(fs);
  }

  private compile(type: number, source: string): WebGLShader {
    const shader = this.gl.createShader(type)!;
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      const info = this.gl.getShaderInfoLog(shader);
      this.gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${info}`);
    }

    return shader;
  }

  private getLocation(name: string): WebGLUniformLocation | null {
    if (!this.uniformLocations.has(name)) {
      this.uniformLocations.set(
        name,
        this.gl.getUniformLocation(this.handle, name)
      );
    }
    return this.uniformLocations.get(name)!;
  }

  setUniform1f(name: string, value: number): void {
    const loc = this.getLocation(name);
    if (loc !== null) this.gl.uniform1f(loc, value);
  }

  setUniform2f(name: string, x: number, y: number): void {
    const loc = this.getLocation(name);
    if (loc !== null) this.gl.uniform2f(loc, x, y);
  }

  setUniform1i(name: string, value: number): void {
    const loc = this.getLocation(name);
    if (loc !== null) this.gl.uniform1i(loc, value);
  }

  destroy(): void {
    this.gl.deleteProgram(this.handle);
  }
}
