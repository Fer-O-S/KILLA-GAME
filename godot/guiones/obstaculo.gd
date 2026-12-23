@tool
class_name Obstaculo
extends Node2D
## Pieza del nivel. Su posición x es el borde izquierdo; el suelo está en y = 0.
## Moverla o cambiar sus medidas en el editor cambia también las reglas.

@export_enum("mata", "vasija", "monolito", "espinas", "torito", "condor", "tejido", "roca", "bloque", "pilar", "techo", "puente", "tambor", "toldo", "hueco") var tipo := "mata":
	set(q):
		tipo = q
		_rehacer()
@export var ancho := 50.0:
	set(q):
		ancho = q
		_rehacer()
@export var base := 0.0:           ## altura a la que empieza
	set(q):
		base = q
		_rehacer()
@export var alto := 34.0:
	set(q):
		alto = q
		_rehacer()

const PIEDRA := preload("res://arte/piezas/piedra.png")
const ANCHO_PIEDRA := 680.0

var _oscuro: Color
var _piedra: Color
var _borde: Color
var _azar := RandomNumberGenerator.new()
var _aviso: Sprite2D              ## resplandor de peligro o de impulso
var _tela: Sprite2D
var _bicho: Figura
var _fuego: CPUParticles2D
var _luz := 1.0


func _ready() -> void:
	_rehacer()


func datos() -> Dictionary:
	return {"k": tipo, "act": Sim.TIPOS[tipo].act, "x": position.x, "w": ancho, "y0": -400.0 if tipo == "pilar" else base, "y1": base + alto, "nodo": self}


func _rehacer() -> void:
	if not is_inside_tree():
		return
	for h in get_children(true):
		remove_child(h)
		h.queue_free()
	_aviso = null
	_tela = null
	_bicho = null
	_fuego = null
	_oscuro = Juego.color("oscuro")
	_piedra = Juego.color("piedra")
	_borde = Juego.color("borde")
	_azar.seed = int(position.x) * 7 + int(base)
	var acto: String = Sim.TIPOS[tipo].act
	if acto == "hurt":
		_resplandor(Juego.BRASA, Vector2(ancho / 2.0, -base - minf(alto, 110.0) / 2.0), Vector2(maxf(ancho, 60.0) * 1.35, 92.0), 0.75)
	elif acto == "bounce":
		_resplandor(Juego.IMPULSO, Vector2(ancho / 2.0, -alto), Vector2(ancho * 1.15 + 20.0, 74.0), 0.6)
	match tipo:
		"mata":
			var m := _pieza("mata_n%d" if Juego.MUNDOS[Juego.nivel].suelo == "nieve" else "mata_%d", Vector2(-20, -58), 2.5)
			m.material = ShaderMaterial.new()
			m.material.shader = preload("res://sombras/planta.gdshader")
			m.material.set_shader_parameter("tinte", Juego.color("tinte").lerp(Color("7fd6a0"), 0.35))
			m.material.set_shader_parameter("borde", _borde)
		"tejido":
			_tela = _pieza("telar_%d", Vector2(-1, -base - 178.0), 2.0)
			_tela.material = ShaderMaterial.new()
			_tela.material.shader = preload("res://sombras/tela.gdshader")
			_tela.material.set_shader_parameter("tinte", Juego.color("tinte"))
		"tambor", "toldo":
			var p := _pieza(tipo, Vector2(-13, -38) if tipo == "tambor" else Vector2(-15, -100), 2.0)
			if tipo == "toldo":
				p.scale.x = ancho / 150.0 / 2.0
				p.position.x = -15.0 * ancho / 150.0
			p.modulate = Juego.color("tinte").lerp(Color.WHITE, 0.45)
		"torito", "condor":
			_bicho = Figura.new("bichos", Vector2(70, 75) if tipo == "torito" else Vector2(80, 260), 2.0 if tipo == "torito" else 1.6)
			_bicho.material.set_shader_parameter("tinte", Color.WHITE)
			_bicho.material.set_shader_parameter("borde", Juego.color("borde"))
			_bicho.material.set_shader_parameter("filo", 0.16)
			_bicho.poner(tipo, 0)
			add_child(_bicho)
		"roca":
			_encender_roca()
	queue_redraw()


