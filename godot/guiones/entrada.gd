class_name Entrada
extends Node2D
## Tres segundos de cuenta y una escena distinta por mundo.
## Los dos llegan a su sitio a la velocidad del nivel, así la carrera empieza sin salto de imagen.
## Coordenadas de escena: x de pantalla (0 a 1200) y altura desde el suelo.

const DURA := 3.0
const PISADA := 225.0

var n: Nivel
var q := 0.0
var k_pos := Vector2.ZERO
var k_anim := "quieta"
var k_ritmo := 10.0
var k_gira := false
var k_giro := 0.0
var p_pos := Vector2.ZERO
var p_anim := "quieta"
var p_oculta := false

var _hecho := {}
var _tick := 0
var _corre := false             ## Killa ya corre
var _quieta := false            ## Pompón todavía no arranca
var _casa: Obstaculo
var _mascara: Sprite2D
var _hoyo: Polygon2D


func _init(nivel: Nivel) -> void:
	n = nivel


func _ready() -> void:
	if Juego.nivel == 1:
		_casa = Obstaculo.new()
		_casa.tipo = "techo"
		_casa.position = _e(20, 0)
		_casa.ancho = 330.0
		_casa.alto = 196.0
		add_child(_casa)
		_hoyo = Polygon2D.new()
		_hoyo.polygon = [_e(120, 0), _e(108, 70), _e(134, 96), _e(126, 140), _e(182, 152), _e(222, 140), _e(268, 148), _e(276, 92), _e(296, 64), _e(280, 0)]
		_hoyo.color = Juego.color("oscuro").darkened(0.6)
		_hoyo.hide()
		add_child(_hoyo)
	elif Juego.nivel == 4:
		_mascara = Sprite2D.new()
		_mascara.texture = preload("res://arte/piezas/mascara.png")
		_mascara.scale = Vector2.ONE * 0.5
		_mascara.z_index = 5
		add_child(_mascara)


## Devuelve true cuando termina la cuenta.
func avanzar(d: float) -> bool:
	q = minf(DURA, q + d)
	if q >= DURA:
		return true
	if q >= _tick:
		n.rotulo("n%d" % (3 - _tick))
		n.sonar("cuenta")
		_tick += 1
	k_giro = 0.0
	k_ritmo = 10.0
	p_oculta = false
	call(["_andenes", "_mercado", "_puente", "_nevado", "_alba"][Juego.nivel])
	queue_redraw()
	return false


static func _e(x: float, y: float) -> Vector2:
	return Vector2(x - 520.0, -y)


static func _tramo(v: float, a: float, b: float) -> float:
	return clampf((v - a) / (b - a), 0.0, 1.0)


func _una(clave: String) -> bool:
	if _hecho.has(clave):
		return false
	_hecho[clave] = true
	return true


## me, ella: a cuántos px de su sitio esperan.
func _llegada(me: float, ella: float) -> void:
	var d := n.sim.v_base * (DURA - q)
	k_pos = Vector2(-minf(me, d), 0)
	p_pos = Vector2(-n.sim.ventaja - minf(ella, d), 0)
	_corre = d <= me
	_quieta = d > ella
	k_gira = false
	p_anim = "quieta" if _quieta else "corre"


func _pose(anim: String, ritmo: float, gira := false) -> void:
	k_anim = anim
	k_ritmo = ritmo
	k_gira = gira


func _listos() -> void:
	if _corre:
		_pose("corre", 0.0)
	else:
		_pose("lista", 8.0)


# ---------- Los andenes: la despierta de una pedrada ----------

func _andenes() -> void:
	_llegada(150, 110)
	if _quieta:
		p_anim = "duerme" if q < 1.88 else "mira"
	if q < 1.2:
		_pose("saluda", 24.0, true)
		k_pos.y = -absf(sin(q * 8.0)) * 12.0
	elif q < 1.85:
		_pose("insulta", 32.0, true)
	elif q < 2.3:
		_pose("miedo", 26.0, true)
	else:
		_listos()
	if q > 1.4 and _una("tira"):
		n.sonar("salto")
	if q > 1.85 and _una("dale"):
		n.estallar(_e(268, 225), [Color("efe4d0"), Color("a99a8d")], 14, 260.0)
		n.temblar(0.6)
		n.sonar("golpe")
		n.sonar("furia")


