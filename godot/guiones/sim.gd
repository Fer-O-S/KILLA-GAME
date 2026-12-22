class_name Sim
extends RefCounted
## Reglas del juego, sin dibujo. Es el mismo cálculo que js/sim.js; pruebas/paridad.gd lo compara.
## Aquí la altura (y) crece hacia arriba, como en la versión web.

const SUBE := 26.0          # desnivel que Killa sube corriendo, sin saltar
const SALTO := 820.0
const GRAVEDAD := 2300.0
const ATRAPA := 120.0
const VENTAJA_MAX := 400.0
const COYOTE := 0.09
const BARRIDA := 0.65
const SENA := 0.7           # grosería: dura, espera, cuesta ventaja y da energía
const SENA_ESPERA := 6.0
const SENA_COSTO := 40.0
const SENA_ENERGIA := 35.0
const VISTA := 900.0
const PASO := 1.0 / 120.0

## Qué hace cada tipo: slow frena, hurt daña, solid es muro con cima, top se pisa desde arriba, bounce impulsa, gap es vacío.
const TIPOS := {
	"mata": {"act": "slow", "w": 50.0, "h": 34.0, "aplasta": true},
	"vasija": {"act": "hurt", "w": 46.0, "h": 50.0, "aplasta": true},
	"monolito": {"act": "hurt", "w": 42.0, "h": 92.0, "aplasta": true},
	"espinas": {"act": "hurt", "w": 130.0, "h": 26.0, "aplasta": true},
	"torito": {"act": "hurt", "w": 62.0, "h": 44.0, "rueda": 130.0},
	"condor": {"act": "hurt", "w": 80.0, "h": 46.0, "rueda": 150.0},
	"tejido": {"act": "hurt", "w": 70.0, "h": 170.0, "aplasta": true},
	"roca": {"act": "hurt", "w": 54.0, "h": 46.0, "aplasta": true},
	"bloque": {"act": "solid", "w": 200.0, "h": 60.0},
	"pilar": {"act": "solid", "w": 120.0, "h": 60.0},
	"techo": {"act": "top", "w": 300.0, "h": 110.0},
	"puente": {"act": "top", "w": 600.0, "h": 210.0},
	"tambor": {"act": "bounce", "w": 64.0, "h": 26.0, "impulso": 1150.0},
	"toldo": {"act": "bounce", "w": 150.0, "h": 72.0, "impulso": 980.0},
	"hueco": {"act": "gap", "w": 150.0, "h": 0.0},
}
const CAIDA_ROCA := 430.0

var obs: Array = []         # {k, act, x, w, y0, y1}, en orden de x
var mazorcas: Array = []    # {x, y}
var escupidas: Array = []   # x donde Pompón escupe
var largo := 0.0
var v_base := 370.0
var acecho := 7.5           # px/s que gana Pompón

var x := 0.0
var y := 0.0
var vy := 0.0
var v := 0.0
var aire := false
var coy := 0.0
var ventaja := 320.0
var energia := 40.0
var sobre := ""
var sena := 0.0
var sena_espera := 0.0
var barrida := 0.0
var agacha := 0.0
var enredada := false
var tropiezo := 0.0
var inmune := 0.0
var golpes := 0
var t := 0.0
var buf := 0.0
var rebota := false
var corre := false
var fin := ""
var dy := 0.0               # salto de altura que la vista suaviza
var juntadas := 0
var escupe := {}            # escupitajo en el aire: {espera, d}
var escupidas_n := 0
var arrastre := 0.0         # avance de golpe al salir de un hueco, que la vista suaviza
var eventos: Array[String] = []


func herir(ev: String) -> void:
	if inmune > 0.0:
		return
	tropiezo = 0.6
	inmune = 1.1
	golpes += 1
	eventos.append(ev)


## Lo que se mueve depende de dónde va Killa, no del reloj: así siempre llega al mismo lugar.
func x_de(o: Dictionary) -> float:
	var rueda: float = TIPOS[o.k].get("rueda", 0.0)
	return o.x - rueda * clampf((x - o.x + 700.0) / v_base, 0.0, 9.0) if rueda else o.x


func altura_roca(o: Dictionary) -> float:
	var q := clampf((x - o.x + 1.2 * v_base) / (0.42 * v_base), 0.0, 1.0)
	return CAIDA_ROCA * (1.0 - q * q)


func alto() -> float:
	return 44.0 if barrida > 0.0 else 92.0


func mover(inp: Dictionary, dt: float) -> void:
	t += dt
	tropiezo = maxf(0.0, tropiezo - dt)
	inmune = maxf(0.0, inmune - dt)
	coy = maxf(0.0, coy - dt)
	buf = 0.12 if inp.salta else maxf(0.0, buf - dt)
	agacha = 0.15 if inp.agacha else maxf(0.0, agacha - dt)

	# Grosería: Pompón se acerca mientras dura; la energía llega solo si termina sin tropezar.
	sena_espera = maxf(0.0, sena_espera - dt)
	if inp.sena and sena_espera == 0.0 and tropiezo == 0.0 and not enredada and barrida == 0.0:
		sena = SENA
		sena_espera = SENA_ESPERA
		eventos.append("sena")
	if sena > 0.0:
		if tropiezo > 0.0:
			sena = 0.0
		else:
			ventaja -= SENA_COSTO * minf(dt, sena) / SENA
			sena -= dt
			if sena <= 0.0:
				sena = 0.0
				energia = minf(100.0, energia + SENA_ENERGIA)
				eventos.append("sena_fin")
	inp.salta = false
	inp.agacha = false
	inp.sena = false

	corre = inp.corre and energia > 0.0 and tropiezo == 0.0 and not enredada and sena == 0.0
	energia = maxf(0.0, energia - (34.0 if corre else 0.0) * dt)
	v = v_base * (0.55 if tropiezo > 0.0 else 0.5 if enredada else 1.3 if corre else 1.0)
	x += v * dt
	ventaja = minf(VENTAJA_MAX, ventaja + ((-125.0 if tropiezo > 0.0 else -90.0 if enredada else 48.0 if corre else 0.0) - acecho) * dt)

	var antes := y
	barrida = 0.0 if aire else maxf(0.0, barrida - dt)
	var libre := not enredada and barrida == 0.0
	if libre and buf > 0.0 and (not aire or coy > 0.0):
		vy = SALTO
		aire = true
		buf = 0.0
		coy = 0.0
		eventos.append("salto")
	if aire:
		y += vy * dt
		vy -= GRAVEDAD * dt
	elif libre and agacha > 0.0 and sobre == "top":      # en los puentes, abajo = bajarse
		y -= 2.0
		antes = y
		vy = -160.0
		aire = true
		agacha = 0.0
		eventos.append("baja")
	elif libre and agacha > 0.0:
		barrida = BARRIDA
		agacha = 0.0
		eventos.append("barrida")

	_superficies(antes)
	_peligros()
	_escupitajo(dt)