func _pieza(nombre: String, esquina: Vector2, puntos: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load("res://arte/piezas/%s.png" % (nombre % (int(position.x) % 3) if nombre.contains("%") else nombre))
	s.centered = false
	s.position = esquina
	s.scale = Vector2.ONE / puntos
	add_child(s)
	return s


func _resplandor(c: Color, donde: Vector2, radio: Vector2, alfa: float) -> void:
	_aviso = Juego.halo(c, 128.0, alfa)
	_aviso.show_behind_parent = true
	_aviso.position = donde
	_aviso.scale = radio / 128.0
	_luz = alfa
	add_child(_aviso)


func _draw() -> void:
	match tipo:
		"vasija":
			_sombra(ancho)
			for q in [[0.22, 22.0, 0.62, -6.0], [0.80, 22.0, 0.70, 7.0], [0.50, 27.0, 1.04, 2.0]]:
				_esquirla(ancho * q[0], q[1], alto * q[2], q[3])
		"espinas":
			_sombra(ancho)
			var n := maxi(4, int(ancho / 17.0))
			for i in n:
				_esquirla((i + 0.5) * ancho / n, 21.0, alto * _azar.randf_range(0.8, 1.3), _azar.randf_range(-8.0, 8.0))
		"monolito":
			_sombra(ancho)
			_monolito()
		"tejido":
			_postes()
		"bloque":
			if alto <= 90.0 and Juego.MUNDOS[Juego.nivel].suelo != "nieve":
				_cajas_madera(ancho, alto)
			else:
				_muro(Rect2(0, -base - alto, ancho, alto), 0.0)
				_cima(0, ancho, -base - alto)
				if alto > 40.0:
					var x := 60.0
					while x < ancho - 40.0:
						_chacana(Vector2(x, -base - alto * 0.46), 13.0)
						x += 170.0
		"pilar":
			_muro(Rect2(8, -base - alto + 14, ancho - 16, 0.0 + 150.0 - (-base - alto + 14)), 0.55)
			_muro(Rect2(0, -base - alto, ancho, 18), 0.0)
			_cima(0, ancho, -base - alto)
			_chacana(Vector2(ancho / 2.0, -base - alto + 44), 12.0)
		"techo":
			_casa()
		"puente":
			_puente()


# ---------- peligros: obsidiana con brasa ----------

func _sombra(w: float) -> void:
	draw_polygon([Vector2(-10, -base + 4), Vector2(w / 2.0, -base - 3), Vector2(w + 10, -base + 4), Vector2(w / 2.0, -base + 7)], [Color(0, 0, 0, 0.0), Color(0, 0, 0, 0.55), Color(0, 0, 0, 0.0), Color(0, 0, 0, 0.55)])


func _esquirla(x: float, w: float, h: float, inc: float) -> void:
	var y := -base + 3.0
	var a := Vector2(x - w / 2.0, y)
	var b := Vector2(x + w / 2.0, y)
	var p := Vector2(x + inc, y - h)
	var hombro := Vector2(x + inc * 0.4 - w * 0.36, y - h * 0.52)
	var m := Vector2(x + w * 0.06, y)
	draw_polygon([a, hombro, p, m], [Color("ff2a5f"), Color("2a0820"), Color("ff8ab0"), Color("6e0f38")])
	draw_polygon([m, p, b], [Color("ff2a5f"), Color("ffd6e4"), Color("140618")])
	draw_polyline_colors([a, hombro, p, b], [Color("ff2a5f"), Color("ff5c8a"), Color("ffffff"), Color("ff2a5f")], 2.4, true)


func _monolito() -> void:
	var y := -base + 4.0
	var h := alto + 6.0
	var q := PackedVector2Array([Vector2(-5, y), Vector2(-1, y - h * 0.9), Vector2(ancho * 0.45, y - h), Vector2(ancho - 2, y - h * 0.86), Vector2(ancho + 5, y)])
	draw_polygon(q, [Color("4a0c28"), Color("180822"), Color("280c36"), Color("0e0516"), Color("380a22")])
	var c := q.duplicate()
	draw_polyline_colors(c, [Color("ff2a5f"), Color("ff5c8a"), Color("ffd6e4"), Color("ff5c8a"), Color("ff2a5f")], 2.8, true)
	var g := Color("ff5c8a")
	var cx := ancho / 2.0
	var cy := y - h * 0.62
	draw_polyline([Vector2(cx - 10, cy - 10), Vector2(cx + 10, cy - 10), Vector2(cx + 10, cy + 4), Vector2(cx - 3, cy + 4), Vector2(cx - 3, cy - 3)], g, 3.0, true)
	for k in 2:
		draw_line(Vector2(cx - 10, cy + 18 + k * 11), Vector2(cx + 10, cy + 18 + k * 11), g, 3.0, true)


func _encender_roca() -> void:
	_fuego = CPUParticles2D.new()
	_fuego.texture = Juego.suave()
	_fuego.material = Juego.suma()
	_fuego.amount = 26
	_fuego.lifetime = 0.55
	_fuego.local_coords = false
	_fuego.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	_fuego.emission_sphere_radius = 14.0
	_fuego.direction = Vector2.UP
	_fuego.spread = 18.0
	_fuego.gravity = Vector2(0, -260)
	_fuego.initial_velocity_min = 40.0
	_fuego.initial_velocity_max = 130.0
	_fuego.scale_amount_min = 0.10
	_fuego.scale_amount_max = 0.24
	var g := Gradient.new()
	g.offsets = [0.0, 0.35, 1.0]
	g.colors = [Color("ffd6e4"), Color("ff2a5f"), Color(0.45, 0.04, 0.25, 0)]
	_fuego.color_ramp = g
	add_child(_fuego)
	var cuerpo := Node2D.new()
	cuerpo.name = "Cuerpo"
	cuerpo.draw.connect(func() -> void:
		var q := PackedVector2Array()
		var tono := PackedColorArray()
		for k in 10:
			var a := k / 10.0 * TAU
			q.append(Vector2(cos(a) * ancho * 0.56, sin(a) * alto * 0.58) * _azar.randf_range(0.88, 1.12))
			tono.append(Color("1c0824").lerp(Color("ff2a5f"), 0.5 + 0.5 * sin(a + 0.5)))
		cuerpo.draw_polygon(q, tono)
		q.append(q[0])
		cuerpo.draw_polyline(q, Color("ff7ea0"), 2.6, true)
		cuerpo.draw_polyline([Vector2(-14, -10), Vector2(-2, -2), Vector2(-7, 7), Vector2(9, 14)], Color("ffd6e4"), 3.0, true))
	add_child(cuerpo)


# ---------- arquitectura ----------

func _cajas_madera(w: float, h: float) -> void:
	var tinta := Color("171214")
	var cw := clampf(w / maxf(1.0, roundf(w / 58.0)), 44.0, 72.0)
	var x := 0.0
	var y0 := -base - h
	while x < w - 2.0:
		var bw := minf(cw, w - x)
		var top := PackedVector2Array([Vector2(x, y0), Vector2(x + 10.0, y0 - 7.0), Vector2(x + bw + 6.0, y0 - 7.0), Vector2(x + bw, y0)])
		draw_colored_polygon(top, Color("d9a066"))
		top.append(top[0])
		draw_polyline(top, tinta, 2.4, true)
		draw_rect(Rect2(x, y0, bw, h + 2.0), Color("9c6844"))
		draw_rect(Rect2(x, y0 + h * 0.55, bw, h * 0.45 + 2.0), Color("754b30"))
		draw_rect(Rect2(x, y0, bw, h + 2.0), tinta, false, 2.6)
		draw_rect(Rect2(x + 6.0, y0 + 6.0, maxf(6.0, bw - 12.0), maxf(6.0, h - 12.0)), tinta, false, 2.0)
		var lx := x + 16.0
		while lx < x + bw - 10.0:
			draw_line(Vector2(lx, y0 + 7.0), Vector2(lx, -base - 5.0), Color("52321e"), 1.6)
			lx += 14.0
		draw_line(Vector2(x + 3.0, y0 + 2.0), Vector2(x + bw - 3.0, y0 + 2.0), Color("f2cb92"), 2.4, true)
		x += cw


func _muro(r: Rect2, hunde: float) -> void:
	var x := 0.0
	while x < r.size.x - 0.5:
		var w := minf(ANCHO_PIEDRA, r.size.x - x)
		var y := 0.0
		while y < r.size.y - 0.5:
			var h := minf(330.0, r.size.y - y)
			draw_texture_rect_region(PIEDRA, Rect2(r.position + Vector2(x, y), Vector2(w, h)), Rect2(0, 0, w * 1.5, h * 1.5), _piedra.lerp(_oscuro, 0.12))
			y += h
		x += w
	var a := Color(_oscuro, 0.05 + hunde * 0.3)
	var b := Color(_oscuro, 0.72 + hunde * 0.5)
	draw_polygon([r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y)], [a, a, b, b])
	draw_polyline_colors([Vector2(r.end.x, r.position.y), r.end], [_borde, Color(_borde, 0.0)], 2.5, true)


