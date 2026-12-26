class_name Nivel
extends Node2D
## Une las reglas (Sim) con lo que se ve y se oye: entrada, cámara, animaciones, efectos y final.

signal antes_de_paso            ## lo usan las pruebas para pulsar teclas en un paso exacto

enum Modo { ENTRADA, JUEGO, FIN }

const ALTO_CAM := -202.5        # el suelo queda al 80 % de la pantalla
const GALOPE := 390.0           # px que avanza Pompón en un galope
const PISADA := 225.0
const PIE_POMPON := Vector2(310, 400)
const PISTAS := {               # solo en el primer mundo, sobre la primera pieza de cada tipo
	"mata": "↑  salta", "tejido": "↓  deslízate", "tambor": "písalo: impulsa", "puente": "↓  baja del puente",
}
const CONSEJOS := [
	"Junta pedazos de luna: con → gastas esa luz para correr más.",
	"No la insultes cuando ya la tienes encima.",
	"Si caes en un hueco pierdes ventaja: salta desde el poste.",
	"Cuando el suelo se enciende, algo va a caer ahí.",
	"Si Pompón se detiene a escupir, deslízate.",
]

var sim := Sim.new()
var modo := Modo.ENTRADA
var inp := {"salta": false, "agacha": false, "sena": false, "corre": false}
var letra: Font
var entrada: Entrada

var _resto := 0.0
var _temblor := 0.0
var _mira := 0.0
var _cam_y := 0.0
var _furia_hasta := -1.0
var _pausa_golpe := 0.0
var _sube := 0.0                # altura de Pompón al trepar
var _t := 0.0
var _fin_t := 0.0
var _pulso := 0.0
var _fase := 0.0
var _talla := Vector2.ONE       # se estira al saltar y se aplasta al caer
var _ojos: Dictionary
var _cintas: Array = []         # [Line2D, puntos, largo, sube]
var _estela: Line2D

var mapa: Mapa
var fondo: Paisaje
var frente: Array[Capa] = []
var camara := Camera2D.new()
var killa: Figura
var pompon: Figura
var globo := Node2D.new()
var tablero: Tablero
var panel: Panel
var _cielo: ColorRect
var _marco: ColorRect
var _destello: ColorRect
var _rotulo: TextureRect
var _tono := CanvasModulate.new()
var _clima := CPUParticles2D.new()
var _luz_killa: Sprite2D
var _panza: Sprite2D
var _aura: Sprite2D
var _ojo: Sprite2D
var _baba: Sprite2D
var _sombra_killa: Sprite2D
var _sombra_pompon: Sprite2D
var _sonidos := {}
var _musica := AudioStreamPlayer.new()
var _interfaz := CanvasLayer.new()


func _ready() -> void:
	Juego.leer()
	mapa = load("res://escenas/mapa%d.tscn" % (Juego.nivel + 1)).instantiate()
	_leer_mapa()
	_armar_mundo()
	_armar_personajes()
	_armar_interfaz()
	_armar_sonido()
	entrada = Entrada.new(self)
	add_child(entrada)
	move_child(entrada, _sombra_pompon.get_index())
	entrada.avanzar(0.0)
	_ver(0.0)
	Juego.telon(self, true)


# ---------- armado ----------

func _leer_mapa() -> void:
	sim.largo = mapa.largo
	sim.v_base = mapa.velocidad
	sim.acecho = mapa.acecho
	sim.escupidas = Array(mapa.escupidas)
	for o: Obstaculo in mapa.get_node("Obstaculos").get_children():
		var q := o.datos()
		q.orden = sim.obs.size()
		sim.obs.append(q)
	sim.obs.sort_custom(func(a, b): return a.x < b.x if a.x != b.x else a.orden < b.orden)
	for m: Lucero in mapa.get_node("Luceros").get_children():
		sim.mazorcas.append({"x": m.position.x, "y": -m.position.y, "nodo": m})


func _armar_mundo() -> void:
	var m := Juego.MUNDOS[Juego.nivel]
	var atras := CanvasLayer.new()
	atras.layer = -10
	_cielo = Juego.cielo()
	atras.add_child(_cielo)
	add_child(atras)
	add_child(_tono)
	fondo = Paisaje.new()
	add_child(fondo)
	fondo.armar(Array(mapa.zonas), mapa.largo)
	# suelo: tramos entre huecos, partidos para que solo se dibuje lo visible
	var a := -900.0
	var izq := false
	for o in sim.obs + [{"k": "hueco", "x": mapa.largo + 2400.0, "w": 0.0}]:
		if o.k != "hueco":
			continue
		var x := a
		while x < o.x:
			var b := minf(o.x, x + 1200.0)
			add_child(Suelo.new(x, b, izq and x == a, b == o.x))
			x = b
		if o.w > 0.0:
			add_child(_abismo(o.x, o.w))
		a = o.x + o.w
		izq = true
	add_child(mapa)
	camara.zoom = Vector2.ONE * 1.6
	add_child(camara)
	# primer plano desenfocado
	var capa := Capa.new(1.35, 3900.0)
	capa.z_index = 30
	for k in 4:
		var s := Sprite2D.new()
		s.texture = load("res://arte/frente/%s.png" % m.frente[k % 3])
		s.modulate = Color(Color(m.oscuro).darkened(0.35), 0.96)
		s.centered = false
		s.scale = Vector2.ONE * [2.1, 1.7, 2.0, 1.8][k]
		s.offset = Vector2(0, -s.texture.get_height())
		s.position = Vector2(280.0 + k * 930.0, s.texture.get_height() * s.scale.y + 14.0)      # nunca tapa el camino
		capa.add_child(s)
	add_child(capa)
	frente.append(capa)
	_armar_clima(m.clima)


