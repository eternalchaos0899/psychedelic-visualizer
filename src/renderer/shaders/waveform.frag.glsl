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
  vec2 uv = v_uv;
  float aspect = u_resolution.x / u_resolution.y;

  // Background gradient
  vec3 bg = vec3(0.02, 0.01, 0.05);

  // --- Frequency bars (bottom half emphasis) ---
  float fftVal = texture(u_audio_fft, vec2(uv.x, 0.5)).r;
  float barHeight = fftVal * 0.8;

  // Mirror from center
  float distFromCenter = abs(uv.y - 0.5) * 2.0;
  float barMask = smoothstep(barHeight, barHeight - 0.02, distFromCenter);

  // Color bars by frequency position
  float barHue = fract(uv.x * 0.8 + u_hue_shift);
  vec3 barColor = hsv2rgb(vec3(barHue, 0.8, 0.9)) * barMask;

  // Bar glow
  float barGlow = exp(-abs(distFromCenter - barHeight) * 15.0) * fftVal;
  barColor += hsv2rgb(vec3(barHue, 0.5, 1.0)) * barGlow * 0.5;

  // --- Oscilloscope waveform ---
  float waveVal = texture(u_audio_waveform, vec2(uv.x, 0.5)).r;
  float waveY = (waveVal - 0.5) * 0.8 + 0.5; // Map 0-1 to centered

  float waveDist = abs(uv.y - waveY);
  float waveLine = exp(-waveDist * 80.0) * (0.5 + u_overall * 1.5);

  float waveHue = fract(uv.x * 0.5 + u_hue_shift + 0.5 + u_time * 0.1);
  vec3 waveColor = hsv2rgb(vec3(waveHue, 0.6, 1.0)) * waveLine;

  // Blend: complexity controls bar vs waveform emphasis
  float barWeight = 1.0 - u_complexity * 0.5;
  float waveWeight = 0.5 + u_complexity * 0.5;

  vec3 color = bg + barColor * barWeight + waveColor * waveWeight;

  // Beat flash on background
  color += vec3(0.05, 0.02, 0.08) * u_beat;

  // Vignette
  vec2 vigUV = uv * 2.0 - 1.0;
  float vig = 1.0 - dot(vigUV * 0.5, vigUV * 0.5);
  color *= vig;

  fragColor = vec4(color, 1.0);
}
