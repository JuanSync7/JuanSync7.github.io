"""How far to take a drawing. The request sets a level, the level sets the passes the drawing must carry and how many
review rounds to plan for, so the work stops when the level's passes and LOOK.md are met, not when time runs out.

The Scene marks each pass itself when its parts are drawn (see scene.py), so a drawing cannot claim a pass it skipped.
"""
import re

# Each pass, in the order it is drawn, and the part of the Scene that marks it.
PASSES = (
    ("silhouette", "proportions and the parts that make it the object, from the reference card (Scene.body)"),
    ("planes", "facets and levels: raised blocks, recessed decks, wells (Scene.prism, Scene.recess)"),
    ("edges", "cut corners, bevels and rounds, every layer on the body's outline (Scene.body edges, Scene.bevel)"),
    ("tone", "one light: every face hatched by its tone, curved faces by contour (Scene.hatch, Scene.contour)"),
    ("openings", "holes, sockets and wells with inner walls and a dark back (Scene.opening, Scene.socket)"),
    ("contact", "darker toward contact edges, cast shadows that fade out (grad, Scene.ground_shadow)"),
    ("micro", "fasteners seated on their surface, contacts, small identifying parts (Scene.fastener, Scene.teeth)"),
)

LEVELS = {
    "sketch": {"passes": ("silhouette", "planes", "tone"), "rounds": 1,
               "for": "a quick picture to agree the shape"},
    "illustration": {"passes": ("silhouette", "planes", "edges", "tone", "openings", "contact"), "rounds": 3,
                     "for": "a figure in a post or a card (the default)"},
    "showcase": {"passes": tuple(p for p, _ in PASSES), "rounds": 5,
                 "for": "a hero, a cover or a drawing judged up close"},
}

DEFAULT = "illustration"

_WORDS = (
    ("sketch", ("sketch", "rough", "quick", "draft", "outline only", "thumbnail")),
    ("showcase", ("showcase", "hero", "cover", "every detail", "highly detailed", "detailed", "realistic",
                  "close-up", "up close", "poster")),
)


def level_for(request):
    """The level a request asks for, from its words; DEFAULT when it names none."""
    text = (request or "").lower()
    for level, words in _WORDS:
        if any(re.search(r"\b%s\b" % re.escape(w), text) for w in words):
            return level
    return DEFAULT


def missing(level, passes):
    """The passes a level needs that a drawing does not carry, in drawing order."""
    need = LEVELS[level]["passes"]
    return [p for p in need if p not in set(passes)]
