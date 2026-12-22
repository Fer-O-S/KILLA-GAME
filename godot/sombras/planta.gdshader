shader_type canvas_item;
// Arbusto que se mece con el viento, con filo de luna.
uniform vec4 tinte : source_color = vec4(0.6, 0.75, 0.9, 1.0);
uniform vec4 borde : source_color = vec4(0.8, 0.9, 1.0, 1.0);

void vertex() {
	VERTEX.x += sin(TIME * 2.1 + MODEL_MATRIX[3].x * 0.013) * 4.0 * (1.0 - UV.y);
}

void fragment() {
	vec4 t = texture(TEXTURE, UV);
	float a = texture(TEXTURE, UV + vec2(5.0, -5.0) * TEXTURE_PIXEL_SIZE).a;
	COLOR = vec4(mix(t.rgb * tinte.rgb, borde.rgb, (1.0 - a) * 0.75), t.a);
}