func _superficies(antes: float) -> void:
	var tall := alto()
	var piso := 0.0
	var en = null
	var muro = null
	var hueco = null
	for o in obs:
		if o.x > x + VISTA:
			break
		if o.act == "hurt" or o.act == "slow" or x + 12.0 <= o.x or x - 12.0 >= o.x + o.w:
			continue
		if o.act == "gap":
			if x - 8.0 > o.x and x + 8.0 < o.x + o.w:
				hueco = o
				if en == null:
					piso = -1e9
			continue
		var cima: float = o.y1
		var solido: bool = o.act == "solid"
		if solido and antes < cima - SUBE and y < cima - SUBE and y + tall > o.y0:
			if muro == null or cima > muro.y1:
				muro = o
			continue
		if (antes >= cima - 1.0 or solido and y > o.y0 - 1.0 or o.k == "tambor" and antes < 20.0) and cima > piso:
			piso = cima
			en = o
	if hueco != null and y < -70.0 or hueco == null and y < -SUBE:       # cayó: sale por el otro borde
		if hueco == null:
			for o in obs:
				if o.act == "gap" and o.x + o.w > x - 60.0:
					hueco = o
					break
		var sale: float = hueco.x + hueco.w + 30.0
		inmune = 0.0
		herir("caida")
		arrastre += maxf(0.0, sale - x)
		x = maxf(x, sale)
		y = 60.0
		vy = 0.0
		aire = true
		rebota = false
	elif muro != null:                                    # chocó: trepa a la cima, golpeada
		herir("golpe")
		dy += muro.y1 - y
		y = muro.y1
		sobre = "solid"
		vy = 0.0
		aire = false
		rebota = false
	elif (vy <= 0.0 and y <= piso) if aire else (y - piso <= SUBE):
		if aire:
			eventos.append("cae")
		dy += piso - y
		y = piso
		vy = 0.0
		aire = false
		rebota = false
		sobre = "" if en == null else en.act
		if sobre == "bounce":
			vy = TIPOS[en.k].impulso
			aire = true
			rebota = true
			barrida = 0.0
			en.toque = t
			eventos.append(en.k)
	elif not aire:
		aire = true
		vy = 0.0
		coy = COYOTE


func _peligros() -> void:
	var tall := alto()
	var estaba := enredada
	enredada = false
	for o in obs:
		if o.x > x + VISTA:
			break
		if o.act == "slow" and x + 8.0 > o.x and x - 8.0 < o.x + o.w and y < o.y1 - 8.0:
			enredada = true
		if o.act != "hurt" or o.x + o.w < x - 400.0:
			continue
		var ox := x_de(o)
		var sube: float = altura_roca(o) if o.k == "roca" else 0.0
		if x + 14.0 > ox and x - 14.0 < ox + o.w and y < o.y1 + sube - 4.0 and y + tall > o.y0 + sube:
			herir("golpe")
	if enredada and not estaba:
		eventos.append("enreda")


## Pompón escupe: se esquiva agachándose.
func _escupitajo(dt: float) -> void:
	if escupe.is_empty() and escupidas_n < escupidas.size() and x > escupidas[escupidas_n]:
		escupidas_n += 1
		escupe = {"espera": 0.8, "d": ventaja - 110.0}
		eventos.append("aviso")
	if escupe.is_empty():
		return
	if escupe.espera > 0.0:
		escupe.espera -= dt
		escupe.d = ventaja - 110.0
		if escupe.espera <= 0.0:
			eventos.append("escupe")
		return
	escupe.d -= 420.0 * dt
	if absf(escupe.d) < 18.0 and y < 82.0 and y + alto() > 60.0:
		herir("salpica")
		escupe.d = -999.0
	if escupe.d < -700.0:
		escupe = {}


func paso(inp: Dictionary, dt: float = PASO) -> void:
	if fin != "":
		return
	mover(inp, dt)
	var tall := alto()
	for o in obs:
		if o.x > x:
			break
		if TIPOS[o.k].get("aplasta", false) and not o.get("roto", false) and x - ventaja + 70.0 > x_de(o):
			o.roto = true
			eventos.append("aplasta")
	for c in mazorcas:
		if not c.get("lista", false) and absf(c.x - x) < 34.0 and c.y > y - 14.0 and c.y < y + tall + 14.0:
			c.lista = true
			juntadas += 1
			energia = minf(100.0, energia + 25.0)
			eventos.append("mazorca")
	if ventaja <= ATRAPA:
		fin = "pierde"
	elif x >= largo:
		fin = "gana"
