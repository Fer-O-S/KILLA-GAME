shader_type canvas_item;
// Viñeta: oscurece los bordes; "peligro" los tiñe de rojo cuando Pompón está encima.
uniform vec4 tono : source_color = vec4(0.0, 0.0, 0.05, 1.0);
uniform float peligro = 0.0;

void fragment() {
	vec2 q = (UV - 0.5) * vec2(1.0, 0.92);
	float d = smoothstep(0.34, 0.72, length(q));
	float izq = smoothstep(0.45, 0.0, UV.x) * peligro * (0.8 + 0.2 * sin(TIME * 9.0));
	COLOR = vec4(mix(tono.rgb, vec3(0.75, 0.05, 0.08), izq), max(d * 0.62, izq * 0.5));
}