func _abismo(x: float, w: float) -> Node2D:
	var p := Polygon2D.new()
	p.polygon = [Vector2(x, 0), Vector2(x + w, 0), Vector2(x + w, 160), Vector2(x, 160)]
	var c := Juego.color("oscuro").darkened(0.5)
	p.vertex_colors = [Color(c, 0.25), Color(c, 0.25), c, c]
	var h := Juego.halo(Juego.color("niebla"), 128.0, 0.35)
	h.position = Vector2(x + w / 2.0, 120)
	h.scale = Vector2(maxf(0.8, w / 210.0), 0.45)
	p.add_child(h)
	return p


func _armar_clima(cual: String) -> void:
	var p := _clima
	p.texture = Juego.suave()
	p.local_coords = false
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(900, 330)
	p.amount = 46
	p.lifetime = 5.0
	p.preprocess = 5.0
	p.spread = 180.0
	p.gravity = Vector2.ZERO
	p.initial_velocity_min = 6.0
	p.initial_velocity_max = 26.0
	p.scale_amount_min = 0.03
	p.scale_amount_max = 0.08
	p.z_index = 20
	var tono := Color("d8ff9a")
	match cual:
		"luciernagas":
			p.material = Juego.suma()
		"pavesas":
			p.material = Juego.suma()
			tono = Color("ffab5a")
			p.gravity = Vector2(-14, -10)
		"nieve":
			tono = Color.WHITE
			p.amount = 110
			p.gravity = Vector2(-26, 22)
			p.initial_velocity_max = 60.0
			p.scale_amount_max = 0.06
		"petalos":
			tono = Color("ffc2a8")
			p.gravity = Vector2(-20, 12)
			p.texture = null
			p.scale_amount_min = 3.0
			p.scale_amount_max = 6.5
			p.angular_velocity_max = 160.0
	var g := Gradient.new()
	g.offsets = [0.0, 0.2, 0.5, 0.8, 1.0]
	g.colors = [Color(tono, 0), Color(tono, 0.9), Color(tono, 0.35), Color(tono, 0.9), Color(tono, 0)]
	p.color_ramp = g
	add_child(p)


func _armar_personajes() -> void:
	var tinte := Juego.color("tinte")
	var borde := Juego.color("borde")
	_sombra_pompon = _sombra()
	_sombra_killa = _sombra()
	_aura = Juego.halo(TemaUI.PRIMARY, 240.0, 0.16)
	add_child(_aura)
	pompon = Figura.new("pompon", PIE_POMPON, 1.6)
	pompon.material.set_shader_parameter("tinte", Color.WHITE)
	pompon.material.set_shader_parameter("borde", borde)
	pompon.material.set_shader_parameter("filo", 0.18)
	add_child(pompon)
	_panza = Juego.halo(TemaUI.PRIMARY, 100.0, 0.25)
	add_child(_panza)
	_ojo = Juego.halo(TemaUI.DANGER, 24.0, 0.85)
	add_child(_ojo)
	_ojos = load("res://arte/ojos.json").data
	_baba = Juego.halo(Color.WHITE, 46.0, 1.0)
	_baba.self_modulate = TemaUI.DANGER
	_baba.add_child(_bolita())
	add_child(_baba)

	_luz_killa = Juego.halo(TemaUI.PRIMARY, 145.0, 0.24)
	add_child(_luz_killa)
	_estela = Line2D.new()
	_estela.width = 42.0
	_estela.material = Juego.suma()
	var ancho := Curve.new()
	ancho.add_point(Vector2(0, 0.0))
	ancho.add_point(Vector2(1, 1.0))
	_estela.width_curve = ancho
	var g := Gradient.new()
	g.colors = [Color(TemaUI.PRIMARY, 0.0), Color(TemaUI.PRIMARY_SOFT, 0.42)]
	_estela.gradient = g
	add_child(_estela)
	killa = Figura.new("killa", Vector2(115, 165), 2.0)
	killa.material.set_shader_parameter("tinte", Color.WHITE)
	killa.material.set_shader_parameter("borde", borde)
	killa.material.set_shader_parameter("filo", 0.16)
	add_child(killa)
	globo.draw.connect(_pintar_globo)
	globo.z_index = 25
	add_child(globo)


func _sombra() -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = Juego.suave()
	s.modulate = Color(0, 0, 0.05, 0.7)
	add_child(s)
	return s


func _bolita() -> Node2D:
	var b := Node2D.new()
	b.draw.connect(func() -> void:
		b.draw_circle(Vector2.ZERO, 34.0, Color("5a0a24"))
		b.draw_circle(Vector2(4, -6), 24.0, TemaUI.DANGER)
		b.draw_circle(Vector2(9, -12), 9.0, Color("ffd6e4")))
	b.material = CanvasItemMaterial.new()
	return b


func _pintar_globo() -> void:
	var q := PackedVector2Array()
	for k in 28:
		q.append(Vector2.from_angle(k / 28.0 * TAU) * Vector2(56, 25))
	globo.draw_colored_polygon([Vector2(16, 18), Vector2(48, 44), Vector2(36, 14)], TemaUI.BG)
	globo.draw_colored_polygon(q, TemaUI.BG)
	q.append(q[0])
	globo.draw_polyline(q, TemaUI.PRIMARY, 3.0, true)
	globo.draw_string(letra, Vector2(-50, 10), "#@!%&", HORIZONTAL_ALIGNMENT_CENTER, 100, 30, TemaUI.DANGER)


