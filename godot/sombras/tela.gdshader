shader_type canvas_item;
// Tejido colgado: ondea más cuanto más abajo, y el ruedo arde.
uniform vec4 tinte : source_color = vec4(0.7, 0.7, 0.95, 1.0);

void fragment() {
	vec2 uv = UV;
	float onda = sin(UV.y * 7.0 - TIME * 4.0);
	uv.x = (uv.x - 0.5) * 1.12 + 0.5 + onda * 0.05 * UV.y;
	vec4 t = texture(TEXTURE, uv) * step(0.0, uv.x) * step(uv.x, 1.0);
	vec3 c = t.rgb * tinte.rgb * (0.95 + onda * 0.12 * UV.y);
	float brasa = smoothstep(0.74, 1.0, UV.y + 0.05 * sin(UV.x * 21.0 + TIME * 7.0));
	COLOR = vec4(mix(c, vec3(1.0, 0.36, 0.12) + 0.25 * brasa, brasa), t.a * COLOR.a);
}
