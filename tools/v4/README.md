# Version 4 picture and recording pipeline

- `plates_city.py`, `plates_roof.py`, `plates_side.py`: grade and cut the photographs at full resolution, retouch the taxi roofs and place the screen housing unlit (its face is drawn live by WebGL), and write each plate's depth map and geometry. They use `comp.py` and `screen.py` from version 3 (`tools/comp.py`, `tools/v4/screen.py`).
- Depth maps: Depth Anything V2 Small (Apache 2.0), run on Sami's laptop with onnxruntime (`v4-sources/depth`).
- `shoot.py`: stills of a concept page at chosen scroll positions. `record.py`: frame-exact recordings of a concept and of version 3 along the same chapters. `compose.sh`: joins them side by side.