## Borde que se pisa: siempre claro, con pasto, losa o nieve según el mundo.
func _cima(x0: float, x1: float, y: float) -> void:
	var suelo: String = Juego.MUNDOS[Juego.nivel].suelo
	if suelo == "pasto":
		var hoja := Juego.color("hoja")
		var x := x0 + 3.0
		while x < x1 - 3.0:
			draw_polygon([Vector2(x - 2.2, y + 3), Vector2(x + _azar.randf_range(-3, 5), y - _azar.randf_range(3, 9)), Vector2(x + 2.2, y + 3)], [_oscuro.lerp(hoja, 0.4), hoja.lerp(_borde, 0.2), _oscuro.lerp(hoja, 0.4)])
			x += _azar.randf_range(4.0, 9.0)
	elif suelo == "nieve":
		var x := x0 - 3.0
		while x < x1:
			var w := minf(_azar.randf_range(20.0, 46.0), x1 + 3.0 - x)
			var q := PackedVector2Array([Vector2(x + w, y - 3), Vector2(x, y - 3)])
			for k in 7:
				q.append(Vector2(x + w * k / 6.0, y + 4.0 + sin(k / 6.0 * PI) * 8.0))
			draw_colored_polygon(q, _borde.lerp(_piedra, 0.12))
			x += w
	draw_line(Vector2(x0 - 2, y + 1), Vector2(x1 + 2, y + 1), _borde, 4.0, true)