# ---------- Mercado: baila en el techo y Pompón sale por la pared ----------

func _mercado() -> void:
	_llegada(135, 900)
	p_oculta = q < 2.45
	if q < 1.45:
		k_pos = _e(268, 196)
		_pose("baila" if q < 0.95 else "miedo", 28.0, q >= 0.95)
		if q > 0.95:
			n.temblar(0.3)
			if _una("cruje"):
				n.sonar("aplasta")
	elif q < 2.1:
		var u := _tramo(q, 1.45, 2.1)
		k_pos = _e(lerpf(268, 385, u), lerpf(196, 0, u * u) + 260.0 * u * (1.0 - u))
		k_anim = "gira"
		k_ritmo = -u
		if _una("salta"):
			n.sonar("salto")
	else:
		if _una("cae"):
			n.polvo(_e(385, 0), 10)
			n.sonar("cae")
		_listos()
	if q > 2.45 and _una("rompe"):
		_hoyo.show()
		n.estallar(_e(250, 90), [Juego.color("piedra"), Juego.color("oscuro"), Color("ffb04a")], 34, 520.0)
		n.polvo(_e(230, 40), 22)
		n.temblar(1.0)
		n.sonar("aplasta")
		n.sonar("furia")


# ---------- Puente: llega colgada de una liana ----------

func _angulo() -> float:
	if q < 0.3:
		return -1.0
	if q < 1.6:
		return -cos(_tramo(q, 0.3, 1.6) * 2.42)
	return 0.75 * cos((q - 1.6) * 3.0) * exp(-(q - 1.6))


func _puente() -> void:
	_llegada(120, 900)
	var a := _angulo()
	if q < 1.6:
		k_pos = _e(52 + 470 * sin(a), 516 - 470 * cos(a))
		_pose("cuelga", 6.0)
		k_giro = -a * 0.5
		if q > 0.35 and _una("vuela"):
			n.sonar("barrida")
	elif q < 2.05:
		var u := _tramo(q, 1.6, 2.05)
		k_pos = _e(lerpf(364, 400, u), 163.0 * (1.0 - u * u))
		k_anim = "salta"
		k_ritmo = -lerpf(0.55, 0.95, u)
	else:
		if _una("cae"):
			n.polvo(_e(400, 0), 12)
			n.temblar(0.5)
			n.sonar("cae")
		if q < 2.5:
			_pose("miedo", 26.0, true)
			if _una("ruge"):
				n.sonar("furia")
		else:
			_listos()


# ---------- Nevado: baja en trineo de pantalón y Pompón rueda hecha bola ----------

static func _ladera(x: float) -> float:
	return 230.0 * pow(clampf(1.0 - x / 330.0, 0.0, 1.5), 1.6)


func _nevado() -> void:
	_llegada(180, 900)
	p_oculta = q < 2.85
	if q < 1.5:
		var x := lerpf(-90, 340, 1.0 - pow(1.0 - _tramo(q, 0.25, 1.5), 1.7))
		k_pos = _e(x, _ladera(x))
		k_anim = "barre"
		k_ritmo = -0.99
		k_giro = atan2(_ladera(x) - _ladera(x + 10.0), 10.0) * 0.8
		if q > 0.3 and int(q * 20.0) != int((q - 0.02) * 20.0):
			n.polvo(k_pos, 2)
		if q > 0.3 and _una("baja"):
			n.sonar("barrida")
	elif q < 2.35:
		_pose("quieta" if q < 1.75 else "miedo", 26.0 if q >= 1.75 else 10.0, true)
	else:
		_listos()
	if q > 1.75 and q < 2.85:
		n.temblar(0.55)
	if q > 2.85 and _una("rompe"):
		n.estallar(_e(150, 130), [Color.WHITE, Color("c9dcff"), Color("9fb8ec")], 44, 560.0)
		n.polvo(_e(140, 60), 20)
		n.temblar(1.0)
		n.sonar("aplasta")
		n.sonar("furia")
	if not p_oculta:
		p_pos.y = -_ladera(p_pos.x + 520.0) * (1.0 - _tramo(q, 2.87, 3.0))


