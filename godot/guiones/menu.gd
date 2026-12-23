class_name Menu
extends Control
## Portada Cyberpunk Neón: Killa frente a la luna holográfica, Pompón al acecho y selector de los cinco sectores.

var _t := 0.0
var _fondo: Node2D
var _paisaje: Paisaje
var _killa: Figura
var _pompon: Figura
var _ojo: Sprite2D
var _panza: Sprite2D
var _cielo: ColorRect
var _lunas: Array[Button] = []
var _sector: Label
var _titulo: Label
var _frase: Label
var _stats: Label
var _detalle: Label
var _tarjeta: PanelContainer
var _jugar_btn: Button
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
	_elegir(Juego.nivel)
	_lunas[Juego.nivel].grab_focus()
	TemaUI.animar_entrada(_tarjeta, 28.0, 0.36)
	Juego.telon(self, true)


func _armar_fondo() -> void:
	if _fondo:
		_fondo.queue_free()
		_cielo.queue_free()
	_cielo = Juego.cielo()
	var mat: ShaderMaterial = _cielo.material
	mat.set_shader_parameter("luna", Vector2(0.745, 0.39))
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
	var panza_atras := Juego.halo(TemaUI.SECONDARY, 240.0, 0.34)
	panza_atras.position = Vector2(215, -110)
	_fondo.add_child(panza_atras)
	_pompon = Figura.new("pompon", Nivel.PIE_POMPON, 1.6)
	_pompon.position = Vector2(200, 0)
	_pompon.scale *= 1.12
	_pompon.material.set_shader_parameter("tinte", Color.WHITE)
	_pompon.material.set_shader_parameter("borde", Juego.color("borde"))
	_pompon.material.set_shader_parameter("filo", 0.18)
	_pompon.poner("mira", 0)
	_fondo.add_child(_pompon)
	_panza = Juego.halo(TemaUI.PRIMARY, 110.0, 0.28)
	_panza.position = _pompon.position + Vector2(-24, -124)
	_fondo.add_child(_panza)
	_ojo = Juego.halo(TemaUI.DANGER, 30.0, 0.7)
	var e: Array = load("res://arte/ojos.json").data["mira_00"]
	_ojo.position = _pompon.position + (Vector2(e[0], e[1]) - Nivel.PIE_POMPON) * 1.12
	_fondo.add_child(_ojo)
	var luz := Juego.halo(TemaUI.PRIMARY, 180.0, 0.25)
	luz.position = Vector2(505, -55)
	_fondo.add_child(luz)
	_killa = Figura.new("killa", Vector2(115, 165), 2.0)
	_killa.position = Vector2(505, 0)
	_killa.scale *= Vector2(-1.1, 1.1)
	_killa.material.set_shader_parameter("tinte", Color.WHITE)
	_killa.material.set_shader_parameter("borde", TemaUI.PRIMARY_SOFT)
	_killa.material.set_shader_parameter("filo", 0.16)
	_fondo.add_child(_killa)


func _total() -> float:
	var s := 0.0
	for v in Juego.luceros:
		s += v
	return s / 5.0