func _armar_interfaz() -> void:
	var tema := Juego.tema()
	letra = tema.default_font
	var medio := CanvasLayer.new()
	medio.layer = 5
	_marco = ColorRect.new()
	_marco.set_anchors_preset(Control.PRESET_FULL_RECT)
	_marco.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_marco.material = ShaderMaterial.new()
	_marco.material.shader = preload("res://sombras/marco.gdshader")
	_marco.material.set_shader_parameter("tono", TemaUI.BG_DEEP)
	medio.add_child(_marco)
	_destello = ColorRect.new()
	_destello.set_anchors_preset(Control.PRESET_FULL_RECT)
	_destello.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_destello.color = Color(TemaUI.DANGER, 0.0)
	medio.add_child(_destello)
	add_child(medio)
	_interfaz.layer = 10
	_interfaz.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_interfaz)
	tablero = Tablero.new()
	tablero.theme = tema
	tablero.sim = sim
	tablero.process_mode = Node.PROCESS_MODE_PAUSABLE
	_interfaz.add_child(tablero)
	_rotulo = _letrero("n3", Rect2(660, 150, 600, 230))
	_interfaz.add_child(_rotulo)
	var titulo := VBoxContainer.new()
	titulo.name = "Titulo"
	titulo.theme = tema
	titulo.size = Vector2(900, 150)
	titulo.position = Vector2(510, 890)
	var nombre := _letrero("nivel%d" % (Juego.nivel + 1), Rect2())
	nombre.custom_minimum_size = Vector2(900, 74)
	titulo.add_child(nombre)
	var frase := Label.new()
	frase.text = Juego.MUNDOS[Juego.nivel].frase
	frase.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	frase.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.7))
	titulo.add_child(frase)
	_interfaz.add_child(titulo)
	panel = Panel.new()
	panel.theme = tema
	panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	var velo := StyleBoxFlat.new()
	velo.bg_color = Color(0.03, 0.035, 0.07, 0.74)
	panel.add_theme_stylebox_override("panel", velo)
	panel.hide()
	_interfaz.add_child(panel)
	if Juego.nivel == 0:
		var vistas := {}
		for o in sim.obs:
			if PISTAS.has(o.k) and not vistas.has(o.k):
				vistas[o.k] = true
				_pista(PISTAS[o.k], Vector2(o.x + (30.0 if o.k != "puente" else o.w * 0.72), -maxf(o.y1, 40.0) - 74.0))
		_pista("→  corre con la luz que juntas", Vector2(sim.mazorcas[1].x + 60.0, -170))
		_pista("←  hazle una grosería: da luz, pero se acerca", Vector2(sim.mazorcas[4].x + 900.0, -250))


func _letrero(nombre: String, donde: Rect2) -> TextureRect:
	var r := TextureRect.new()
	r.texture = load("res://arte/letras/%s.png" % nombre)
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.position = donde.position
	r.size = donde.size
	r.pivot_offset = donde.size / 2.0
	return r


func _pista(texto: String, p: Vector2) -> void:
	var l := Label.new()
	l.text = texto
	l.theme = panel.theme
	l.add_theme_font_size_override("font_size", 26)
	l.add_theme_color_override("font_outline_color", Juego.color("oscuro"))
	l.add_theme_constant_override("outline_size", 12)
	l.size = Vector2(560, 34)
	l.position = p - Vector2(280, 0)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mapa.add_child(l)


func _armar_sonido() -> void:
	for f in ResourceLoader.list_directory("res://sonido"):
		var n: String = f.get_basename()
		if n.begins_with("musica") or n.ends_with(".wav"):
			continue
		var s := AudioStreamPlayer.new()
		s.stream = load("res://sonido/%s.wav" % n)
		s.max_polyphony = 3
		add_child(s)
		_sonidos[n] = s
	_musica.stream = load("res://sonido/musica.wav")
	_musica.volume_db = -7.0
	_musica.pitch_scale = [1.0, 1.06, 0.95, 1.03, 1.12][Juego.nivel]
	add_child(_musica)
	_musica.play()


# ---------- entrada de teclas ----------

func _unhandled_input(e: InputEvent) -> void:
	if e.is_action_pressed("saltar"):
		inp.salta = true
	elif e.is_action_pressed("abajo"):
		inp.agacha = true
	elif e.is_action_pressed("groseria"):
		inp.sena = true
	elif e.is_action_pressed("silencio"):
		AudioServer.set_bus_mute(0, not AudioServer.is_bus_mute(0))
	elif e.is_action_pressed("pausa") and modo != Modo.FIN:
		pausar(true)
		get_viewport().set_input_as_handled()
	if e.is_action("correr"):
		inp.corre = e.is_pressed()


func _notification(que: int) -> void:
	if que == NOTIFICATION_APPLICATION_FOCUS_OUT:
		inp.corre = false


func _process(d: float) -> void:
	d = minf(d, 0.05)
	_t += d
	match modo:
		Modo.ENTRADA:
			if entrada.avanzar(d):
				_arrancar()
		Modo.JUEGO:
			_pausa_golpe -= d
			if _pausa_golpe <= 0.0:
				_resto += d
				while _resto >= Sim.PASO and sim.fin == "":
					_resto -= Sim.PASO
					antes_de_paso.emit()
					sim.paso(inp)
					for ev in sim.eventos:
						_efecto(ev)
					sim.eventos.clear()
				if sim.fin != "":
					_terminar()
		Modo.FIN:
			_fin_t += d
	_ver(d)


func _arrancar() -> void:
	modo = Modo.JUEGO
	inp.salta = false
	inp.agacha = false
	inp.sena = false
	rotulo("corre")
	sonar("corre")
	var c := create_tween().set_parallel()
	c.tween_property(_rotulo, "modulate:a", 0.0, 0.5).set_delay(0.45)
	c.tween_property(_interfaz.get_node("Titulo"), "modulate:a", 0.0, 0.5)


