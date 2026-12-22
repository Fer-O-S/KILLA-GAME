shader_type canvas_item;
// Cielo completo: degradado, estrellas, luna con fase, nubes finas, aurora y alba.
uniform vec4 c0 : source_color;
uniform vec4 c1 : source_color;
uniform vec4 c2 : source_color;
uniform vec4 c3 : source_color;
uniform vec4 luz : source_color = vec4(1.0);
uniform vec2 luna = vec2(0.7, 0.24);
uniform float radio = 0.12;                 // respecto al alto de la pantalla
uniform float fase : hint_range(0.0, 1.0) = 0.3;
uniform float pulso = 0.0;
uniform float estrellas = 1.0;
uniform float aurora = 0.0;
uniform float alba = 0.0;
uniform float corre = 0.0;
uniform sampler2D ruido : repeat_enable, filter_linear;

float azar(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float estrella(vec2 uv, float n, float corte) {
	vec2 g = uv * n;
	vec2 id = floor(g);
	float r = azar(id);
	vec2 o = (vec2(azar(id + 7.1), azar(id + 3.7)) - 0.5) * 0.7;
	float d = length(fract(g) - 0.5 - o);
	float brilla = 0.6 + 0.4 * sin(TIME * (1.0 + r * 3.0) + r * 40.0);
	return step(corte, r) * brilla * smoothstep(0.10, 0.0, d) * (0.3 + 0.7 * (r - corte) / (1.0 - corte));
}

void fragment() {
	vec2 p = vec2(UV.x * 1.7778, UV.y);
	float y = UV.y / 0.8;
	vec3 c = mix(c0.rgb, c1.rgb, smoothstep(0.0, 0.42, y));
	c = mix(c, c2.rgb, smoothstep(0.30, 0.74, y));
	c = mix(c, c3.rgb, smoothstep(0.60, 1.0, y));

	vec3 liso = c;
	vec2 e = p + vec2(corre * 0.3, 0.0);
	float noche = estrellas * smoothstep(0.85, 0.25, y);
	float via = texture(ruido, vec2(p.x * 0.35 + p.y * 0.5, p.y * 0.9 - p.x * 0.25)).r;
	c += luz.rgb * noche * smoothstep(0.5, 0.85, via) * 0.10;
	c += (estrella(e, 26.0, 0.80) + estrella(e + 3.3, 52.0, 0.82) * 0.7) * noche;

	if (aurora > 0.0) {
		float x = p.x * 0.55 + corre * 0.4;
		float pliegue = texture(ruido, vec2(x * 0.5 + TIME * 0.008, 0.2)).r;
		float base = 0.18 + pliegue * 0.42;
		float rayo = texture(ruido, vec2(x * 3.0 + TIME * 0.012, 0.6 + UV.y * 0.12)).r;
		float a = smoothstep(base + 0.03, base - 0.02, UV.y) * smoothstep(base - 0.40, base, UV.y);
		vec3 tono = mix(vec3(0.75, 0.25, 0.85), vec3(0.20, 0.95, 0.62), smoothstep(base - 0.28, base, UV.y));
		c += tono * a * (0.25 + rayo) * aurora * 0.75;
	}

	c += vec3(1.0, 0.72, 0.36) * alba * 0.75 * exp(-3.2 * length((p - vec2(1.25, 0.78)) * vec2(0.7, 1.5)));

	vec2 q = (p - vec2(luna.x * 1.7778, luna.y)) / radio;
	float d = length(q);
	float brillo = 0.35 + 0.65 * fase + pulso;
	c += luz.rgb * exp(-max(d - 1.0, 0.0) * 1.1) * 0.42 * brillo;
	c += luz.rgb * exp(-max(d - 1.0, 0.0) * 0.28) * 0.12 * brillo;
	float disco = smoothstep(1.0, 0.975, d);
	if (disco > 0.0) {
		float borde = cos(3.14159 * fase) * sqrt(max(0.0, 1.0 - q.y * q.y));
		float lit = smoothstep(borde - 0.10, borde + 0.10, q.x + 0.001);
		float mar = texture(ruido, q * 0.16 + 0.37).r * 0.7 + texture(ruido, q * 0.42).r * 0.3;
		vec3 cara = mix(vec3(1.0, 0.98, 0.92), luz.rgb * 0.74, smoothstep(0.42, 0.62, mar)) * (1.0 - 0.18 * d * d);
		vec3 oculta = mix(liso, luz.rgb, 0.12) * (0.86 + 0.2 * mar);
		c = mix(c, mix(oculta, cara * (1.0 + pulso * 0.4), lit), disco);
	}

	float n = texture(ruido, vec2(p.x * 0.30 + TIME * 0.003 + corre, UV.y * 1.9)).r;
	float nube = smoothstep(0.50, 0.78, n) * smoothstep(0.05, 0.35, UV.y) * smoothstep(0.86, 0.5, UV.y);
	c = mix(c, mix(c2.rgb, luz.rgb, 0.35 * exp(-d * 0.35)), nube * 0.45);
	COLOR = vec4(c + (azar(UV * 913.0) - 0.5) / 160.0, 1.0);     // grano mínimo: evita franjas
}
