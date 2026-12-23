class_name Suelo
extends Node2D
## Un tramo de suelo ya recortado por los huecos. Se dibuja una sola vez.

const HONDO := 150.0
const PIEDRA := preload("res://arte/piezas/piedra.png")

var desde := 0.0
var hasta := 0.0
var corte_izq := false        ## el borde da a un hueco
var corte_der := false


func _init(a: float, b: float, izq: bool, der: bool) -> void:
	desde = a
	hasta = b
	corte_izq = izq
	corte_der = der


func _draw() -> void:
	var azar := RandomNumberGenerator.new()
	azar.seed = int(desde) + 7
	var oscuro := Juego.color("oscuro")
	var piedra := Juego.color("piedra")
	var borde := Juego.color("borde")
	var tipo: String = Juego.MUNDOS[Juego.nivel].suelo
	var arriba := oscuro.lerp(piedra, 0.42 if tipo != "nieve" else 0.7)
	var fondo := oscuro.darkened(0.45)
	draw_polygon([Vector2(desde, 0), Vector2(hasta, 0), Vector2(hasta, 60), Vector2(desde, 60)], [arriba, arriba, oscuro, oscuro])
	draw_polygon([Vector2(desde, 60), Vector2(hasta, 60), Vector2(hasta, HONDO), Vector2(desde, HONDO)], [oscuro, oscuro, fondo, fondo])
	# piedras enterradas
	var x := desde + 20.0
	while x < hasta - 40.0:
		var r := azar.randf_range(5.0, 15.0)
		var c := Vector2(x, azar.randf_range(34.0, 100.0))
		var q := PackedVector2Array()
		for k in 7:
			q.append(c + Vector2.from_angle(k / 7.0 * TAU) * Vector2(r * 1.5, r * 0.8) * azar.randf_range(0.8, 1.1))
		draw_colored_polygon(q, oscuro.lerp(piedra, 0.20 * (1.0 - c.y / 130.0) + 0.03))
		x += azar.randf_range(26.0, 90.0)
	match tipo:
		"losa":
			x = desde
			while x < hasta - 1.0:
				var w := minf(680.0, hasta - x)
				draw_texture_rect_region(PIEDRA, Rect2(x, 0, w, 30), Rect2(0, 0, w * 1.5, 45), piedra.lerp(oscuro, 0.22))
				x += w
			draw_polygon([Vector2(desde, 8), Vector2(hasta, 8), Vector2(hasta, 30), Vector2(desde, 30)], [Color(oscuro, 0), Color(oscuro, 0), oscuro, oscuro])
		"pasto":
			var hoja := Juego.color("hoja")
			x = desde + 2.0
			while x < hasta - 2.0:
				var h := azar.randf_range(5.0, 15.0)
				var inc := azar.randf_range(-4.0, 7.0)
				var t := oscuro.lerp(hoja, azar.randf_range(0.35, 0.95))
				draw_polygon([Vector2(x - 2.4, 3), Vector2(x + inc, -h), Vector2(x + 2.4, 3)], [oscuro.lerp(hoja, 0.3), t, oscuro.lerp(hoja, 0.3)])
				x += azar.randf_range(3.0, 7.0)
			draw_polygon([Vector2(desde, 0), Vector2(hasta, 0), Vector2(hasta, 15), Vector2(desde, 15)], [oscuro.lerp(hoja, 0.55), oscuro.lerp(hoja, 0.55), Color(oscuro.lerp(hoja, 0.2), 0), Color(oscuro.lerp(hoja, 0.2), 0)])
		"nieve":
			x = desde
			while x < hasta - 1.0:
				var w := minf(azar.randf_range(34.0, 80.0), hasta - x)
				var q := PackedVector2Array([Vector2(x + w, 0), Vector2(x, 0)])
				for k in 9:
					q.append(Vector2(x + w * k / 8.0, 10.0 + sin(k / 8.0 * PI) * w * 0.16))
				draw_colored_polygon(q, borde.lerp(piedra, 0.18))
				x += w
	draw_line(Vector2(desde, 0), Vector2(hasta, 0), Color(borde, 0.95), 3.5, true)
	draw_line(Vector2(desde, 3.0), Vector2(hasta, 3.0), Color(borde, 0.28), 6.0, true)
	for lado in [[corte_izq, desde, 1.0], [corte_der, hasta, -1.0]]:
		if lado[0]:
			_canto(lado[1], lado[2], azar, oscuro, piedra, borde)


## Pared del hueco: piedra rota, filo de luz y un poste que avisa.
func _canto(x: float, s: float, azar: RandomNumberGenerator, oscuro: Color, piedra: Color, borde: Color) -> void:
	var y := 0.0
	while y < HONDO:
		var h := azar.randf_range(18.0, 32.0)
		var w := azar.randf_range(16.0, 34.0)
		var t := oscuro.lerp(piedra, 0.6 * (1.0 - y / HONDO))
		draw_rect(Rect2(x if s > 0 else x - w, y + 1, w, h - 2), t)
		y += h
	draw_polyline_colors([Vector2(x, 0), Vector2(x, 60), Vector2(x, HONDO)], [borde, Color(borde, 0.35), Color(borde, 0)], 3.0, true)
	draw_line(Vector2(x + s * 9, 4), Vector2(x + s * 9, -40), oscuro, 9.0, true)
	draw_line(Vector2(x + s * 9 + 1.5, 2), Vector2(x + s * 9 + 1.5, -39), piedra, 3.0, true)
	draw_rect(Rect2(x + s * 9 - 6, -34, 12, 7), Juego.BRASA)
	draw_rect(Rect2(x + s * 9 - 6, -23, 12, 4), Juego.BRASA.lightened(0.4))
