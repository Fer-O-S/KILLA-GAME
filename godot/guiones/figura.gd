class_name Figura
extends Sprite2D
## Personaje animado a partir de una hoja recortada (arte/<hoja>.png y .json). El origen queda en los pies.

var _datos: Dictionary
var _pie: Vector2
var _cuantos := {}


func _init(hoja: String, pie: Vector2, puntos: float) -> void:
	texture = load("res://arte/%s.png" % hoja)
	_datos = load("res://arte/%s.json" % hoja).data
	for k: String in _datos:
		var n := k.left(-3)
		_cuantos[n] = _cuantos.get(n, 0) + 1
	_pie = pie * puntos
	centered = false
	region_enabled = true
	scale = Vector2.ONE / puntos
	material = ShaderMaterial.new()
	material.shader = preload("res://sombras/personaje.gdshader")


func cuadros(anim: String) -> int:
	return _cuantos[anim]


func poner(anim: String, cuadro: int) -> void:
	var q: Array = _datos["%s_%02d" % [anim, posmod(cuadro, _cuantos[anim])]]
	region_rect = Rect2(q[0], q[1], q[2], q[3])
	offset = Vector2(q[4], q[5]) - _pie
