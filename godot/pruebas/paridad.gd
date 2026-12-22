extends SceneTree
## Repite en Godot partidas de los cinco niveles grabadas con js/sim.js y exige el mismo resultado.
## Uso: godot --headless --path godot -s pruebas/paridad.gd


func _init() -> void:
	var niveles: Array = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/niveles.json"))
	var partidas: Array = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/traza.json"))
	var fallos := 0
	for i in partidas.size():
		var p: Dictionary = partidas[i]
		var nivel: Dictionary = niveles[p.nivel]
		var s := Sim.new()
		s.obs = nivel.obs.duplicate(true)
		s.mazorcas = nivel.corn.duplicate(true)
		s.escupidas = nivel.spits
		s.largo = nivel.len
		s.v_base = nivel.v
		s.acecho = nivel.creep
		var inp := {"salta": false, "agacha": false, "sena": false, "corre": false}
		var e := 0
		var peor := 0.0
		var n := 0
		for m in p.tr:
			while n <= int(m[0]):
				while e < p.ev.size() and int(p.ev[e][0]) == n:
					match p.ev[e][1]:
						"jump": inp.salta = true
						"duck": inp.agacha = true
						"mock": inp.sena = true
						"s1": inp.corre = true
						"s0": inp.corre = false
					e += 1
				if p.fijo:
					s.ventaja = 350.0
				s.paso(inp)
				n += 1
			var aqui := [s.x, s.y, s.ventaja, s.energia, s.golpes, s.juntadas]
			for k in aqui.size():
				peor = maxf(peor, absf(aqui[k] - m[k + 1]))
		var bien: bool = peor < 0.001 and s.fin == {"win": "gana", "lose": "pierde"}.get(p.over, "")
		if not bien:
			fallos += 1
		print("nivel %d, partida %d: %s, diferencia máxima %.7f, %s" % [p.nivel + 1, i + 1, s.fin, peor, "bien" if bien else "MAL"])
	quit(1 if fallos else 0)
