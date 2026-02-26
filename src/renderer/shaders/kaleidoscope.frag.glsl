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

  // Convert to polar
  float r = length(uv);
  float a = atan(uv.y, uv.x);

  // Number of mirror segments
  float segments = floor(4.0 + u_complexity * 8.0);
  float segAngle = 3.14159265 * 2.0 / segments;

  // Fold angle for kaleidoscope symmetry
  a = mod(a, segAngle);
  if (a > segAngle * 0.5) {
    a = segAngle - a;
  }

  // Convert back to cartesian for pattern generation
  vec2 p = vec2(cos(a), sin(a)) * r;

  // Audio-reactive rotation
  p = mat2(cos(u_time * 0.3), -sin(u_time * 0.3),
           sin(u_time * 0.3),  cos(u_time * 0.3)) * p;

  // Layered pattern inside each segment
  float t = u_time;
  float pattern = 0.0;
  pattern += sin(p.x * 8.0 + t + u_bass * 6.0) * 0.5;
  pattern += sin(p.y * 6.0 - t * 1.3 + u_mid * 4.0) * 0.5;
  pattern += sin((p.x + p.y) * 10.0 + t * 0.7) * 0.3;
  pattern += sin(length(p) * 12.0 - t * 2.0 + u_treble * 8.0) * 0.4;

  // Radial glow
  float glow = exp(-r * 2.0) * (0.5 + u_bass * 0.5);

  // Color
  float hue = fract(pattern * 0.2 + r * 0.3 + u_hue_shift + t * 0.04);
  float sat = 0.75 + u_treble * 0.25;
  float val = clamp(0.4 + pattern * 0.3 + glow + u_beat * 0.3, 0.0, 1.0);

  vec3 color = hsv2rgb(vec3(hue, sat, val));

  fragColor = vec4(color, 1.0);
}