func _estrellas_totales() -> int:
	var s := 0
	for v in Juego.estrellas:
		s += int(v)
	return s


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

	# Velo lateral oscuro para contraste limpio de la columna UI izquierda
	var velo := TextureRect.new()
	var g := Gradient.new()
	g.colors = [Color(0.03, 0.035, 0.07, 0.88), Color(0.03, 0.035, 0.07, 0.0)]
	velo.texture = GradientTexture2D.new()
	velo.texture.gradient = g
	velo.size = Vector2(1120, 1080)
	velo.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	velo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(velo)

	# Insignia superior de protocolo
	var chip := PanelContainer.new()
	chip.position = Vector2(124, 62)
	chip.add_theme_stylebox_override("panel", TemaUI.estilo_chip(Color(TemaUI.PRIMARY, 0.55)))
	var chip_lbl := Label.new()
	chip_lbl.text = "PROTOCOLO LUNAR  ·  ★ %d/15  ·  LUNA %d%%" % [_estrellas_totales(), int(round(_total() * 100.0))]
	chip_lbl.add_theme_font_size_override("font_size", 20)
	chip_lbl.add_theme_color_override("font_color", TemaUI.PRIMARY)
	chip.add_child(chip_lbl)
	add_child(chip)

	_letra("killa", Rect2(120, 118, 660, 185), Color.WHITE)
	_letra("luna", Rect2(126, 316, 500, 82), TemaUI.PRIMARY)

	# Tarjeta ciber con info del sector + selector de 5 lunas + botón CTA
	_tarjeta = PanelContainer.new()
	_tarjeta.position = Vector2(120, 424)
	_tarjeta.size = Vector2(760, 468)
	_tarjeta.add_theme_stylebox_override("panel", TemaUI.estilo_tarjeta(TemaUI.PRIMARY, TemaUI.SURFACE_GLASS))
	add_child(_tarjeta)

	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 14)
	_tarjeta.add_child(col)

	_sector = Label.new()
	_sector.add_theme_font_size_override("font_size", 19)
	_sector.add_theme_color_override("font_color", TemaUI.PRIMARY)
	col.add_child(_sector)

	_titulo = Label.new()
	_titulo.add_theme_font_size_override("font_size", 42)
	_titulo.add_theme_color_override("font_color", Color.WHITE)
	col.add_child(_titulo)

	_frase = Label.new()
	_frase.add_theme_font_size_override("font_size", 24)
	_frase.add_theme_color_override("font_color", TemaUI.TEXT_MUTED)
	_frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_frase.custom_minimum_size = Vector2(640, 66)
	col.add_child(_frase)

	# Fila de los 5 mundos como nodos lunares interactivos
	var fila_lunas := HBoxContainer.new()
	fila_lunas.add_theme_constant_override("separation", 18)
	col.add_child(fila_lunas)
	for i in 5:
		var b := Button.new()
		b.custom_minimum_size = Vector2(114, 122)
		b.disabled = i > Juego.abierto
		b.tooltip_text = Juego.MUNDOS[i].nombre
		b.pressed.connect(_jugar.bind(i))
		b.focus_entered.connect(_elegir.bind(i))
		b.mouse_entered.connect(func() -> void:
			if not b.disabled:
				b.grab_focus())
		b.focus_mode = Control.FOCUS_NONE if b.disabled else Control.FOCUS_ALL
		TemaUI.animar_boton(b)
		b.draw.connect(func() -> void:
			var c := Vector2(b.size.x / 2.0, 44.0)
			if b.disabled:
				b.draw_circle(c, 28, Color(0.05, 0.06, 0.14, 0.78), true, -1.0, true)
				b.draw_arc(c, 28, 0, TAU, 40, Color(TemaUI.TEXT_MUTED, 0.25), 2.0, true)
			else:
				var activo := i == Juego.nivel
				if activo:
					b.draw_arc(c, 34, 0, TAU, 48, Color(TemaUI.PRIMARY, 0.85), 2.5, true)
				Tablero.luna(b, c, 28, maxf(0.08, Juego.luceros[i]))
				for k in 3:
					var st_col := TemaUI.GOLD if k < Juego.estrellas[i] else Color(1, 1, 1, 0.16)
					Tablero.estrella(b, c + Vector2((k - 1) * 24, 52), 9, st_col))
		fila_lunas.add_child(b)
		_lunas.append(b)

	var pie := HBoxContainer.new()
	pie.add_theme_constant_override("separation", 20)
	col.add_child(pie)
	_stats = Label.new()
	_stats.add_theme_font_size_override("font_size", 21)
	_stats.add_theme_color_override("font_color", TemaUI.GOLD)
	_stats.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_stats.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	pie.add_child(_stats)

	_jugar_btn = Button.new()
	_jugar_btn.text = "INICIAR SECTOR →"
	_jugar_btn.pressed.connect(func() -> void: _jugar(Juego.nivel))
	TemaUI.boton_primario(_jugar_btn, TemaUI.PRIMARY)
	TemaUI.animar_boton(_jugar_btn)
	pie.add_child(_jugar_btn)

	# Barra inferior de atajos
	var bar := PanelContainer.new()
	bar.position = Vector2(120, 944)
	bar.add_theme_stylebox_override("panel", TemaUI.estilo_chip(Color(TemaUI.PRIMARY, 0.28), Color(0.04, 0.05, 0.10, 0.82)))
	_detalle = Label.new()
	_detalle.add_theme_font_size_override("font_size", 20)
	_detalle.add_theme_color_override("font_color", TemaUI.TEXT_MUTED)
	_detalle.text = "← →  Elegir sector     ·     Enter  Correr     ·     M  Silencio     ·     Esc  Salir"
	bar.add_child(_detalle)
	add_child(bar)


func _elegir(i: int) -> void:
	if i != Juego.nivel:
		Juego.nivel = i
		_armar_fondo()
	_sector.text = TemaUI.SECTORES[i]
	_titulo.text = Juego.MUNDOS[i].nombre.to_upper()
	_frase.text = Juego.MUNDOS[i].frase
	var pct := int(round(Juego.luceros[i] * 100.0))
	_stats.text = "★ %d/3   ·   LUNA %d%%" % [Juego.estrellas[i], pct]
	for b in _lunas:
		b.queue_redraw()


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
	_ojo.scale = Vector2.ONE * (0.26 + 0.06 * late)
	_ojo.visible = fposmod(_t, 4.6) > 0.14
	_panza.modulate.a = 0.36 + 0.24 * late
	_cielo.material.set_shader_parameter("corre", _t * 0.0012)
