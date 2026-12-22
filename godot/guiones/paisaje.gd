class_name Paisaje
extends Node2D
## Fondo del mundo: cordilleras, hitos, decorado y niebla, de lo más lejano a lo más cercano.

const ANCHO := 3600.0
const VISTA := 1200.0
const SILUETA := preload("res://sombras/silueta.gdshader")
const NIEBLA := preload("res://sombras/niebla.gdshader")

var _capas: Array[Capa] = []
var _nieblas: Array = []        # [nodo, factor, altura]
var _azar := RandomNumberGenerator.new()


## zonas: x donde empieza cada tercio; largo: fin del nivel.
func armar(zonas: Array, largo: float, portada := false) -> void:
	var m := Juego.MUNDOS[Juego.nivel]
	_azar.seed = 40 + Juego.nivel
	var niebla := Color(m.niebla)
	var oscuro := Color(m.oscuro)
	var lejos := Color(m.cielo[2]).lerp(niebla, 0.45)
	_sierra(0.04, lejos.lerp(oscuro, 0.18), niebla, 190, 200, 5, 0.55)
	var hitos := Capa.new(0.1, 1e7)
	_capas.append(hitos)
	add_child(hitos)
	for i in m.hitos.size():
		var fin: float = zonas[i + 1] if i + 1 < zonas.size() else largo
		var s := _adorno("hito_" + m.hitos[i], lejos.lerp(oscuro, 0.36), 0.95, 0.30, 0.45)
		s.position = Vector2((zonas[i] + fin) / 2.0 * 0.1 + VISTA * 0.42, -62)
		s.scale *= 0.84
		hitos.add_child(s)
	_banco(0.08, -330, 330, niebla, 0.55)
	_sierra(0.16, lejos.lerp(oscuro, 0.46), niebla, 95, 130, 7, 0.4)
	_banco(0.22, -250, 280, niebla, 0.55)
	var cerro := _sierra(0.3, lejos.lerp(oscuro, 0.66), niebla, 62, 55, 4, 0.3, true)
	_hilera(cerro, m.medio, 300.0, lejos.lerp(oscuro, 0.70), 0.85, 0.34, 1.0)
	_banco(0.42, -170, 230, niebla, 0.6)
	var loma := _sierra(0.6, lejos.lerp(oscuro, 0.86), niebla.lerp(oscuro, 0.45), 26, 26, 6, 0.35, true)
	if not portada:
		_hilera(loma, m.cerca, 420.0, lejos.lerp(oscuro, 0.86), 0.5, 0.55, 1.12)
	_banco(0.75, -110, 170, niebla.lerp(oscuro, 0.25), 0.5)


func seguir(centro: Vector2) -> void:
	for c in _capas:
		c.seguir(centro)
	for n in _nieblas:
		n[0].position = Vector2(centro.x - 620.0, n[2] + (centro.y + 202.5) * (1.0 - n[1]))
		n[0].material.set_shader_parameter("corre", centro.x * n[1] / 1240.0)


func _altura(x: float, piso: float, sube: float, picos: int, suave: bool) -> float:
	var u := x / ANCHO * TAU
	var s := float(picos)
	if suave:
		return piso + sube * (0.6 * sin(u * s + s) + 0.4 * sin(u * (s * 2 + 1) + 2.0 * s))
	var f := func(k: float, p: float) -> float: return 1.0 - absf(sin(u * k * 0.5 + p))
	return piso + sube * (0.62 * f.call(s, s) + 0.25 * f.call(s * 2 + 1, 1.7) + 0.09 * f.call(s * 6 + 1, 0.4) + 0.04 * f.call(s * 17 + 1, 2.1))


