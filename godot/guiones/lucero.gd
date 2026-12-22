@tool
class_name Lucero
extends Node2D
## Pedazo de luna: da energía y completa la luna del cielo.

var _halo: Sprite2D


func _ready() -> void:
	_halo = Juego.halo(Juego.LUNA, 46.0, 0.8)
	_halo.show_behind_parent = true
	add_child(_halo)


func _draw() -> void:
	# media luna: arco exterior y mordida
	var q := PackedVector2Array()
	for k in 15:
		q.append(Vector2.from_angle(lerpf(-1.9, 1.9, k / 14.0)) * 14.0)
	for k in 13:
		q.append(Vector2(-6.5, 0) + Vector2.from_angle(lerpf(1.42, -1.42, k / 12.0)) * 13.4)
	draw_colored_polygon(q, Color.WHITE)
	q.append(q[0])
	draw_polyline(q, Juego.color("luz").lerp(Color("9fc4ff"), 0.4), 1.6, true)


func _process(_d: float) -> void:
	var t := Time.get_ticks_msec() / 1000.0 + position.x
	rotation = -0.45 + sin(t * 2.0) * 0.22
	scale = Vector2.ONE * (1.0 + 0.07 * sin(t * 5.0))
	_halo.modulate.a = 0.65 + 0.2 * sin(t * 5.0)
