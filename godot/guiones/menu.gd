class_name Menu
extends Control
## Portada: Killa frente a la luna, Pompón al acecho y los cinco mundos como fases lunares.

var _t := 0.0
var _fondo: Node2D
var _paisaje: Paisaje
var _killa: Figura
var _pompon: Figura
var _ojo: Sprite2D
var _panza: Sprite2D
var _cielo: ColorRect
var _lunas: Array[Button] = []
var _titulo: Label
var _frase: Label
var _detalle: Label
var _musica := AudioStreamPlayer.new()


func _ready() -> void:
	Juego.leer()
	Juego.nivel = clampi(Juego.nivel, 0, Juego.abierto)
	theme = Juego.tema()
	set_anchors_preset(Control.PRESET_FULL_RECT)
	_armar_fondo()
	_armar_textos()
	_musica.stream = load("res://sonido/musica.wav")
	_musica.pitch_scale = 0.75
	_musica.volume_db = -12.0
	add_child(_musica)
	_musica.play()
	_lunas[Juego.nivel].grab_focus()
	Juego.telon(self, true)


func _armar_fondo() -> void:
	if _fondo:
		_fondo.queue_free()
		_cielo.queue_free()
	_cielo = Juego.cielo()
	var mat: ShaderMaterial = _cielo.material
	mat.set_shader_parameter("luna", Vector2(0.735, 0.40))
	mat.set_shader_parameter("radio", 0.30)
	mat.set_shader_parameter("fase", 0.16 + 0.84 * _total())
	add_child(_cielo)
	move_child(_cielo, 0)
	_fondo = Node2D.new()
	_fondo.scale = Vector2.ONE * 1.6
	_fondo.position = Vector2(960, 1000)
	add_child(_fondo)
	move_child(_fondo, 1)
	_paisaje = Paisaje.new()
	_fondo.add_child(_paisaje)
	_paisaje.armar([0.0, 5000.0, 10000.0], 15000.0, true)
	_fondo.add_child(Suelo.new(-700.0, 700.0, false, false))
	var panza_atras := Juego.halo(Color("8fb4ff"), 230.0, 0.3)
	panza_atras.position = Vector2(215, -110)
	_fondo.add_child(panza_atras)
	_pompon = Figura.new("pompon", Nivel.PIE_POMPON, 1.6)
	_pompon.position = Vector2(200, 0)
	_pompon.scale *= 1.12
	_pompon.material.set_shader_parameter("tinte", Juego.color("tinte").lerp(Color("5a4a90"), 0.62))
	_pompon.material.set_shader_parameter("borde", Juego.color("borde"))
	_pompon.poner("mira", 0)
	_fondo.add_child(_pompon)
	_panza = Juego.halo(Juego.LUNA, 105.0, 0.5)
	_panza.position = _pompon.position + Vector2(-24, -124)
	_fondo.add_child(_panza)
	_ojo = Juego.halo(Juego.BRASA, 42.0)
	var e: Array = load("res://arte/ojos.json").data["mira_00"]
	_ojo.position = _pompon.position + (Vector2(e[0], e[1]) - Nivel.PIE_POMPON) * 1.12
	_fondo.add_child(_ojo)
	var luz := Juego.halo(Juego.LUNA, 190.0, 0.4)
	luz.position = Vector2(505, -55)
	_fondo.add_child(luz)
	_killa = Figura.new("killa", Vector2(115, 165), 2.0)
	_killa.position = Vector2(505, 0)
	_killa.scale *= Vector2(-1.1, 1.1)
	_killa.material.set_shader_parameter("tinte", Juego.color("tinte").lerp(Color.WHITE, 0.62))
	_fondo.add_child(_killa)


func _total() -> float:
	var s := 0.0
	for v in Juego.luceros:
		s += v
	return s / 5.0


func _letra(nombre: String, donde: Rect2, tono := Color.WHITE) -> void:
	var r := TextureRect.new()
	r.texture = load("res://arte/letras/%s.png" % nombre)
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	r.position = donde.position
	r.size = donde.size
	r.modulate = tono
	add_child(r)


