from dataclasses import dataclass

from app.schemas import (
    Occasion,
    PaletteColor,
    StyleDirection,
    StylePlan,
    StyleRequest,
)


@dataclass(frozen=True)
class DirectionEdit:
    title: str
    palette: tuple[tuple[str, str], ...]
    outfit: tuple[str, ...]
    hair: str
    eyewear: str
    next_step: str


DIRECTION_EDITS: dict[StyleDirection, DirectionEdit] = {
    StyleDirection.POLISHED: DirectionEdit(
        title="Quiet authority",
        palette=(
            ("Ink", "#17233C"),
            ("Porcelain", "#F7F4EE"),
            ("Soft gold", "#C8A66A"),
            ("Coral thread", "#E66A5C"),
        ),
        outfit=(
            "Use one softly tailored layer to give the look a clear line.",
            "Keep the base tonal, then add one precise warm accent.",
            "Choose texture over extra ornament for a composed finish.",
        ),
        hair="Keep the silhouette clean with natural movement.",
        eyewear="Try a medium-scale frame with a defined brow line.",
        next_step="Start with the ink layer and add one lighter texture.",
    ),
    StyleDirection.RELAXED: DirectionEdit(
        title="Easy rhythm",
        palette=(
            ("Denim", "#49657A"),
            ("Cloud", "#EEF1EE"),
            ("Sage", "#95A48B"),
            ("Clay", "#C9866B"),
        ),
        outfit=(
            "Build around one fluid layer and a clean, comfortable base.",
            "Mix a washed texture with one crisp detail.",
            "Let proportions feel loose without hiding your shape.",
        ),
        hair="Use soft definition and an unfussy, touchable finish.",
        eyewear="Try a gently rounded frame in a translucent or matte finish.",
        next_step="Pair your most comfortable base with one softly structured layer.",
    ),
    StyleDirection.CREATIVE: DirectionEdit(
        title="Considered contrast",
        palette=(
            ("Aubergine", "#57354F"),
            ("Cobalt", "#315A91"),
            ("Marigold", "#D69B35"),
            ("Chalk", "#F2EEE5"),
        ),
        outfit=(
            "Anchor one expressive piece with a simple silhouette.",
            "Repeat one accent color in a small, unexpected detail.",
            "Combine two textures while keeping the overall shape clear.",
        ),
        hair="Choose one deliberate detail: a strong part, bend, or gathered shape.",
        eyewear="Try a geometric frame with a distinctive bridge or color edge.",
        next_step="Choose one statement piece, then remove any competing accent.",
    ),
    StyleDirection.MINIMAL: DirectionEdit(
        title="Clear form",
        palette=(
            ("Graphite", "#34383D"),
            ("Bone", "#E9E3D8"),
            ("Stone", "#AAA397"),
            ("Deep olive", "#465044"),
        ),
        outfit=(
            "Use a precise silhouette with one point of gentle volume.",
            "Keep hardware and pattern quiet so material quality leads.",
            "Limit the look to two main tones and one supporting neutral.",
        ),
        hair="Favor a simple outline with a controlled, natural finish.",
        eyewear="Try a slim frame with minimal hardware and balanced proportions.",
        next_step="Lay out three pieces in two tones and edit out anything redundant.",
    ),
}

OCCASION_LABELS: dict[Occasion, str] = {
    Occasion.WORK: "work",
    Occasion.WEEKEND: "weekend",
    Occasion.EVENT: "event",
    Occasion.DATE: "date night",
}


def build_style_plan(request: StyleRequest) -> StylePlan:
    edit = DIRECTION_EDITS[request.direction]
    occasion = OCCASION_LABELS[request.occasion]
    direction = request.direction.value
    note_detail = f" It keeps your note in view: {request.notes}." if request.notes else ""

    return StylePlan(
        title=edit.title,
        summary=(
            f"A {direction} {occasion} edit built around proportion, texture, and ease."
            f"{note_detail}"
        ),
        basis=f"Based on your {request.occasion.value} occasion and {direction} style direction.",
        palette=[PaletteColor(name=name, hex=hex_value) for name, hex_value in edit.palette],
        outfit=list(edit.outfit),
        hair=edit.hair,
        eyewear=edit.eyewear,
        next_step=edit.next_step,
    )