func rotulo(nombre: String) -> void:
	_rotulo.texture = load("res://arte/letras/%s.png" % nombre)
	_rotulo.scale = Vector2.ONE * 1.6
	create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT).tween_property(_rotulo, "scale", Vector2.ONE, 0.3)


# ---------- lo que se ve ----------

func _ver(d: float) -> void:
	var suaviza := func(r: float) -> float: return 1.0 - exp(-d * r)
	sim.dy *= exp(-d * 20.0)
	sim.arrastre *= exp(-d * 7.0)
	_mira = lerpf(_mira, 46.0 if sim.corre and modo == Modo.JUEGO else 0.0, suaviza.call(3.0))
	_cam_y = lerpf(_cam_y, maxf(0.0, sim.y - 90.0) * 0.42, suaviza.call(2.5 if sim.aire else 5.0))
	_temblor = maxf(0.0, _temblor - d * 1.8)
	_pulso = maxf(0.0, _pulso - d * 1.4)
	var luna := float(sim.juntadas) / maxf(1.0, sim.mazorcas.size())
	_fase = lerpf(_fase, 0.10 + 0.90 * luna, suaviza.call(3.0))
	camara.position = Vector2(sim.x - sim.arrastre + 80.0 - _mira, ALTO_CAM - _cam_y)
	camara.offset = Vector2(sin(_t * 71.0) * 15.0, sin(_t * 97.0) * 11.0) * _temblor * _temblor
	fondo.seguir(camara.position)
	for c in frente:
		c.seguir(camara.position)
	_clima.position = camara.position + Vector2(260, 0)
	var m: ShaderMaterial = _cielo.material
	m.set_shader_parameter("fase", _fase)
	m.set_shader_parameter("pulso", _pulso)
	m.set_shader_parameter("corre", sim.x * 0.00002)
	m.set_shader_parameter("luna", _luna())
	_marco.material.set_shader_parameter("peligro", clampf(remap(sim.ventaja, 235.0, 140.0, 0.0, 1.0), 0.0, 1.0) if modo != Modo.ENTRADA else 0.0)
	# el primer tercio es el más oscuro y el último el más claro y cálido
	_tono.color = Color(0.90, 0.92, 1.0).lerp(Color(1.06, 1.02, 1.0), clampf(sim.x / sim.largo, 0.0, 1.0))
	for o in sim.obs:
		if o.x > sim.x + 1400.0:
			break
		if o.k in ["torito", "condor", "roca"] and o.x > sim.x - 900.0:
			o.nodo.mover(sim, o)
	_ver_killa(d)
	_ver_pompon(d)


## La luna sube un poco mientras avanza el nivel.
func _luna() -> Vector2:
	return Juego.MUNDOS[Juego.nivel].luna + Vector2(0.0, 0.05 * (1.0 - clampf(sim.x / sim.largo, 0.0, 1.0)))


func _ver_killa(d: float) -> void:
	var anim := "corre"
	var pos := Vector2(sim.x - sim.arrastre, -sim.y + sim.dy)
	var gira := false
	var giro := 0.0
	var cuadro := int(floorf(pos.x / PISADA * float(killa.cuadros("corre"))))
	if modo == Modo.ENTRADA:
		pos = entrada.k_pos
		anim = entrada.k_anim
		gira = entrada.k_gira
		giro = entrada.k_giro
		if entrada.k_ritmo < 0.0:                      # avance fijo dentro de la animación
			cuadro = mini(int(-entrada.k_ritmo * killa.cuadros(anim)), killa.cuadros(anim) - 1)
		elif entrada.k_ritmo > 0.0:
			cuadro = int(_t * minf(entrada.k_ritmo, 8.0))
		else:
			cuadro = int(floorf(pos.x / PISADA * float(killa.cuadros(anim))))
	elif modo == Modo.FIN and sim.fin == "gana":
		pos.x += minf(_fin_t * sim.v_base, 330.0)
		if _fin_t * sim.v_base > 330.0:
			anim = "celebra"
			cuadro = int(_t * 6.0)
			gira = true
		else:
			cuadro = int(pos.x / PISADA * float(killa.cuadros("corre")))
	elif modo == Modo.FIN:
		anim = "atrapada"
		cuadro = mini(killa.cuadros(anim) - 1, int(_fin_t * 8.0))
	elif sim.tropiezo > 0.0:
		anim = "tropieza"
		cuadro = clampi(int((0.6 - sim.tropiezo) / 0.3 * killa.cuadros(anim)), 0, killa.cuadros(anim) - 1)
	elif sim.barrida > 0.0:
		anim = "barre"
		cuadro = clampi(int((Sim.BARRIDA - sim.barrida) / Sim.BARRIDA * killa.cuadros(anim)), 0, killa.cuadros(anim) - 1)
	elif sim.aire and sim.rebota:
		anim = "gira"
		cuadro = clampi(int(remap(sim.vy, 1150.0, -850.0, 0.0, float(killa.cuadros(anim) - 1))), 0, killa.cuadros(anim) - 1)
	elif sim.aire:
		anim = "salta"
		cuadro = clampi(int(remap(sim.vy, Sim.SALTO, -Sim.SALTO, 0.0, float(killa.cuadros(anim) - 1))), 0, killa.cuadros(anim) - 1)
	elif sim.sena > 0.0:
		anim = "sena"
		cuadro = 0
	elif sim.enredada:
		anim = "enreda"
		cuadro = int(floorf(pos.x / PISADA * float(killa.cuadros(anim))))
	elif sim.corre:
		anim = "veloz"
		cuadro = int(floorf(pos.x / PISADA * float(killa.cuadros(anim)) * 1.15))
	killa.poner(anim, cuadro)
	_talla = _talla.lerp(Vector2.ONE, 1.0 - exp(-d * 13.0))
	killa.scale = Vector2(-0.5 if gira else 0.5, 0.5) * _talla
	killa.rotation = giro
	killa.position = pos
	killa.modulate.a = 0.4 if sim.inmune > 0.0 and sim.tropiezo == 0.0 and int(_t * 16.0) % 2 == 0 else 1.0

	# luz propia: crece con la energía
	var cintura := pos + Vector2(0, -26 if anim == "barre" else -52)
	var brillo := sim.energia / 100.0
	_luz_killa.position = cintura
	_luz_killa.scale = Vector2.ONE * (0.75 + brillo * 1.15 + 0.03 * sin(_t * 7.0) + _pulso * 0.5)
	_luz_killa.modulate.a = 0.20 + brillo * 0.32 + (0.15 if sim.corre else 0.0)
	_estela.add_point(cintura)
	while _estela.get_point_count() > (18 if sim.corre else 5):
		_estela.remove_point(0)
	_estela.modulate.a = lerpf(_estela.modulate.a, 1.0 if sim.corre else 0.0, 1.0 - exp(-d * 8.0))
	for q in _cintas:
		_ondear(q, cintura + Vector2(12 if gira else -10, 2), d, anim == "gira")

	var piso := _piso(pos.x, sim.y + 2.0)
	var lejos := clampf(1.0 - (-pos.y - piso) / 330.0, 0.25, 1.0)
	_sombra_killa.position = Vector2(pos.x, -piso + 1.0)
	_sombra_killa.scale = Vector2(0.36, 0.055) * lejos
	_sombra_killa.visible = not _en_hueco(pos.x)

	var insulta := sim.sena > 0.0 or modo == Modo.ENTRADA and anim == "insulta"
	globo.visible = insulta
	if insulta:
		globo.position = pos + Vector2(-66, -142 + sin(_t * 26.0) * 2.0)
		globo.scale = Vector2.ONE * (minf(1.0, (1.0 - sim.sena / Sim.SENA) * 7.0) if sim.sena > 0.0 else 1.0)


