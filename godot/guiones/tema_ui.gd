class_name TemaUI
extends RefCounted
## Sistema de diseño centralizado: Ilustración Cómic Cálida (estilo Extreme Pamplona) + HUD Moderno.

const BG := Color("18141e")
const BG_DEEP := Color("100d15")
const SURFACE := Color(0.086, 0.071, 0.11, 0.88)
const SURFACE_STRONG := Color(0.071, 0.059, 0.094, 0.95)
const SURFACE_GLASS := Color(0.11, 0.086, 0.133, 0.80)
const PRIMARY := Color("ffb830")
const PRIMARY_SOFT := Color("ffe08a")
const PRIMARY_DIM := Color("6b4e1e")
const SECONDARY := Color("f97316")
const SECONDARY_SOFT := Color("fdba74")
const DANGER := Color("e63946")
const DANGER_SOFT := Color("ff8590")
const BOOST := Color("00c896")
const GOLD := Color("ffd166")
const TEXT := Color("fff9ee")
const TEXT_MUTED := Color("cfc4b4")

const SECTORES: Array[String] = [
	"ETAPA 01 · TERRAZAS DEL SOL",
	"ETAPA 02 · PLAZA DEL MERCADO",
	"ETAPA 03 · PUENTE ESMERALDA",
	"ETAPA 04 · CUMBRE NEVADA",
	"ETAPA 05 · GRAN FIESTA",
]


static func fuente(peso := 600) -> SystemFont:
	var f := SystemFont.new()
	f.font_names = ["Bahnschrift", "Rajdhani", "Orbitron", "Segoe UI", "Roboto", "Noto Sans"]
	f.font_weight = peso
	return f


static func crear_tema() -> Theme:
	var t := Theme.new()
	t.default_font = fuente(500)
	t.default_font_size = 30
	for estado in ["normal", "hover", "pressed", "focus", "disabled"]:
		var s := StyleBoxFlat.new()
		s.corner_radius_top_left = 14
		s.corner_radius_top_right = 4
		s.corner_radius_bottom_right = 14
		s.corner_radius_bottom_left = 4
		s.content_margin_left = 38
		s.content_margin_right = 38
		s.content_margin_top = 15
		s.content_margin_bottom = 15
		s.bg_color = {
			"normal": Color(0.08, 0.10, 0.19, 0.88),
			"hover": Color(0.0, 0.94, 1.0, 0.22),
			"pressed": Color(0.0, 0.94, 1.0, 0.36),
			"focus": Color(0.0, 0.94, 1.0, 0.18),
			"disabled": Color(0.07, 0.08, 0.14, 0.55),
		}[estado]
		s.set_border_width_all(2 if estado != "focus" else 3)
		s.border_color = {
			"normal": Color(PRIMARY, 0.42),
			"hover": PRIMARY,
			"pressed": Color.WHITE,
			"focus": PRIMARY,
			"disabled": Color(TEXT_MUTED, 0.22),
		}[estado]
		if estado in ["hover", "focus"]:
			s.shadow_color = Color(PRIMARY, 0.35)
			s.shadow_size = 12
		t.set_stylebox(estado, "Button", s)
	t.set_color("font_color", "Button", TEXT)
	t.set_color("font_hover_color", "Button", Color.WHITE)
	t.set_color("font_focus_color", "Button", Color.WHITE)
	t.set_color("font_pressed_color", "Button", Color.WHITE)
	t.set_color("font_disabled_color", "Button", Color(TEXT_MUTED, 0.45))
	t.set_color("font_color", "Label", TEXT)
	return t


static func estilo_tarjeta(borde := PRIMARY, fondo := SURFACE_STRONG) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = fondo
	s.corner_radius_top_left = 20
	s.corner_radius_top_right = 6
	s.corner_radius_bottom_right = 20
	s.corner_radius_bottom_left = 6
	s.border_width_left = 2
	s.border_width_right = 2
	s.border_width_bottom = 2
	s.border_width_top = 4
	s.border_color = borde
	s.shadow_color = Color(borde, 0.24)
	s.shadow_size = 24
	s.content_margin_left = 48
	s.content_margin_right = 48
	s.content_margin_top = 36
	s.content_margin_bottom = 40
	return s


static func estilo_chip(borde := Color(0.0, 0.94, 1.0, 0.42), fondo := Color(0.05, 0.06, 0.12, 0.85)) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = fondo
	s.set_corner_radius_all(10)
	s.set_border_width_all(1)
	s.border_color = borde
	s.content_margin_left = 22
	s.content_margin_right = 22
	s.content_margin_top = 10
	s.content_margin_bottom = 10
	return s


static func boton_primario(b: Button, acento := PRIMARY) -> void:
	for estado in ["normal", "hover", "pressed", "focus"]:
		var s := StyleBoxFlat.new()
		s.corner_radius_top_left = 14
		s.corner_radius_top_right = 4
		s.corner_radius_bottom_right = 14
		s.corner_radius_bottom_left = 4
		s.content_margin_left = 42
		s.content_margin_right = 42
		s.content_margin_top = 16
		s.content_margin_bottom = 16
		s.bg_color = {
			"normal": Color(acento, 0.24),
			"hover": Color(acento, 0.40),
			"pressed": Color(acento, 0.52),
			"focus": Color(acento, 0.34),
		}[estado]
		s.set_border_width_all(3 if estado == "focus" else 2)
		s.border_color = Color.WHITE if estado == "pressed" else acento
		s.shadow_color = Color(acento, 0.45 if estado in ["hover", "focus"] else 0.25)
		s.shadow_size = 16 if estado in ["hover", "focus"] else 10
		b.add_theme_stylebox_override(estado, s)


static func animar_boton(b: Button) -> void:
	b.resized.connect(func() -> void: b.pivot_offset = b.size / 2.0)
	var escalar := func(escala: float) -> void:
		b.pivot_offset = b.size / 2.0
		b.create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT).tween_property(b, "scale", Vector2.ONE * escala, 0.12)
	b.mouse_entered.connect(func() -> void:
		if not b.disabled:
			escalar.call(1.05))
	b.mouse_exited.connect(func() -> void:
		if not b.has_focus():
			escalar.call(1.0))
	b.focus_entered.connect(func() -> void: escalar.call(1.06))
	b.focus_exited.connect(func() -> void: escalar.call(1.0))
	b.button_down.connect(func() -> void: escalar.call(0.96))
	b.button_up.connect(func() -> void: escalar.call(1.05 if b.has_focus() else 1.0))


static func animar_entrada(ctrl: Control, desde_y := 24.0, dur := 0.28) -> void:
	ctrl.modulate.a = 0.0
	var y_fin := ctrl.position.y
	ctrl.position.y = y_fin + desde_y
	var tw := ctrl.create_tween().set_parallel().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(ctrl, "modulate:a", 1.0, dur)
	tw.tween_property(ctrl, "position:y", y_fin, dur)