func _armar_textos() -> void:
	var marco := ColorRect.new()
	marco.set_anchors_preset(Control.PRESET_FULL_RECT)
	marco.mouse_filter = Control.MOUSE_FILTER_IGNORE
	marco.material = ShaderMaterial.new()
	marco.material.shader = preload("res://sombras/marco.gdshader")
	add_child(marco)
	var velo := TextureRect.new()                  # sombra bajo los textos
	var g := Gradient.new()
	g.colors = [Color(0.01, 0.02, 0.08, 0.72), Color(0.01, 0.02, 0.08, 0.0)]
	velo.texture = GradientTexture2D.new()
	velo.texture.gradient = g
	velo.size = Vector2(1050, 1080)
	velo.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	velo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(velo)
	_letra("killa", Rect2(140, 96, 700, 205))
	_letra("luna", Rect2(146, 330, 540, 90), Color("ffe9a8"))
	_titulo = _texto(Rect2(142, 456, 700, 60), 44)
	_frase = _texto(Rect2(142, 512, 640, 100), 28)
	_frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_detalle = _texto(Rect2(142, 850, 760, 40), 24)
	_detalle.modulate.a = 0.75
	for i in 5:
		var b := Button.new()
		b.position = Vector2(142 + i * 128, 660)
		b.size = Vector2(108, 108)
		b.disabled = i > Juego.abierto
		b.tooltip_text = Juego.MUNDOS[i].nombre
		b.pressed.connect(_jugar.bind(i))
		b.focus_entered.connect(_elegir.bind(i))
		b.mouse_entered.connect(func() -> void:
			if not b.disabled:
				b.grab_focus())
		b.focus_mode = Control.FOCUS_NONE if b.disabled else Control.FOCUS_ALL
		b.draw.connect(func() -> void:
			var c := b.size / 2.0
			if b.disabled:
				b.draw_circle(c, 32, Color(0.05, 0.07, 0.18, 0.7), true, -1.0, true)
				b.draw_arc(c, 32, 0, TAU, 40, Color(1, 1, 1, 0.2), 2.0, true)
			else:
				Tablero.luna(b, c, 32, maxf(0.06, Juego.luceros[i]))
				for k in 3:
					Tablero.estrella(b, c + Vector2((k - 1) * 26, 74), 10, Color("ffe9a8") if k < Juego.estrellas[i] else Color(1, 1, 1, 0.18)))
		add_child(b)
		_lunas.append(b)


func _texto(r: Rect2, talla: int) -> Label:
	var l := Label.new()
	l.position = r.position
	l.size = r.size
	l.add_theme_font_size_override("font_size", talla)
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.7))
	add_child(l)
	return l


func _elegir(i: int) -> void:
	if i != Juego.nivel:
		Juego.nivel = i
		_armar_fondo()
	_titulo.text = Juego.MUNDOS[i].nombre
	_frase.text = Juego.MUNDOS[i].frase
	_detalle.text = "← →  elegir mundo        Enter  correr        M  silencio        Esc  salir"


func _jugar(i: int) -> void:
	Juego.nivel = i
	Juego.ir(self, "res://escenas/nivel.tscn")


func _unhandled_input(e: InputEvent) -> void:
	if e.is_action_pressed("silencio"):
		AudioServer.set_bus_mute(0, not AudioServer.is_bus_mute(0))
	elif e.is_action_pressed("ui_cancel") and not OS.has_feature("web"):
		get_tree().quit()


func _process(d: float) -> void:
	_t += d
	_paisaje.seguir(Vector2(600.0 + _t * 26.0, -202.5))
	_paisaje.position.x = -600.0 - _t * 26.0
	_killa.poner("quieta", int(_t * 10.0))
	var late := 0.5 + 0.5 * sin(_t * 2.4)
	_ojo.scale = Vector2.ONE * (0.24 + 0.05 * late)
	_ojo.visible = fposmod(_t, 4.6) > 0.14
	_panza.modulate.a = 0.36 + 0.22 * late
	_cielo.material.set_shader_parameter("corre", _t * 0.0012)
