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

  // Wobble the center with audio
  vec2 center = vec2(
    sin(u_time * 0.5) * u_mid * 0.3,
    cos(u_time * 0.4) * u_treble * 0.3
  );
  uv -= center;

  // Tunnel coordinates
  float angle = atan(uv.y, uv.x);
  float radius = length(uv);
  float depth = 1.0 / (radius + 0.001);

  // Animate depth (fly through tunnel)
  float t = u_time;
  depth += t * 2.0 + u_beat * 3.0;

  // Number of tunnel segments
  float segments = 4.0 + u_complexity * 12.0;

  // Procedural checkerboard-like pattern
  float pattern = 0.0;
  float a_norm = angle / 3.14159265;
  pattern += step(0.0, sin(a_norm * segments)) * 0.5;
  pattern += step(0.0, sin(depth * 2.0)) * 0.5;
  pattern = mod(pattern, 1.0);

  // Add wavy distortion
  pattern += sin(angle * 3.0 + depth * 0.5 + t) * 0.15 * u_bass;
  pattern += sin(depth * 1.5 - t * 0.5) * 0.1 * u_treble;

  // Depth fog / distance attenuation
  float fog = 1.0 - exp(-radius * 3.0);

  // Color
  float hue = fract(pattern * 0.4 + depth * 0.01 + u_hue_shift + t * 0.03);
  float sat = 0.7 + u_mid * 0.3;
  float val = clamp(pattern * 0.6 + 0.3 + u_beat * 0.2, 0.0, 1.0) * fog;

  // Bright ring at tunnel entrance
  float ring = smoothstep(0.02, 0.05, radius) * smoothstep(0.15, 0.05, radius);
  val += ring * 0.4 * (1.0 + u_bass);

  vec3 color = hsv2rgb(vec3(hue, sat, val));

  fragColor = vec4(color, 1.0);
}
