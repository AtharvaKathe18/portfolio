# Architecture

The project follows a scene-based architecture.

Every scene is an independent React module.

Scenes communicate only through shared layout and data.

No scene should directly depend on another scene.

Every scene should be lazy loaded.

Business data lives inside /data.

UI components remain reusable.