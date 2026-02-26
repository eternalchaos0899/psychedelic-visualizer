#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_bass;
uniform float u_mid;
uniform float u_treble;
uniform float u_beat;
uniform float u_overall;
uniform float u_hue_shift;
uniform float u_complexity;
uniform float u_speed;
uniform sampler2D u_audio_fft;
uniform sampler2D u_audio_waveform;

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
  vec2 uv = v_uv * 2.0 - 1.0;
  uv.x *= u_resolution.x / u_resolution.y;

  // Zoom into an interesting region of the Mandelbrot set
  float zoom = exp(-mod(u_time * 0.3, 12.0));
  vec2 center = vec2(-0.7435, 0.1314);

  vec2 c = center + uv * zoom;

  // Julia mode: audio modulates the constant
  vec2 julia_c = vec2(
    -0.7 + u_bass * 0.15 - u_treble * 0.05,
    0.27 + u_mid * 0.1
  );

  // Alternate between Mandelbrot and Julia based on time
  float blend = smoothstep(0.4, 0.6, fract(u_time * 0.03));
  vec2 z = mix(vec2(0.0), c, 1.0 - blend);
  vec2 iterC = mix(c, julia_c, blend);

  int maxIter = int(20.0 + u_complexity * 80.0);
  int i;
  for (i = 0; i < 100; i++) {
    if (i >= maxIter) break;
    if (dot(z, z) > 4.0) break;
    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + iterC;
  }

  // Smooth iteration count
  float smoothIter = float(i);
  if (i < maxIter) {
    smoothIter = float(i) - log2(log2(dot(z, z))) + 4.0;
  }

  float t = smoothIter / float(maxIter);

  // Psychedelic coloring
  float hue = fract(t * 3.0 + u_hue_shift + u_time * 0.02);
  float sat = 0.8 + u_treble * 0.2;
  float val = (i < maxIter) ? (0.6 + t * 0.4 + u_beat * 0.2) : 0.0;

  vec3 color = hsv2rgb(vec3(hue, sat, val));
  color += vec3(u_beat * 0.15);

  fragColor = vec4(color, 1.0);
}
