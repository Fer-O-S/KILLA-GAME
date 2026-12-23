class_name Tablero
extends Control
## HUD Cyberpunk Neón minimalista: energía segmentada, enfriamiento radial de burla, recorrido y telemetría.

var sim: Sim
var luz_vista := 40.0
var _pulso_luna := 0.0
var _ult_juntadas := 0


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func _process(d: float) -> void:
	luz_vista = lerpf(luz_vista, sim.energia, 1.0 - exp(-d * 12.0))
	if sim.juntadas > _ult_juntadas:
		_ult_juntadas = sim.juntadas
		_pulso_luna = 1.0
	_pulso_luna = maxf(0.0, _pulso_luna - d * 4.0)
	queue_redraw()


func _tarjeta(r: Rect2, borde: Color) -> void:
	var cut := 14.0
	var p := PackedVector2Array([
		Vector2(r.position.x + cut, r.position.y),
		Vector2(r.end.x, r.position.y),
		Vector2(r.end.x, r.end.y - cut),
		Vector2(r.end.x - cut, r.end.y),
		Vector2(r.position.x, r.end.y),
		Vector2(r.position.x, r.position.y + cut),
	])
	draw_colored_polygon(p, TemaUI.SURFACE)
	p.append(p[0])
	draw_polyline(p, borde, 2.0, true)
	draw_line(Vector2(r.position.x + cut + 6.0, r.position.y + 1.0), Vector2(r.position.x + minf(90.0, r.size.x * 0.35), r.position.y + 1.0), borde, 3.0, true)


