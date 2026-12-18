# 3D Models Directory

Place optional `.glb` assets in `public/models/` to override the built-in procedural 3D studio models:

1. Copy `barber-chair.glb` and/or `barber-tools.glb` into this folder.
2. Update `public/models/models.json`:
   ```json
   {
     "chair": "/models/barber-chair.glb",
     "tools": "/models/barber-tools.glb"
   }
   ```

When `chair` or `tools` is `null`, the application renders the high-detail procedural Three.js geometry with zero unnecessary network 404 requests.
