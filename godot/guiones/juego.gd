class_name Juego
extends RefCounted
## Datos compartidos: qué nivel se juega, cómo se ve cada mundo y el progreso guardado.

const ARCHIVO := "user://killa.cfg"

## cielo: de arriba al horizonte. borde: luz de luna sobre los filos. hitos: una gran silueta por tercio del nivel.
const MUNDOS: Array[Dictionary] = [
	{
		"nombre": "Los andenes", "frase": "Pompón duerme con la luna en la panza. Killa ya le quitó un pedazo.",
		"cielo": ["070b26", "16245c", "3a5a9c", "8fb6d8"], "niebla": "7fa6cf", "oscuro": "0c1230", "borde": "cfe4ff", "luz": "dfeaff",
		"piedra": "7f92c8", "hoja": "6fb0a8", "tinte": "a9b6ea", "suelo": "pasto", "clima": "luciernagas",
		"hitos": ["andenes", "huaca", "portada"], "medio": ["arbol_0", "casa_0", "muralla_0", "arbol_1"], "cerca": ["arbol_1", "agave_0", "muralla_1", "casa_1", "agave_1"],
		"frente": ["agave", "helecho", "arbol"], "luna": Vector2(0.74, 0.25), "radio": 0.135,
	},
	{
		"nombre": "Mercado dormido", "frase": "Todos sueñan. Que no los despierte el derrumbe.",
		"cielo": ["150725", "47155a", "a8346f", "ff9a62"], "niebla": "d9647c", "oscuro": "1d0a2b", "borde": "ffd2a8", "luz": "ffe6cf",
		"piedra": "b87a9e", "hoja": "8a8f8a", "tinte": "d3aed0", "suelo": "losa", "clima": "pavesas",
		"hitos": ["pueblo", "cupula", "huaca"], "medio": ["casa_0", "farol_0", "casa_1", "puesto_0"], "cerca": ["casa_1", "farol_0", "puesto_0", "vasijas_0", "estandarte_0", "farol_0"],
		"frente": ["estandarte", "columna", "agave"], "luna": Vector2(0.70, 0.23), "radio": 0.12,
	},
	{
		"nombre": "Puente de niebla", "frase": "Abajo no hay suelo. Solo un río que nadie ha visto.",
		"cielo": ["03141a", "08383f", "1f7a72", "a5e3bd"], "niebla": "7fd0b4", "oscuro": "04191d", "borde": "d6ffe2", "luz": "e2ffee",
		"piedra": "6fae9f", "hoja": "7fd08a", "tinte": "9fd0c0", "suelo": "pasto", "clima": "luciernagas",
		"hitos": ["penon", "puenteviejo", "cascada"], "medio": ["helecho_0", "arbol_0", "columna_0", "arbol_1"], "cerca": ["helecho_1", "columna_1", "arbol_0", "helecho_0", "arbol_1"],
		"frente": ["helecho", "arbol", "columna"], "luna": Vector2(0.66, 0.26), "radio": 0.15,
	},
	{
		"nombre": "Nevado", "frase": "Donde la noche tiene colores y Pompón rueda cuesta abajo.",
		"cielo": ["040825", "101f5e", "3f63bd", "c3def8"], "niebla": "a9c8f2", "oscuro": "0c1440", "borde": "ffffff", "luz": "eef5ff",
		"piedra": "9db4ee", "hoja": "9fc0ea", "tinte": "b4c6f6", "suelo": "nieve", "clima": "nieve", "aurora": 1.0,
		"hitos": ["glaciar", "arcohielo", "huaca"], "medio": ["hielo_0", "apacheta_0", "hielo_1", "columna_0"], "cerca": ["hielo_1", "apacheta_1", "estandarte_0", "hielo_0"],
		"frente": ["hielo", "estandarte", "hielo"], "luna": Vector2(0.76, 0.22), "radio": 0.105,
	},
	{
		"nombre": "El alba", "frase": "Hay que devolver la luna antes de que salga el sol.",
		"cielo": ["1a0f45", "6a2a86", "f0647a", "ffd58a"], "niebla": "ff9f80", "oscuro": "260d3a", "borde": "ffe9b0", "luz": "fff2d6",
		"piedra": "c78aa8", "hoja": "b58a8a", "tinte": "e6bcc8", "suelo": "losa", "clima": "petalos", "alba": 1.0, "estrellas": 0.45,
		"hitos": ["pueblo", "inti", "portada"], "medio": ["casa_1", "farol_0", "estandarte_0", "columna_1"], "cerca": ["farol_0", "estandarte_0", "casa_0", "puesto_0", "columna_0", "farol_0"],
		"frente": ["estandarte", "agave", "columna"], "luna": Vector2(0.56, 0.21), "radio": 0.115,
	},
]
const BRASA := Color("ff4a1f")      ## todo lo que daña
const LUNA := Color("eaf4ff")       ## lo que se recoge
const IMPULSO := Color("35e6d2")    ## lo que impulsa

static var nivel := 0
static var abierto := 0                            ## último mundo desbloqueado
static var estrellas: Array = [0, 0, 0, 0, 0]
static var luceros: Array = [0.0, 0.0, 0.0, 0.0, 0.0]     ## mejor parte de luna recogida, de 0 a 1
static var _leido := false


static func color(clave: String) -> Color:
	return Color(MUNDOS[nivel][clave])