## Tela con peso: cada punto sigue al anterior y el viento la levanta.
func _ondear(q: Array, desde: Vector2, d: float, esconde: bool) -> void:
	var p: PackedVector2Array = q[1]
	if p.is_empty() or p[0].distance_to(desde) > 200.0:
		p.resize(7)
		for i in 7:
			p[i] = desde - Vector2(i * q[2], 0)
	p[0] = desde
	for i in range(1, 7):
		p[i] += Vector2(-55.0, -(q[3] + sin(_t * 11.0 - i * 1.1 + q[3]) * 260.0) * -1.0) * d
		var v := p[i] - p[i - 1]
		if v.length() > q[2]:
			p[i] = p[i - 1] + v.normalized() * q[2]
	q[1] = p
	q[0].points = p
	q[0].visible = not esconde


func _piso(x: float, hasta: float) -> float:
	var piso := 0.0
	for o in sim.obs:
		if o.x > x:
			break
		if o.act in ["solid", "top"] and x < o.x + o.w and o.y1 <= hasta:
			piso = maxf(piso, o.y1)
	return piso


func _en_hueco(x: float) -> bool:
	for o in sim.obs:
		if o.x > x:
			break
		if o.k == "hueco" and x < o.x + o.w:
			return true
	return false


func ojo_pompon(p: Vector2, anim: String, cuadro: int) -> Vector2:
	var e: Array = _ojos["%s_%02d" % [anim, posmod(cuadro, pompon.cuadros(anim))]]
	return p + Vector2(e[0], e[1]) - PIE_POMPON


