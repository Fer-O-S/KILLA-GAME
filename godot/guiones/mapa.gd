@tool
class_name Mapa
extends Node2D
## Un nivel: sus piezas (Obstaculos), la luna rota (Luceros) y su ritmo. Se edita moviendo los nodos.

@export_range(0, 4) var mundo := 0
@export var largo := 18000.0
@export var velocidad := 370.0
@export var acecho := 7.5                       ## px por segundo que gana Pompón
@export var zonas: PackedFloat32Array = [0.0]   ## x donde empieza cada tercio
@export var escupidas: PackedFloat32Array       ## x donde Pompón escupe


func _enter_tree() -> void:
	Juego.nivel = mundo