static func leer() -> void:
	if _leido:
		return
	_leido = true
	var c := ConfigFile.new()
	if c.load(ARCHIVO) == OK:
		abierto = clampi(int(c.get_value("juego", "abierto", 0)), 0, 4)
		for i in 5:
			estrellas[i] = clampi(int(c.get_value("estrellas", str(i), 0)), 0, 3)
			luceros[i] = clampf(float(c.get_value("luna", str(i), 0.0)), 0.0, 1.0)


static func ganar(golpes: int, parte: float) -> void:
	estrellas[nivel] = maxi(estrellas[nivel], cuantas(golpes))
	luceros[nivel] = maxf(luceros[nivel], parte)
	abierto = maxi(abierto, mini(nivel + 1, 4))
	var c := ConfigFile.new()
	c.set_value("juego", "abierto", abierto)
	for i in 5:
		c.set_value("estrellas", str(i), estrellas[i])
		c.set_value("luna", str(i), luceros[i])
	if c.save(ARCHIVO) != OK:
		push_warning("No se pudo guardar el progreso en %s" % ARCHIVO)


static func cuantas(golpes: int) -> int:
	return 3 if golpes == 0 else 2 if golpes <= 2 else 1


# ---------- piezas visuales compartidas ----------

static var _suave: Texture2D
static var _suma: CanvasItemMaterial


## Círculo difuso de 256 px.
static func suave() -> Texture2D:
	if not _suave:
		var g := Gradient.new()
		g.offsets = [0.0, 0.25, 0.55, 1.0]
		g.colors = [Color.WHITE, Color(1, 1, 1, 0.48), Color(1, 1, 1, 0.13), Color(1, 1, 1, 0)]
		_suave = GradientTexture2D.new()
		_suave.gradient = g
		_suave.width = 256
		_suave.height = 256
		_suave.fill = GradientTexture2D.FILL_RADIAL
		_suave.fill_from = Vector2(0.5, 0.5)
		_suave.fill_to = Vector2(1.0, 0.5)
	return _suave


static func suma() -> CanvasItemMaterial:
	if not _suma:
		_suma = CanvasItemMaterial.new()
		_suma.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return _suma


## Resplandor que suma luz a lo que tiene detrás.
static func halo(c: Color, radio: float, alfa := 1.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = suave()
	s.material = suma()
	s.modulate = Color(c, alfa)
	s.scale = Vector2.ONE * radio / 128.0
	return s


static func cielo() -> ColorRect:
	var r := ColorRect.new()
	r.set_anchors_preset(Control.PRESET_FULL_RECT)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = preload("res://sombras/cielo.gdshader")
	var w := MUNDOS[nivel]
	for i in 4:
		m.set_shader_parameter("c%d" % i, Color(w.cielo[i]))
	m.set_shader_parameter("luz", Color(w.luz))
	m.set_shader_parameter("luna", w.luna)
	m.set_shader_parameter("radio", w.radio)
	m.set_shader_parameter("aurora", w.get("aurora", 0.0))
	m.set_shader_parameter("alba", w.get("alba", 0.0))
	m.set_shader_parameter("estrellas", w.get("estrellas", 1.0))
	m.set_shader_parameter("ruido", preload("res://arte/ruido.png"))
	r.material = m
	return r


static func tema() -> Theme:
	var letra := SystemFont.new()
	letra.font_names = ["Bahnschrift", "Avenir Next", "Roboto", "Noto Sans"]
	letra.font_weight = 500
	var t := Theme.new()
	t.default_font = letra
	t.default_font_size = 34
	for estado in ["normal", "hover", "pressed", "focus", "disabled"]:
		var c := StyleBoxFlat.new()
		c.set_corner_radius_all(40)
		c.content_margin_left = 44
		c.content_margin_right = 44
		c.content_margin_top = 14
		c.content_margin_bottom = 14
		c.bg_color = {"normal": Color(1, 1, 1, 0.08), "hover": Color(1, 1, 1, 0.2), "pressed": Color(1, 1, 1, 0.32), "focus": Color(0, 0, 0, 0), "disabled": Color(1, 1, 1, 0.03)}[estado]
		c.set_border_width_all(3 if estado == "focus" else 2)
		c.border_color = Color(LUNA, 1.0 if estado == "focus" else 0.35)
		if estado == "focus":
			c.set_expand_margin_all(5)
			c.set_corner_radius_all(45)
		t.set_stylebox(estado, "Button", c)
	t.set_color("font_color", "Button", LUNA)
	t.set_color("font_focus_color", "Button", Color.WHITE)
	t.set_color("font_hover_color", "Button", Color.WHITE)
	t.set_color("font_color", "Label", LUNA)
	return t


## Abre (o cierra) el círculo de luz; al terminar de cerrar ejecuta "luego".
static func telon(nodo: Node, abre: bool, luego := Callable()) -> void:
	var capa := CanvasLayer.new()
	capa.layer = 50
	capa.process_mode = Node.PROCESS_MODE_ALWAYS
	var r := ColorRect.new()
	r.set_anchors_preset(Control.PRESET_FULL_RECT)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE if abre else Control.MOUSE_FILTER_STOP
	var m := ShaderMaterial.new()
	m.shader = preload("res://sombras/telon.gdshader")
	m.set_shader_parameter("abierto", 0.0 if abre else 1.0)
	r.material = m
	capa.add_child(r)
	nodo.add_child(capa)
	var c := capa.create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	c.tween_property(m, "shader_parameter/abierto", 1.0 if abre else 0.0, 0.55)
	c.tween_callback(capa.queue_free if abre else luego)


static func ir(nodo: Node, escena: String) -> void:
	telon(nodo, false, func() -> void:
		nodo.get_tree().paused = false
		nodo.get_tree().change_scene_to_file(escena))