func _ver_pompon(d: float) -> void:
	var pos := Vector2(sim.x - sim.arrastre - sim.ventaja, 0)
	var furiosa: bool = sim.sena > 0.0 or sim.t < _furia_hasta or not sim.escupe.is_empty() and sim.escupe.espera > 0.0
	var anim := "furia" if furiosa else "corre"
	var cuadro := int(floorf(fposmod(pos.x / GALOPE, 1.0) * float(pompon.cuadros(anim))))
	var salto := 0.0
	pompon.visible = true
	if modo == Modo.ENTRADA:
		pos = entrada.p_pos
		anim = entrada.p_anim
		cuadro = int(floorf(fposmod(pos.x / GALOPE, 1.0) * float(pompon.cuadros(anim)))) if anim == "corre" else 0
		pompon.visible = not entrada.p_oculta
	elif modo == Modo.FIN and sim.fin == "pierde":
		pos.x += minf(_fin_t * 260.0, 20.0)
		anim = "muerde"
		cuadro = int(_t * 6.0)
	elif modo == Modo.FIN:
		var frena := minf(_fin_t, 0.6)
		pos.x += sim.v_base * (frena - frena * frena / 1.2)
		if _fin_t > 0.6:
			anim = "mira"
		cuadro = int(floorf(fposmod(pos.x / GALOPE, 1.0) * float(pompon.cuadros(anim))))
	else:
		var piso := 0.0
		for o in sim.obs:
			if o.x > pos.x + 140.0:
				break
			if o.k in ["bloque", "pilar"] and pos.x + 90.0 > o.x and pos.x - 60.0 < o.x + o.w:
				piso = maxf(piso, o.y1)
			if o.k == "hueco" and pos.x + 90.0 > o.x and pos.x - 90.0 < o.x + o.w:       # cruza de un salto
				salto = maxf(salto, sin(_u(pos.x, o.x - 90.0, o.x + o.w + 90.0) * PI) * minf(190.0, 60.0 + o.w * 0.35))
		_sube = lerpf(_sube, piso if salto == 0.0 else 0.0, 1.0 - exp(-d * 7.0))
		if salto > 14.0:
			anim = "salta"
	if modo != Modo.ENTRADA:
		pos.y = -maxf(_sube, salto)
	pompon.poner(anim, cuadro)
	pompon.position = pos
	var oculta := not pompon.visible
	var duerme := anim == "duerme"
	_sombra_pompon.visible = not oculta and salto < 14.0
	_sombra_pompon.position = Vector2(pos.x - 10.0, pos.y + 3.0)
	_sombra_pompon.scale = Vector2(1.45, 0.11)
	var late := 0.5 + 0.5 * sin(_t * (2.2 if duerme else 6.0))
	_aura.visible = not oculta
	_aura.position = pos + Vector2(-20, -120)
	_panza.visible = not oculta
	_panza.position = pos + Vector2(-22, -112)
	_panza.modulate.a = 0.40 + 0.18 * late
	_ojo.visible = not oculta and not duerme
	_ojo.position = ojo_pompon(pos, anim, cuadro)
	_ojo.scale = Vector2.ONE * (0.34 if furiosa or anim in ["mira", "muerde"] else 0.22) * (0.9 + 0.2 * late)
	# escupitajo: se carga en la boca y luego vuela a la altura de la cabeza de Killa
	_baba.visible = not sim.escupe.is_empty() and sim.escupe.d > -700.0
	if _baba.visible:
		var carga: float = 1.0 - sim.escupe.espera / 0.8 if sim.escupe.espera > 0.0 else 1.0
		_baba.position = _ojo.position + Vector2(44, 14) if sim.escupe.espera > 0.0 else Vector2(sim.x - sim.escupe.d, -72.0)
		_baba.scale = Vector2.ONE * 0.42 * carga
		_baba.rotation = _t * 6.0


static func _u(v: float, a: float, b: float) -> float:
	return clampf((v - a) / (b - a), 0.0, 1.0)


# ---------- efectos ----------

func _efecto(ev: String) -> void:
	var pies := Vector2(sim.x, -sim.y)
	match ev:
		"salto":
			_talla = Vector2(0.78, 1.22)
			polvo(pies, 7)
			sonar("salto")
		"cae":
			_talla = Vector2(1.2, 0.8)
			polvo(pies, 6)
			sonar("cae")
		"barrida":
			polvo(pies + Vector2(16, 0), 12)
			sonar("barrida")
		"golpe", "salpica":
			_temblor = 0.75
			_pausa_golpe = 0.07
			_flash(TemaUI.DANGER, 0.28)
			estallar(pies + Vector2(10, -50), [Color.WHITE, TemaUI.PRIMARY, TemaUI.DANGER], 18, 340.0)
			sonar("golpe")
		"caida":
			_temblor = 0.8
			_flash(TemaUI.DANGER, 0.30)
			polvo(pies, 14)
			sonar("caida")
		"enreda":
			estallar(pies + Vector2(0, -20), [TemaUI.BOOST, Juego.color("hoja"), Color("0c2a30")], 14, 220.0)
			sonar("hojas")
		"tambor", "toldo":
			_talla = Vector2(0.7, 1.3)
			_flash(TemaUI.BOOST, 0.16)
			estallar(pies, [TemaUI.BOOST, TemaUI.PRIMARY, Color.WHITE], 18, 360.0)
			_grito("IMPULSO", TemaUI.BOOST, 44)
			sonar("tambor")
			for o in sim.obs:
				if o.get("toque", -1.0) == sim.t:
					o.nodo.rebotar()
		"mazorca":
			sonar("lucero")
			for m in sim.mazorcas:
				if m.get("lista", false) and not m.get("vista", false):
					m.vista = true
					m.nodo.hide()
					estallar(m.nodo.position, [Color.WHITE, TemaUI.GOLD, TemaUI.PRIMARY], 12, 230.0)
					_a_la_luna(m.nodo.position)
		"aplasta":
			for o in sim.obs:
				if o.get("roto", false) and not o.get("visto", false):
					o.visto = true
					o.nodo.romper()
					var tonos := [TemaUI.DANGER, Color("3a0c22"), TemaUI.PRIMARY] if o.act == "hurt" else [TemaUI.BOOST, Juego.color("hoja"), Juego.color("oscuro")]
					estallar(Vector2(o.x + o.w / 2.0, -o.y0 - 20), tonos, 16, 360.0)
			_temblor = maxf(_temblor, 0.3)
			sonar("aplasta")
		"sena":
			_furia_hasta = sim.t + 1.3
			sonar("groseria")
		"sena_fin":
			_temblor = maxf(_temblor, 0.45)
			_pulso = 0.4
			_flash(TemaUI.SECONDARY, 0.16)
			estallar(pies + Vector2(0, -50), [Color.WHITE, TemaUI.SECONDARY, TemaUI.PRIMARY], 16, 280.0)
			_grito("BURLA +35", TemaUI.SECONDARY_SOFT, 44)
			sonar("furia")
		"aviso":
			sonar("aviso")
			_grito("↓  ¡AGÁCHATE!", TemaUI.DANGER_SOFT, 54)
		"escupe":
			sonar("escupe")


func _flash(tono: Color, alfa := 0.25) -> void:
	if not _destello:
		return
	_destello.color = Color(tono, alfa)
	var tw := _destello.create_tween()
	tw.tween_property(_destello, "color:a", 0.0, 0.22)


