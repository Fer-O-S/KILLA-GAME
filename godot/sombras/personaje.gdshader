shader_type canvas_item;
// Personajes: conservan su color, pero reciben la luz fría de la noche y un filo de luna.
uniform vec4 tinte : source_color = vec4(0.62, 0.68, 0.95, 1.0);
uniform vec4 borde : source_color = vec4(0.8, 0.9, 1.0, 1.0);
uniform vec2 hacia = vec2(6.0, -6.0);
uniform float filo = 0.92;

void fragment() {
	vec4 t = texture(TEXTURE, UV);
	float a = texture(TEXTURE, UV + hacia * TEXTURE_PIXEL_SIZE).a;
	float b = texture(TEXTURE, UV + hacia * 0.5 * TEXTURE_PIXEL_SIZE).a;
	COLOR = vec4(mix(t.rgb * tinte.rgb, borde.rgb, (1.0 - (a + b) * 0.5) * filo), t.a * COLOR.a);
}
