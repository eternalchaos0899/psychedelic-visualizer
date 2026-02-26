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

  float t = u_time;
  float complexity = 3.0 + u_complexity * 7.0;

  // Overlapping sine waves driven by audio
  float v = sin(uv.x * complexity + t + u_bass * 3.0);
  v += sin(uv.y * complexity * 0.7 + t * 1.3 + u_mid * 2.0);
  v += sin((uv.x + uv.y) * complexity * 0.5 + t * 0.7);
  v += sin(length(uv) * complexity * 1.2 + t * 1.1 + u_treble * 4.0);
  v += sin(uv.x * complexity * 1.5 - t * 0.9 + u_bass * 5.0) * 0.5;

  // Normalize to 0-1
  v = v / 4.5 * 0.5 + 0.5;

  // Color from HSV with hue shift
  float hue = fract(v * 0.6 + u_hue_shift + t * 0.05);
  float sat = 0.7 + u_treble * 0.3;
  float brightness = 0.5 + v * 0.4 + u_beat * 0.3;

  vec3 color = hsv2rgb(vec3(hue, sat, brightness));

  // Beat flash
  color += vec3(u_beat * 0.2);

  fragColor = vec4(color, 1.0);
}
