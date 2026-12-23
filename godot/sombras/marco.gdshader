shader_type canvas_item;
// Viñeta cálida editorial: oscurece sutilmente los bordes y tiñe de carmesí cuando Pompón está cerca.
uniform vec4 tono : source_color = vec4(0.06, 0.05, 0.08, 1.0);
uniform float peligro = 0.0;

void fragment() {
	vec2 q = (UV - 0.5) * vec2(1.0, 0.92);
	float d = smoothstep(0.42, 0.78, length(q));
	float izq = smoothstep(0.45, 0.0, UV.x) * peligro * (0.78 + 0.22 * sin(TIME * 10.0));
	COLOR = vec4(mix(tono.rgb, vec3(0.90, 0.22, 0.27), izq), max(d * 0.42, izq * 0.48));
}
