class_name Capa
extends Node2D
## Capa de fondo que se mueve más despacio que la cámara y se repite sin fin.

var factor := 0.3          ## 0 = pegada a la cámara, 1 = se mueve con el suelo
var ancho := 3600.0        ## cada cuánto se repite


func _init(f := 0.3, a := 3600.0) -> void:
	factor = f
	ancho = a


func seguir(centro: Vector2) -> void:
	var izq := centro.x - 600.0
	position.x = izq - fposmod(izq * factor, ancho)
	position.y = (centro.y + 202.5) * (1.0 - factor)