func _draw() -> void:
	var letra := get_theme_default_font()
	var t := Time.get_ticks_msec() / 1000.0
	var baja := sim.energia < 22.0
	var parte := clampf(luz_vista / 100.0, 0.0, 1.0)

	# 1. Superior-Izquierda: Energía segmentada + Porcentaje
	var borde_en := TemaUI.DANGER if baja else Color(TemaUI.PRIMARY, 0.55)
	_tarjeta(Rect2(36, 26, 444, 60), borde_en)
	var bx := 60.0
	var by := 44.0
	var bw := 320.0
	var bh := 24.0
	draw_rect(Rect2(bx, by, bw, bh), Color(0.03, 0.035, 0.08, 0.92))
	if parte > 0.01:
		var c := TemaUI.DANGER if baja else TemaUI.PRIMARY
		var pulso := 0.72 + 0.28 * sin(t * 14.0) if baja else 0.85
		draw_texture_rect(Juego.suave(), Rect2(bx - 16.0, by - 22.0, bw * parte + 32.0, bh + 44.0), false, Color(c, 0.32 * pulso))
		draw_rect(Rect2(bx, by, maxf(6.0, bw * parte), bh), c)
		draw_rect(Rect2(bx, by, maxf(6.0, bw * parte), 6.0), Color(1, 1, 1, 0.35))
	for k in range(1, 10):
		draw_line(Vector2(bx + bw * k / 10.0, by), Vector2(bx + bw * k / 10.0, by + bh), Color(0.04, 0.05, 0.1, 0.7), 2.0)
	draw_rect(Rect2(bx, by, bw, bh), Color(borde_en, 0.6), false, 1.5)
	draw_string(letra, Vector2(390, 65), "%d%%" % int(round(luz_vista)), HORIZONTAL_ALIGNMENT_RIGHT, 78, 24, TemaUI.DANGER_SOFT if baja else TemaUI.TEXT)

	# Dial radial de Burla (#!)
	var lista := clampf(1.0 - sim.sena_espera / Sim.SENA_ESPERA, 0.0, 1.0)
	var m := Vector2(526, 56)
	draw_circle(m, 30, TemaUI.SURFACE, true, -1.0, true)
	draw_arc(m, 27, 0, TAU, 48, Color(1, 1, 1, 0.14), 4.0, true)
	if lista >= 1.0:
		draw_texture_rect(Juego.suave(), Rect2(m - Vector2(40, 40), Vector2(80, 80)), false, Color(TemaUI.SECONDARY, 0.32 + 0.12 * sin(t * 6.0)))
	draw_arc(m, 27, -PI / 2.0, -PI / 2.0 + TAU * lista, 48, TemaUI.SECONDARY if lista >= 1.0 else TemaUI.PRIMARY_DIM, 4.5, true)
	draw_string(letra, m + Vector2(-28, 9), "#!", HORIZONTAL_ALIGNMENT_CENTER, 56, 25, TemaUI.TEXT if lista >= 1.0 else Color(TemaUI.TEXT_MUTED, 0.55))

	# 2. Superior-Centro: Track de recorrido minimalista
	_tarjeta(Rect2(604, 30, 712, 52), Color(TemaUI.PRIMARY, 0.45))
	var a := Vector2(640, 56)
	var b := Vector2(1280, 56)
	var u := clampf(sim.x / sim.largo, 0.0, 1.0)
	draw_line(a, b, Color(1, 1, 1, 0.16), 5.0, true)
	draw_line(a, a.lerp(b, u), TemaUI.PRIMARY, 5.0, true)
	# Meta dorada
	draw_texture_rect(Juego.suave(), Rect2(b - Vector2(26, 26), Vector2(52, 52)), false, Color(TemaUI.GOLD, 0.45))
	draw_circle(b, 9, TemaUI.GOLD, true, -1.0, true)
	# Pompón (#FF2A5F)
	var pp := a.lerp(b, clampf(u - 0.012 - sim.ventaja / 6500.0, -0.04, 1.0))
	draw_texture_rect(Juego.suave(), Rect2(pp - Vector2(34, 34), Vector2(68, 68)), false, Color(TemaUI.DANGER, 0.85))
	draw_circle(pp, 9.5, TemaUI.DANGER, true, -1.0, true)
	draw_circle(pp, 3.5, Color.WHITE, true, -1.0, true)
	# Killa (#00F0FF)
	var pk := a.lerp(b, u)
	draw_texture_rect(Juego.suave(), Rect2(pk - Vector2(38, 38), Vector2(76, 76)), false, Color(TemaUI.PRIMARY, 0.9))
	draw_circle(pk, 10.5, TemaUI.PRIMARY, true, -1.0, true)
	draw_circle(pk, 4.5, Color.WHITE, true, -1.0, true)

	# 3. Superior-Derecha: Estrellas y Pedazos de Luna
	_tarjeta(Rect2(1460, 26, 424, 60), Color(TemaUI.PRIMARY, 0.5))
	var ganadas := Juego.cuantas(sim.golpes)
	for k in 3:
		var pos_e := Vector2(1504 + k * 54, 56)
		var enc := k < ganadas
		if enc:
			draw_texture_rect(Juego.suave(), Rect2(pos_e - Vector2(26, 26), Vector2(52, 52)), false, Color(TemaUI.GOLD, 0.3))
		estrella(self, pos_e, 20, TemaUI.GOLD if enc else Color(1, 1, 1, 0.14))
	draw_line(Vector2(1660, 38), Vector2(1660, 74), Color(TemaUI.PRIMARY, 0.3), 2.0)
	var r_luna := 21.0 * (1.0 + _pulso_luna * 0.25)
	Tablero.luna(self, Vector2(1706, 56), r_luna, float(sim.juntadas) / maxf(1.0, sim.mazorcas.size()))
	draw_string(letra, Vector2(1744, 66), "%d/%d" % [sim.juntadas, sim.mazorcas.size()], HORIZONTAL_ALIGNMENT_LEFT, -1, 30, TemaUI.GOLD if _pulso_luna > 0.1 else TemaUI.TEXT)


static func estrella(n: CanvasItem, c: Vector2, r: float, color: Color) -> void:
	var q := PackedVector2Array()
	for k in 10:
		q.append(c + Vector2.from_angle(-PI / 2.0 + k * PI / 5.0) * (r if k % 2 == 0 else r * 0.48))
	n.draw_colored_polygon(q, color)


## Luna pequeña con su fase, de 0 (nueva) a 1 (llena).
static func luna(n: CanvasItem, c: Vector2, r: float, fase: float) -> void:
	n.draw_circle(c, r, Color(0.06, 0.08, 0.18, 0.95), true, -1.0, true)
	if fase > 0.01:
		var q := PackedVector2Array()
		for k in 25:
			q.append(c + Vector2.from_angle(lerpf(-PI / 2.0, PI / 2.0, k / 24.0)) * r)
		for k in range(1, 24):
			var y := lerpf(1.0, -1.0, k / 24.0)
			q.append(c + Vector2(cos(PI * clampf(fase, 0.03, 1.0)) * sqrt(1.0 - y * y), y) * r)
		n.draw_colored_polygon(q, TemaUI.PRIMARY)
	n.draw_arc(c, r, 0, TAU, 48, Color(TemaUI.PRIMARY_SOFT, 0.75), 2.2, true)
