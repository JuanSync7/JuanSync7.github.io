"""Hatched technical illustration kernel: one entry point.

    from kernel import Scene, Iso, geom, detail, shade

Read kernel/INDEX.md for the calls; do not read the code under it.
"""
from . import detail, geom, shade
from .iso import VIEW, Iso, faces_viewer
from .scene import Scene

__all__ = ["Scene", "Iso", "VIEW", "faces_viewer", "geom", "detail", "shade"]
