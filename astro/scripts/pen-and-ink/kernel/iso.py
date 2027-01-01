"""2:1 isometric projection: world (x, y, z) to screen (sx, sy).

World axes: +X runs down-right on screen, +Y runs down-left, +Z is up. The viewer looks from +X, +Y and above,
so the faces it sees have a normal with a positive +X, +Y or +Z part (see `faces_viewer`).
"""
import math

_R5 = math.sqrt(5.0)

# Direction toward the viewer, in world units: the one the projection below maps to a single point, (1, 1, 2/sqrt(5))
# at unit length. A face is visible when its normal points toward it.
VIEW = tuple(c / math.sqrt(2.0 + 4.0 / 5.0) for c in (1.0, 1.0, 2.0 / _R5))


class Iso(object):
    """A 2:1 isometric camera. `scale` is screen px per world unit, `origin` the screen point of world (0, 0, 0)."""

    def __init__(self, scale=0.9, origin=(470.0, 190.0)):
        self.scale = scale
        self.origin = origin
        self.xa = (2.0 / _R5 * scale, 1.0 / _R5 * scale)
        self.ya = (-2.0 / _R5 * scale, 1.0 / _R5 * scale)
        self.zs = scale

    def P(self, x, y, z=0.0):
        """Screen point of a world point."""
        return (self.origin[0] + self.xa[0] * x + self.ya[0] * y,
                self.origin[1] + self.xa[1] * x + self.ya[1] * y - self.zs * z)

    __call__ = P


def faces_viewer(n, margin=0.02):
    """True when a face with world normal n is seen (back faces are never drawn)."""
    m = math.sqrt(sum(c * c for c in n)) or 1.0
    return sum(n[i] / m * VIEW[i] for i in range(3)) > margin
