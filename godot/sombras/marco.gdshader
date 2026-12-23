shader_type canvas_item;
// Viñeta Cyberpunk: oscurece los bordes con micro-scanline sutil y tiñe de #FF2A5F cuando Pompón está cerca.
uniform vec4 tono : source_color = vec4(0.027, 0.031, 0.059, 1.0);
uniform float peligro = 0.0;

void fragment() {
	vec2 q = (UV - 0.5) * vec2(1.0, 0.92);
	float d = smoothstep(0.36, 0.74, length(q));
	float izq = smoothstep(0.45, 0.0, UV.x) * peligro * (0.78 + 0.22 * sin(TIME * 10.0));
	float scan = 0.96 + 0.04 * sin(FRAGCOORD.y * 1.57);
	COLOR = vec4(mix(tono.rgb, vec3(1.0, 0.165, 0.373), izq) * scan, max(d * 0.58, izq * 0.52));
}
