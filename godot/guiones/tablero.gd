class_name Tablero
extends Control
## Barra superior: luz, grosería lista, camino recorrido, estrellas y luna recogida.

const FONDO := Color(0.02, 0.03, 0.09, 0.55)

var sim: Sim
var luz_vista := 40.0


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func _process(d: float) -> void:
	luz_vista = lerpf(luz_vista, sim.energia, 1.0 - exp(-d * 10.0))
	queue_redraw()


func _pastilla(r: Rect2, c: Color) -> void:
	var h := r.size.y / 2.0
	if r.size.x < r.size.y:
		draw_circle(r.position + Vector2(r.size.x / 2.0, h), r.size.x / 2.0, c, true, -1.0, true)
		return
	draw_circle(r.position + Vector2(h, h), h, c, true, -1.0, true)
	draw_circle(r.end - Vector2(h, h), h, c, true, -1.0, true)
	draw_rect(Rect2(r.position + Vector2(h, 0), r.size - Vector2(h * 2.0, 0)), c)


func _draw() -> void:
	var letra := get_theme_default_font()
	var luna := Juego.LUNA
	# luz de Killa
	_borde_pastilla(Rect2(44, 40, 420, 34))
	var baja := sim.energia < 18.0
	var parte := clampf(luz_vista / 100.0, 0.0, 1.0)
	if parte > 0.02:
		var c := Color("ff9a6a") if baja else luna
		draw_texture_rect(Juego.suave(), Rect2(20, 14, 60 + 404.0 * parte, 86), false, Color(c, 0.35))
		_pastilla(Rect2(50, 46, maxf(22.0, 408.0 * parte), 22), c)
	# grosería
	var lista := 1.0 - sim.sena_espera / Sim.SENA_ESPERA
	var m := Vector2(516, 57)
	draw_circle(m, 31, FONDO, true, -1.0, true)
	draw_arc(m, 28, -PI / 2, -PI / 2 + TAU * lista, 48, Juego.BRASA if lista >= 1.0 else Color(1, 1, 1, 0.45), 5, true)
	draw_string(letra, m + Vector2(-30, 9), "#!", HORIZONTAL_ALIGNMENT_CENTER, 60, 26, Color(luna, 1.0 if lista >= 1.0 else 0.4))
	# camino
	var a := Vector2(640, 57)
	var b := Vector2(1280, 57)
	var u := clampf(sim.x / sim.largo, 0.0, 1.0)
	draw_line(a, b, Color(1, 1, 1, 0.25), 4, true)
	draw_line(a, a.lerp(b, u), luna, 4, true)
	draw_circle(b, 12, Color("ffe9a8"), true, -1.0, true)
	var pp := a.lerp(b, clampf(u - 0.012 - sim.ventaja / 6500.0, -0.05, 1.0))
	draw_texture_rect(Juego.suave(), Rect2(pp - Vector2(34, 34), Vector2(68, 68)), false, Juego.BRASA)
	draw_circle(pp, 9, Color("ffd0a8"), true, -1.0, true)
	var pk := a.lerp(b, u)
	draw_texture_rect(Juego.suave(), Rect2(pk - Vector2(40, 40), Vector2(80, 80)), false, luna)
	draw_circle(pk, 10, Color.WHITE, true, -1.0, true)
	# estrellas y pedazos de luna
	for k in 3:
		estrella(self, Vector2(1510 + k * 56, 58), 22, Color("ffe9a8") if k < Juego.cuantas(sim.golpes) else Color(1, 1, 1, 0.16))
	Tablero.luna(self, Vector2(1722, 57), 24, float(sim.juntadas) / maxf(1.0, sim.mazorcas.size()))
	draw_string(letra, Vector2(1758, 69), "%d/%d" % [sim.juntadas, sim.mazorcas.size()], HORIZONTAL_ALIGNMENT_LEFT, -1, 34, luna)


func _borde_pastilla(r: Rect2) -> void:
	_pastilla(r.grow(3), Color(1, 1, 1, 0.32))
	_pastilla(r, Color(0.03, 0.04, 0.12, 0.95))


static func estrella(n: CanvasItem, c: Vector2, r: float, color: Color) -> void:
	var q := PackedVector2Array()
	for k in 10:
		q.append(c + Vector2.from_angle(-PI / 2 + k * PI / 5) * (r if k % 2 == 0 else r * 0.48))
	n.draw_colored_polygon(q, color)


## Luna pequeña con su fase, de 0 (nueva) a 1 (llena).
static func luna(n: CanvasItem, c: Vector2, r: float, fase: float) -> void:
	n.draw_circle(c, r, Color(0.09, 0.12, 0.26, 0.95), true, -1.0, true)
	if fase > 0.01:
		var q := PackedVector2Array()
		for k in 25:
			q.append(c + Vector2.from_angle(lerpf(-PI / 2, PI / 2, k / 24.0)) * r)
		for k in range(1, 24):
			var y := lerpf(1.0, -1.0, k / 24.0)
			q.append(c + Vector2(cos(PI * clampf(fase, 0.03, 1.0)) * sqrt(1.0 - y * y), y) * r)
		n.draw_colored_polygon(q, Juego.LUNA)
	n.draw_arc(c, r, 0, TAU, 48, Color(1, 1, 1, 0.5), 2.0, true)
