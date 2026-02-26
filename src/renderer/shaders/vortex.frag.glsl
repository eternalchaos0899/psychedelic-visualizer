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

  float r = length(uv);
  float a = atan(uv.y, uv.x);

  // Spiral twist - audio makes it spin faster
  float twist = 3.0 + u_complexity * 7.0;
  float arms = floor(3.0 + u_complexity * 5.0);

  a += r * twist + u_time * (1.0 + u_bass * 2.0);

  // Spiral pattern
  float spiral = sin(a * arms + r * 10.0 - u_time * 3.0);
  spiral = smoothstep(-0.2, 0.2, spiral);

  // Second layer - counter-rotating
  float a2 = atan(uv.y, uv.x) - r * twist * 0.7 - u_time * 0.5;
  float spiral2 = sin(a2 * (arms + 1.0) + r * 8.0 + u_time * 2.0);
  spiral2 = smoothstep(-0.3, 0.3, spiral2);

  // Radial pulse with bass
  float pulse = sin(r * 20.0 - u_time * 4.0 - u_bass * 10.0);
  pulse = smoothstep(-0.5, 0.5, pulse) * 0.3;

  // Combine
  float pattern = spiral * 0.5 + spiral2 * 0.3 + pulse;

  // Radial fade
  float fade = exp(-r * 0.8);

  // Color
  float hue = fract(a / 6.28318 + r * 0.2 + u_hue_shift + u_time * 0.05);
  float sat = 0.75 + u_treble * 0.25;
  float val = clamp(pattern * fade + 0.1 + u_beat * 0.3, 0.0, 1.0);

  vec3 color = hsv2rgb(vec3(hue, sat, val));

  // Center glow
  float centerGlow = exp(-r * 5.0) * (0.5 + u_bass * 1.0 + u_beat * 0.5);
  color += vec3(centerGlow * 0.5, centerGlow * 0.3, centerGlow * 0.8);

  fragColor = vec4(color, 1.0);
}