## Una cordillera es una malla: filo iluminado arriba y niebla abajo.
func _sierra(factor: float, tono: Color, niebla: Color, piso: float, sube: float, picos: int, bruma: float, suave := false) -> Capa:
	var capa := Capa.new(factor, ANCHO)
	_capas.append(capa)
	add_child(capa)
	capa.set_meta("altura", func(x: float) -> float: return _altura(x, piso, sube, picos, suave))
	var filo := tono.lerp(Juego.color("borde"), 0.42 if not suave else 0.30)
	var v := PackedVector2Array()
	var c := PackedColorArray()
	var idx := PackedInt32Array()
	var paso := 10.0
	var n := int((ANCHO + VISTA) / paso) + 1
	for i in n + 1:
		var x := i * paso
		var h := _altura(fmod(x, ANCHO), piso, sube, picos, suave)
		var cae := _altura(fmod(x + paso, ANCHO), piso, sube, picos, suave) < h      # la ladera que mira a la luna brilla más
		var luz := filo if cae else tono.lerp(filo, 0.35)
		for q in [[h, luz], [h - 5.0, luz.lerp(tono, 0.55)], [h - 42.0, tono], [-240.0, tono.lerp(niebla, bruma)]]:
			v.append(Vector2(x, -q[0]))
			c.append(q[1])
		if i < n:
			for k in 3:
				var a := i * 4 + k
				idx.append_array([a, a + 4, a + 1, a + 1, a + 4, a + 5])
	var datos := []
	datos.resize(Mesh.ARRAY_MAX)
	datos[Mesh.ARRAY_VERTEX] = v
	datos[Mesh.ARRAY_COLOR] = c
	datos[Mesh.ARRAY_INDEX] = idx
	var malla := ArrayMesh.new()
	malla.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, datos)
	var nodo := MeshInstance2D.new()
	nodo.mesh = malla
	capa.add_child(nodo)
	return capa


func _adorno(nombre: String, sombra: Color, bruma: float, detalle: float, filo: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load("res://arte/fondo/%s.png" % nombre)
	s.centered = false
	s.offset = Vector2(-s.texture.get_width() / 2.0, -s.texture.get_height() + 6)
	s.scale = Vector2.ONE / (1.2 if nombre.begins_with("hito") else 1.4)
	var mat := ShaderMaterial.new()
	mat.shader = SILUETA
	mat.set_shader_parameter("sombra", sombra)
	mat.set_shader_parameter("niebla", Juego.color("niebla"))
	mat.set_shader_parameter("borde", sombra.lerp(Juego.color("borde"), 0.75))
	mat.set_shader_parameter("bruma", bruma)
	mat.set_shader_parameter("detalle", detalle)
	mat.set_shader_parameter("filo", filo)
	mat.set_shader_parameter("ventanas", 1.0 if nombre.begins_with("casa") else 0.0)
	mat.set_shader_parameter("encendido", 1.0 if nombre.begins_with("farol") or nombre == "hito_inti" else 0.0)
	s.material = mat
	return s


func _hilera(capa: Capa, nombres: Array, cada: float, sombra: Color, bruma: float, detalle: float, talla: float) -> void:
	var altura: Callable = capa.get_meta("altura")
	var x := 60.0
	var k := 0
	while x < ANCHO - 140.0:
		var nombre: String = nombres[k % nombres.size()]
		var escala := talla * _azar.randf_range(0.88, 1.12)
		for copia: float in [x, x + ANCHO] if x < VISTA + 300.0 else [x]:       # la vuelta del mosaico no se nota
			var s := _adorno(nombre, sombra, bruma, detalle, 0.6)
			s.position = Vector2(copia, -altura.call(x) + 10.0)
			s.scale *= escala
			capa.add_child(s)
			if nombre.begins_with("farol"):
				for q: float in [-0.36, -0.18, 0.0, 0.18, 0.36]:
					var h := Juego.halo(Color("ff9a48"), 46.0 * escala, 0.5)
					h.position = s.position + Vector2(q * 320.0, -218.0 + 180.0 * q * q) * escala
					capa.add_child(h)
			elif nombre.begins_with("casa"):
				var h := Juego.halo(Color("ffb257"), 120.0 * escala, 0.34)
				h.position = s.position + Vector2(0, -52.0) * escala
				capa.add_child(h)
		x += cada * _azar.randf_range(0.75, 1.3)
		k += 1


func _banco(factor: float, y: float, alto: float, tono: Color, fuerza: float) -> void:
	var r := ColorRect.new()
	r.size = Vector2(1240, alto)
	var mat := ShaderMaterial.new()
	mat.shader = NIEBLA
	mat.set_shader_parameter("tono", tono)
	mat.set_shader_parameter("fuerza", fuerza)
	mat.set_shader_parameter("ruido", preload("res://arte/ruido.png"))
	r.material = mat
	add_child(r)
	_nieblas.append([r, factor, y])
