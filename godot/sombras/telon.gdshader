shader_type canvas_item;
// Cambio de escena: un círculo de luz que se abre o se cierra.
uniform float abierto = 1.0;
uniform vec4 tono : source_color = vec4(0.01, 0.015, 0.05, 1.0);

void fragment() {
	float d = length((UV - vec2(0.5, 0.52)) * vec2(1.7778, 1.0));
	float r = abierto * 1.15;
	vec3 aro = vec3(0.85, 0.92, 1.0) * smoothstep(0.035, 0.0, abs(d - r)) * step(0.01, abierto) * step(abierto, 0.99);
	COLOR = vec4(tono.rgb + aro, smoothstep(r - 0.004, r + 0.004, d));
}