func _chacana(c: Vector2, r: float) -> void:
	var u := r / 3.0
	var luz := Color(_borde, 0.75)
	for q in [Rect2(-u, -3 * u, 2 * u, 6 * u), Rect2(-3 * u, -u, 6 * u, 2 * u), Rect2(-2 * u, -2 * u, 4 * u, 4 * u)]:
		draw_rect(Rect2(c + q.position, q.size), luz)
	draw_circle(c, u * 0.9, _oscuro)


func _casa() -> void:
	var y := -base - alto
	_muro(Rect2(20, y + 24, ancho - 40, alto - 24), 0.1)
	var x := 58.0
	while x < ancho - 70.0:                         # ventanas trapezoidales encendidas
		var v := y + alto * 0.42
		var h := alto * 0.32
		draw_colored_polygon([Vector2(x - 4, v + h + 4), Vector2(x, v - 4), Vector2(x + 28, v - 4), Vector2(x + 32, v + h + 4)], _oscuro)
		draw_polygon([Vector2(x, v + h), Vector2(x + 3, v), Vector2(x + 25, v), Vector2(x + 28, v + h)], [TemaUI.PRIMARY, Color("b8f8ff"), Color("b8f8ff"), TemaUI.PRIMARY])
		draw_line(Vector2(x + 14, v), Vector2(x + 14, v + h), _oscuro, 3.0)
		draw_texture_rect(Juego.suave(), Rect2(x - 56, v - 50, 140, 130), false, Color(TemaUI.PRIMARY, 0.34))
		x += 118.0
	var paja := _oscuro.lerp(_piedra, 0.62)
	var baja := _oscuro.lerp(_piedra, 0.22)
	var n := int(ancho / 13.0)
	for i in n:                                     # alero de paja
		var a := -8.0 + i * (ancho + 16.0) / n
		var w := (ancho + 16.0) / n
		var h := _azar.randf_range(30.0, 42.0)
		var t := paja.lerp(baja, _azar.randf_range(0.0, 0.45))
		draw_polygon([Vector2(clampf(a, 0, ancho), y), Vector2(clampf(a + w, 0, ancho), y), Vector2(a + w, y + h - 6), Vector2(a + w * 0.5, y + h), Vector2(a, y + h - 6)], [t.lerp(_borde, 0.25), t.lerp(_borde, 0.25), t.lerp(baja, 0.7), baja, t.lerp(baja, 0.7)])
	draw_line(Vector2(-2, y + 1), Vector2(ancho + 2, y + 1), _borde, 4.0, true)