# ---------- El alba: baila con alguien disfrazado de sol ----------

func _alba() -> void:
	_llegada(150, 110)
	if q < 1.8:
		_pose("baila", 28.0, q > 0.8)
		p_pos.y = -absf(sin(q * 11.0)) * 9.0
		if int(q * 3.5) != int((q - 0.02) * 3.5):
			n.sonar("tambor")
	elif q < 2.3:
		_pose("miedo", 26.0, true)
	else:
		_listos()
	if q > 1.95 and _quieta:
		p_anim = "mira"
	if q > 1.95 and _una("susto"):
		n.temblar(0.6)
		n.sonar("furia")
	var cara := n.ojo_pompon(p_pos, "quieta", 0)
	if q < 1.8:
		_mascara.position = cara
		_mascara.rotation = sin(q * 11.0) * 0.12
	else:
		var u := q - 1.8
		_mascara.position = Vector2(cara.x + minf(u, 0.55) * 90.0, minf(-20.0, cara.y - 90.0 * u + 1300.0 * u * u))
		_mascara.rotation = minf(u, 0.55) * 5.0


# ---------- utilería ----------

func _draw() -> void:
	var oscuro := Juego.color("oscuro")
	var borde := Juego.color("borde")
	match Juego.nivel:
		0:
			if q > 1.5 and q < 1.85:
				var u := _tramo(q, 1.5, 1.85)
				draw_circle(_e(lerpf(345, 268, u), lerpf(80, 225, u)), 7.0, borde)
			if q < 1.8:
				for k in 3:
					var u := fposmod(q * 0.6 + k / 3.0, 1.0)
					draw_string(n.letra, _e(290 + u * 60, 250 + u * 90), "Z", HORIZONTAL_ALIGNMENT_LEFT, -1, int(18 + u * 26), Color(borde, sin(u * PI)))
		2:
			var a := _angulo()
			var fin := _e(60 + 470 * sin(a), 620 - 470 * cos(a))
			var soga := PackedVector2Array()
			for i in 19:
				var u := i / 18.0
				var recta := _e(60, 620).lerp(fin, u)
				soga.append(recta + Vector2(-a * 26.0 * sin(u * PI), 0))
			soga.append(fin + Vector2(-a * 20.0, 50))
			draw_polyline(soga, oscuro, 11.0, true)
			draw_polyline(soga, Juego.color("hoja"), 4.0, true)
			for i in range(2, 18, 2):
				draw_circle(soga[i] + Vector2(6, 0), 6.0, Juego.color("hoja").lerp(oscuro, 0.3))
		3:
			var v := PackedVector2Array([_e(330, 0), _e(-620, 0)])
			for x in range(-620, 331, 10):
				v.append(_e(x, _ladera(maxf(x, -165.0))))
			var tonos := PackedColorArray([oscuro, oscuro])
			for i in v.size() - 2:
				tonos.append(borde.lerp(Juego.color("piedra"), 0.25))
			draw_polygon(v, tonos)
			draw_polyline(v.slice(2), Color.WHITE, 4.0, true)
			if q > 1.6 and q < 2.85:
				var x := 133.0 - 340.0 * (2.85 - q)
				var c := _e(x, _ladera(x) + 95.0)
				draw_circle(c, 108.0, oscuro)
				draw_circle(c, 105.0, Color("a9bdec"))
				draw_circle(c + Vector2(14, -14), 88.0, Color("f4f8ff"))
				for i in 6:
					var g := q * 7.0 + i * 1.05
					draw_arc(c + Vector2.from_angle(g) * 58.0, 20.0, g, g + 2.0, 8, Color("a9bdec"), 5.0, true)
				for i in 2:
					draw_circle(c + Vector2.from_angle(q * 7.0 + i * 0.5) * 66.0, 7.0, Juego.BRASA)

