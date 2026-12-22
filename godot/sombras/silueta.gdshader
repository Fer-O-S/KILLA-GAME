shader_type canvas_item;
// Decorado nocturno: aplana los colores hacia la sombra, enciende ventanas y marca el borde que da a la luna.
uniform vec4 sombra : source_color;
uniform vec4 niebla : source_color;
uniform vec4 borde : source_color;
uniform vec4 calor : source_color = vec4(1.0, 0.72, 0.35, 1.0);
uniform float detalle = 0.25;
uniform float bruma = 0.5;                  // cuánta niebla tapa la base
uniform float filo = 0.6;
uniform float ventanas = 0.0;
uniform float encendido = 0.0;              // conserva los colores cálidos propios (faroles, sol)

void fragment() {
	vec4 t = texture(TEXTURE, UV);
	float l = dot(t.rgb, vec3(0.3, 0.55, 0.15));
	vec3 c = sombra.rgb + (l - 0.42) * detalle * mix(borde.rgb, sombra.rgb, 0.3);
	float lado = texture(TEXTURE, UV + vec2(5.0, -5.0) * TEXTURE_PIXEL_SIZE).a;
	c = mix(c, borde.rgb, (1.0 - lado) * filo);
	float cristal = ventanas * step(l, 0.285) * step(0.38, UV.y) * step(UV.y, 0.72) * step(0.12, abs(UV.x - 0.5)) * step(abs(UV.x - 0.5), 0.38) * step(0.9, lado);
	c = mix(c, calor.rgb * (0.9 + 0.1 * sin(TIME * 5.0)), cristal);
	c = mix(c, t.rgb * 1.15, encendido * smoothstep(0.25, 0.45, t.r - t.b) * step(0.7, t.r));
	c = mix(c, niebla.rgb, bruma * UV.y * UV.y * (1.0 - cristal * 0.7));
	COLOR = vec4(c, t.a);
}
