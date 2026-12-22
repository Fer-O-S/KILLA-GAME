shader_type canvas_item;
// Banco de niebla: dos capas de ruido que se cruzan despacio.
uniform vec4 tono : source_color = vec4(1.0);
uniform float fuerza = 0.6;
uniform float corre = 0.0;
uniform sampler2D ruido : repeat_enable, filter_linear;

void fragment() {
	float a = texture(ruido, vec2(UV.x * 0.9 + corre + TIME * 0.010, UV.y * 0.45)).r;
	float b = texture(ruido, vec2(UV.x * 1.7 + corre * 1.3 - TIME * 0.016, UV.y * 0.8 + 0.4)).r;
	float forma = smoothstep(0.0, 0.55, UV.y) * smoothstep(1.0, 0.72, UV.y);
	COLOR = vec4(tono.rgb, clamp(forma * fuerza * smoothstep(0.25, 0.85, a * 0.6 + b * 0.5), 0.0, 1.0));
}
