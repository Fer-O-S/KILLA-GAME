class_name Juego
extends RefCounted
## Datos compartidos: qué nivel se juega, cómo se ve cada mundo (Cyberpunk Neón) y el progreso guardado.

const ARCHIVO := "user://killa.cfg"

## cielo: de arriba al horizonte. borde: luz cálida sobre los filos. hitos: una gran silueta por tercio del nivel.
const MUNDOS: Array[Dictionary] = [
	{
		"nombre": "Los andenes", "frase": "Pompón duerme con la luna en la panza. Killa ya le quitó un pedazo.",
		"cielo": ["2c6a98", "6bb4c8", "f2daa4", "f7ba7e"], "niebla": "e2c692", "oscuro": "20282c", "borde": "fff0bd", "luz": "fff6d6",
		"piedra": "98846c", "hoja": "4f8e48", "tinte": "ffffff", "suelo": "pasto", "clima": "luciernagas",
		"hitos": ["andenes", "huaca", "portada"], "medio": ["arbol_0", "casa_0", "muralla_0", "arbol_1"], "cerca": ["arbol_1", "agave_0", "muralla_1", "casa_1", "agave_1"],
		"frente": ["agave", "helecho", "arbol"], "luna": Vector2(0.74, 0.25), "radio": 0.135, "estrellas": 0.15,
	},
	{
		"nombre": "Mercado dormido", "frase": "Todos sueñan. Que no los despierte el derrumbe.",
		"cielo": ["5c8ab8", "c4d2d6", "fce0a8", "f4a66a"], "niebla": "eab882", "oscuro": "321e24", "borde": "fff2c0", "luz": "fff5d8",
		"piedra": "ae7e64", "hoja": "6c8646", "tinte": "ffffff", "suelo": "losa", "clima": "pavesas",
		"hitos": ["pueblo", "cupula", "huaca"], "medio": ["casa_0", "farol_0", "casa_1", "puesto_0"], "cerca": ["casa_1", "farol_0", "puesto_0", "vasijas_0", "estandarte_0", "farol_0"],
		"frente": ["estandarte", "columna", "agave"], "luna": Vector2(0.70, 0.23), "radio": 0.12, "estrellas": 0.10,
	},
	{
		"nombre": "Puente de niebla", "frase": "Abajo no hay suelo. Solo un río que nadie ha visto.",
		"cielo": ["1a5c70", "48968e", "a2d6b0", "f0f4c8"], "niebla": "b4d8b4", "oscuro": "122c2e", "borde": "eaffc6", "luz": "f4ffe0",
		"piedra": "5c7c70", "hoja": "388c56", "tinte": "ffffff", "suelo": "pasto", "clima": "luciernagas",
		"hitos": ["penon", "puenteviejo", "cascada"], "medio": ["helecho_0", "arbol_0", "columna_0", "arbol_1"], "cerca": ["helecho_1", "columna_1", "arbol_0", "helecho_0", "arbol_1"],
		"frente": ["helecho", "arbol", "columna"], "luna": Vector2(0.66, 0.26), "radio": 0.15, "estrellas": 0.15,
	},
	{
		"nombre": "Nevado", "frase": "Donde la noche tiene colores y Pompón rueda cuesta abajo.",
		"cielo": ["224486", "567ec0", "b4d2f4", "ffe8de"], "niebla": "ccd8f0", "oscuro": "1c2648", "borde": "ffffff", "luz": "fff9f2",
		"piedra": "7486be", "hoja": "648cb8", "tinte": "ffffff", "suelo": "nieve", "clima": "nieve", "aurora": 0.45, "estrellas": 0.35,
		"hitos": ["glaciar", "arcohielo", "huaca"], "medio": ["hielo_0", "apacheta_0", "hielo_1", "columna_0"], "cerca": ["hielo_1", "apacheta_1", "estandarte_0", "hielo_0"],
		"frente": ["hielo", "estandarte", "hielo"], "luna": Vector2(0.76, 0.22), "radio": 0.105,
	},
	{
		"nombre": "El alba", "frase": "Hay que devolver la luna antes de que salga el sol.",
		"cielo": ["1c1848", "5a2c74", "c84a68", "f7a05a"], "niebla": "c8686c", "oscuro": "1a122e", "borde": "ffd478", "luz": "fff0c4",
		"piedra": "825672", "hoja": "5a766e", "tinte": "fff5e8", "suelo": "losa", "clima": "petalos", "alba": 1.0, "estrellas": 0.55,
		"hitos": ["pueblo", "inti", "portada"], "medio": ["casa_1", "farol_0", "estandarte_0", "columna_1"], "cerca": ["farol_0", "estandarte_0", "casa_0", "puesto_0", "columna_0", "farol_0"],
		"frente": ["estandarte", "agave", "columna"], "luna": Vector2(0.56, 0.21), "radio": 0.115,
	},
]
const BRASA := TemaUI.DANGER        ## todo lo que daña (#FF2A5F)
const LUNA := TemaUI.PRIMARY        ## energía y coleccionables (#00F0FF)
const IMPULSO := TemaUI.BOOST       ## plataformas de impulso (#00F5B8)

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
	return TemaUI.crear_tema()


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
	c.tween_property(m, "shader_parameter/abierto", 1.0 if abre else 0.0, 0.45)
	c.tween_callback(capa.queue_free if abre else luego)


static func ir(nodo: Node, escena: String) -> void:
	telon(nodo, false, func() -> void:
		nodo.get_tree().paused = false
		nodo.get_tree().change_scene_to_file(escena))