func _grito(texto: String, tono := TemaUI.PRIMARY_SOFT, talla := 52) -> void:
	var l := Label.new()
	l.text = texto
	l.theme = panel.theme
	l.add_theme_font_size_override("font_size", talla)
	l.add_theme_color_override("font_color", tono)
	l.add_theme_color_override("font_outline_color", TemaUI.BG_DEEP)
	l.add_theme_constant_override("outline_size", 10)
	l.position = Vector2(560, 450)
	l.size = Vector2(800, 74)
	l.pivot_offset = l.size / 2.0
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.scale = Vector2.ONE * 0.72
	_interfaz.add_child(l)
	var c := l.create_tween().set_parallel()
	c.tween_property(l, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	c.tween_property(l, "position:y", 412.0, 0.95).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	c.tween_property(l, "modulate:a", 0.0, 0.35).set_delay(0.65)
	c.chain().tween_callback(l.queue_free)


## El pedazo recogido vuela hasta la luna del cielo.
func _a_la_luna(p: Vector2) -> void:
	var h := Juego.halo(Juego.LUNA, 60.0, 1.0)
	var a := (p - camara.position) * 1.6 + Vector2(960, 540)
	h.position = a
	_interfaz.add_child(h)
	_interfaz.move_child(h, 0)
	var c := h.create_tween()
	c.tween_method(func(u: float) -> void:
		var b := _luna() * Vector2(1920, 1080)
		h.position = a.lerp(b, u) + Vector2(0, -260.0 * u * (1.0 - u))
		h.scale = Vector2.ONE * lerpf(0.55, 0.2, u), 0.0, 1.0, 0.7).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
	c.tween_callback(func() -> void:
		_pulso = 0.6
		h.queue_free())


func temblar(f: float) -> void:
	_temblor = maxf(_temblor, f)


func sonar(n: String) -> void:
	var s: AudioStreamPlayer = _sonidos[n]
	s.pitch_scale = randf_range(0.95, 1.05)
	s.play()


func polvo(p: Vector2, n: int) -> void:
	var c := Juego.color("niebla").lerp(Color.WHITE, 0.3)
	_soltar(p, [Color(c, 0.7), Color(c.darkened(0.2), 0.7)], n, 95.0, Juego.suave(), 0.14, -30.0)


func estallar(p: Vector2, colores: Array, n: int, fuerza: float) -> void:
	_soltar(p, colores, n, fuerza, null, 7.0, 700.0)


func _soltar(p: Vector2, colores: Array, n: int, fuerza: float, tex: Texture2D, talla: float, peso: float) -> void:
	var q := CPUParticles2D.new()
	var tonos := Gradient.new()
	tonos.offsets = PackedFloat32Array(range(colores.size()).map(func(i): return float(i) / maxi(1, colores.size() - 1)))
	tonos.colors = PackedColorArray(colores)
	var apaga := Curve.new()
	apaga.add_point(Vector2(0, 1))
	apaga.add_point(Vector2(1, 0))
	q.texture = tex
	q.color_initial_ramp = tonos
	q.scale_amount_curve = apaga
	q.scale_amount_min = talla * 0.6
	q.scale_amount_max = talla * 1.4
	q.amount = n
	q.lifetime = 0.6
	q.one_shot = true
	q.explosiveness = 0.95
	q.direction = Vector2(0.2, -1)
	q.spread = 75.0
	q.initial_velocity_min = fuerza * 0.4
	q.initial_velocity_max = fuerza
	q.angular_velocity_max = 400.0
	q.gravity = Vector2(0, peso)
	q.position = p
	q.z_index = 15
	q.finished.connect(q.queue_free)
	add_child(q)
	q.emitting = true


# ---------- pausa y final (tarjetas Cyberpunk Neón) ----------

func pausar(si: bool) -> void:
	get_tree().paused = si
	if si:
		_panel(
			"pausa",
			"↑ / Espacio: saltar   ·   ↓: deslizar / bajar\n→: acelerar (gasta luz)   ·   ←: burla (+35 luz)",
			[["Reanudar", pausar.bind(false)], ["Reiniciar", _reiniciar], ["Menú", _al_menu]],
			-1,
			TemaUI.SECTORES[Juego.nivel] + " · PAUSA",
			TemaUI.PRIMARY
		)
	else:
		panel.hide()


func _terminar() -> void:
	modo = Modo.FIN
	var gano := sim.fin == "gana"
	sonar("gana" if gano else "pierde")
	create_tween().tween_property(_musica, "volume_db", -34.0, 1.4)
	var parte := float(sim.juntadas) / maxf(1.0, sim.mazorcas.size())
	if gano:
		Juego.ganar(sim.golpes, parte)
		_pulso = 1.2
	else:
		_temblor = 1.0
	await get_tree().create_timer(1.6).timeout
	var pct := int(round(parte * 100.0))
	if gano:
		var texto := "Sector «%s» completado." % Juego.MUNDOS[Juego.nivel].nombre
		if Juego.nivel == 4:
			texto = "La luna volvió a su sitio. Pompón, por fin, puede dormir."
		var botones := [["Menú", _al_menu], ["Repetir", _reiniciar]]
		if Juego.nivel < 4:
			botones.push_front(["Siguiente sector", _siguiente])
		_panel(
			"entero" if parte >= 1.0 else "gano",
			texto,
			botones,
			Juego.cuantas(sim.golpes),
			TemaUI.SECTORES[Juego.nivel] + " · TRANSMISIÓN COMPLETA",
			TemaUI.GOLD,
			[["GOLPES", str(sim.golpes)], ["LUNA", "%d/%d" % [sim.juntadas, sim.mazorcas.size()]], ["RECOLECTADO", "%d%%" % pct]]
		)
	else:
		var avance := int(round(clampf(sim.x / sim.largo, 0.0, 1.0) * 100.0))
		_panel(
			"perdio",
			CONSEJOS[Juego.nivel],
			[["Reintentar", _reiniciar], ["Menú", _al_menu]],
			-1,
			TemaUI.SECTORES[Juego.nivel] + " · SEÑAL INTERCEPTADA",
			TemaUI.DANGER,
			[["AVANCE", "%d%%" % avance], ["LUNA", "%d/%d" % [sim.juntadas, sim.mazorcas.size()]], ["GOLPES", str(sim.golpes)]]
		)


func _panel(cabeza: String, texto: String, botones: Array, estrellas := -1, insignia := "", acento := TemaUI.PRIMARY, metricas: Array = []) -> void:
	for h in panel.get_children():
		panel.remove_child(h)
		h.queue_free()
	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	panel.add_child(centro)

	var tarjeta := PanelContainer.new()
	tarjeta.custom_minimum_size = Vector2(960, 0)
	tarjeta.add_theme_stylebox_override("panel", TemaUI.estilo_tarjeta(acento))
	centro.add_child(tarjeta)

	var caja := VBoxContainer.new()
	caja.alignment = BoxContainer.ALIGNMENT_CENTER
	caja.add_theme_constant_override("separation", 26)
	tarjeta.add_child(caja)

	if insignia != "":
		var wrap := CenterContainer.new()
		var chip := PanelContainer.new()
		chip.add_theme_stylebox_override("panel", TemaUI.estilo_chip(Color(acento, 0.55), Color(acento, 0.10)))
		var lbl := Label.new()
		lbl.text = insignia
		lbl.add_theme_font_size_override("font_size", 20)
		lbl.add_theme_color_override("font_color", acento)
		chip.add_child(lbl)
		wrap.add_child(chip)
		caja.add_child(wrap)

	var t := _letrero(cabeza, Rect2())
	t.custom_minimum_size = Vector2(840, 112)
	t.modulate = Color.WHITE if acento == TemaUI.PRIMARY else acento.lerp(Color.WHITE, 0.35)
	caja.add_child(t)

	if estrellas >= 0:
		var fila := Control.new()
		fila.custom_minimum_size = Vector2(840, 82)
		fila.draw.connect(func() -> void:
			for k in 3:
				var c := Vector2(fila.size.x / 2.0 + (k - 1) * 102.0, 41.0)
				if k < estrellas:
					fila.draw_texture_rect(Juego.suave(), Rect2(c - Vector2(54, 54), Vector2(108, 108)), false, Color(TemaUI.GOLD, 0.35))
				Tablero.estrella(fila, c, 36, TemaUI.GOLD if k < estrellas else Color(1, 1, 1, 0.14)))
		caja.add_child(fila)

	if not metricas.is_empty():
		var fila_m := HBoxContainer.new()
		fila_m.alignment = BoxContainer.ALIGNMENT_CENTER
		fila_m.add_theme_constant_override("separation", 18)
		for m in metricas:
			var card := PanelContainer.new()
			card.custom_minimum_size = Vector2(210, 0)
			card.add_theme_stylebox_override("panel", TemaUI.estilo_chip(Color(acento, 0.28), Color(0.04, 0.05, 0.10, 0.85)))
			var v := VBoxContainer.new()
			v.add_theme_constant_override("separation", 4)
			var k_lbl := Label.new()
			k_lbl.text = m[0]
			k_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			k_lbl.add_theme_font_size_override("font_size", 17)
			k_lbl.add_theme_color_override("font_color", TemaUI.TEXT_MUTED)
			var v_lbl := Label.new()
			v_lbl.text = m[1]
			v_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			v_lbl.add_theme_font_size_override("font_size", 32)
			v_lbl.add_theme_color_override("font_color", TemaUI.PRIMARY_SOFT)
			v.add_child(k_lbl)
			v.add_child(v_lbl)
			card.add_child(v)
			fila_m.add_child(card)
		caja.add_child(fila_m)

	var l := Label.new()
	l.text = texto
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.add_theme_font_size_override("font_size", 26)
	l.add_theme_color_override("font_color", TemaUI.TEXT_MUTED)
	l.add_theme_constant_override("line_spacing", 10)
	caja.add_child(l)

	var linea := HBoxContainer.new()
	linea.alignment = BoxContainer.ALIGNMENT_CENTER
	linea.add_theme_constant_override("separation", 22)
	caja.add_child(linea)
	for i in botones.size():
		var b: Array = botones[i]
		var x := Button.new()
		x.text = b[0]
		x.pressed.connect(b[1])
		if i == 0:
			TemaUI.boton_primario(x, acento)
		TemaUI.animar_boton(x)
		linea.add_child(x)

	panel.show()
	panel.modulate.a = 0.0
	tarjeta.scale = Vector2.ONE * 0.94
	tarjeta.pivot_offset = tarjeta.size / 2.0
	var tw := panel.create_tween().set_parallel().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(panel, "modulate:a", 1.0, 0.22)
	tw.tween_property(tarjeta, "scale", Vector2.ONE, 0.26)
	(linea.get_child(0) as Button).grab_focus()


func _reiniciar() -> void:
	Juego.ir(self, "res://escenas/nivel.tscn")


func _siguiente() -> void:
	Juego.nivel += 1
	_reiniciar()


func _al_menu() -> void:
	Juego.ir(self, "res://escenas/menu.tscn")