func _puente() -> void:
	var y := -base - alto
	var soga := _oscuro.lerp(_piedra, 0.7)
	for x: float in [8.0, ancho - 8.0]:
		draw_line(Vector2(x, 4), Vector2(x, y - 54), _oscuro.lerp(_piedra, 0.12), 13.0, true)
		draw_line(Vector2(x + 4, 2), Vector2(x + 4, y - 54), _oscuro.lerp(_borde, 0.45), 2.5, true)
	var n := maxi(2, roundi(ancho / 170.0))
	var s := (ancho - 16.0) / n
	for k in n:
		var q := PackedVector2Array()
		for i in 13:
			var u := i / 12.0
			q.append(Vector2(8 + (k + u) * s, y - 50 + 68.0 * u * (1.0 - u)))
			if i % 2 == 1:
				draw_line(q[i], Vector2(q[i].x, y), Color(soga, 0.7), 1.6, true)
		draw_polyline(q, soga, 3.5, true)
	var x := 0.0
	while x < ancho - 2.0:
		var w := minf(17.0, ancho - x)
		var t := _oscuro.lerp(_piedra, _azar.randf_range(0.35, 0.62))
		draw_rect(Rect2(x, y, w - 1.5, 12), t)
		x += 17.0
	draw_line(Vector2(0, y + 16), Vector2(ancho, y + 16), _oscuro, 5.0, true)
	draw_line(Vector2(-2, y + 1), Vector2(ancho + 2, y + 1), _borde, 4.0, true)


func _postes() -> void:
	var y := -base - 184.0
	for x: float in [-6.0, ancho + 6.0]:
		draw_line(Vector2(x, 3), Vector2(x, y - 12), _oscuro.lerp(_piedra, 0.15), 10.0, true)
		draw_line(Vector2(x + 3, 2), Vector2(x + 3, y - 12), _oscuro.lerp(_borde, 0.55), 2.5, true)
	draw_line(Vector2(-18, y), Vector2(ancho + 18, y), _oscuro.lerp(_piedra, 0.3), 9.0, true)
	draw_line(Vector2(-18, y - 3), Vector2(ancho + 18, y - 3), _oscuro.lerp(_borde, 0.6), 2.5, true)


# ---------- en juego ----------

func _process(_d: float) -> void:
	if _aviso:
		_aviso.modulate.a = _luz * (0.8 + 0.2 * sin(Time.get_ticks_msec() / 170.0 + position.x))


## Lo que se mueve lee su lugar de las reglas.
func mover(sim: Sim, o: Dictionary) -> void:
	if _bicho:
		var dx := sim.x_de(o) - position.x
		var t := Time.get_ticks_msec() / 1000.0
		if tipo == "torito":
			_bicho.position = Vector2(dx + 31.0, -base)
			_bicho.poner("torito", int(fposmod((sim.x - sim.x_de(o) * 2.2) / 300.0, 1.0) * float(_bicho.cuadros("torito"))))
		else:
			_bicho.position = Vector2(dx, -(base - 60.0) + sin(t * 6.0) * 4.0)
			_bicho.poner("condor", int(t * 7.0))
		_aviso.position.x = dx + ancho / 2.0
	elif _fuego:
		var sube := sim.altura_roca(o)
		var cae := sube < Sim.CAIDA_ROCA
		var c := Vector2(ancho / 2.0, -base - alto / 2.0 - sube)
		$Cuerpo.position = c
		$Cuerpo.rotation = -sube * 0.012
		$Cuerpo.visible = cae
		_fuego.position = c
		_fuego.emitting = cae and visible
		_aviso.position = c if cae else Vector2(ancho / 2.0, 0)
		_aviso.scale = Vector2(0.9, 0.9) if cae else Vector2(1.0, 0.12)
		var cerca := clampf((sim.x - o.x + 1.9 * sim.v_base) / (0.6 * sim.v_base), 0.0, 1.0)     # antes de caer, el suelo se enciende
		_luz = 1.0 if cae else 0.9 * cerca


func rebotar() -> void:
	scale.y = 0.55
	create_tween().set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT).tween_property(self, "scale:y", 1.0, 0.7)


func romper() -> void:
	if _tela:
		_luz = 0.0
		var c := create_tween().set_parallel()
		c.tween_property(_tela, "position:y", -10.0, 0.35).set_ease(Tween.EASE_IN)
		c.tween_property(_tela, "rotation", 1.2, 0.35)
		c.tween_property(_tela, "modulate:a", 0.0, 0.35)
	else:
		if _fuego:
			_fuego.emitting = false
		hide()
