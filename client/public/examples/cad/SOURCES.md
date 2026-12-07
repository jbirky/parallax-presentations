# CAD models for the Mechanical design review template

Parts of the Apollo 11 crew hatch (Smithsonian National Air and Space
Museum, A19791810000), from the CAD model the Smithsonian 3D Digitization
program published with the hatch's 3D scan
(https://3d.si.edu/object/3d/hatch-crew-apollo-11:e7514eea-3f12-490d-a2d0-999f2a1a70f7).
The CAD model's parts were drawn by Andrew Barth ("Project Egress") from
laser scans and the original engineering drawings. The same STL files are on
Wikimedia Commons, credited to NASA and the Smithsonian Institution and
released under CC0 1.0 (public domain).

| File | Source file | Changes |
|---|---|---|
| hatch-frame.glb | Hatch Frame v335 (Commons) | converted to GLB, a gray material |
| latch-assembly.glb | LH Latch Assembly v41 (Commons) | converted to GLB, a gray material |
| handle.stl | Handle v36 (Commons) | none |
| spur-gear-13.stl | Internal Gears/N=13, P=12 External Input Spur Gear v16.stl (gearbox patch) | none |
| spur-gear-19.stl | Internal Gears/N=19, P=12 Handle Input Spur Gear v13.stl (gearbox patch) | none |
| sector-gear-67.stl | Internal Gears/N=67, P=12 Large Section Gear v38.stl (gearbox patch) | none |
| gear-train.glb | the three gears above | pinions placed at their center distances from the sector, (N + 67) / (2 x 12) in, at angles of our choosing, each turned into mesh; a color for each |

- Commons: https://commons.wikimedia.org/wiki/File:Hatch_Frame_v335_(Hatch,_Crew,_Apollo_11_by_NASA_and_Smithsonian_Institution).stl
- Gearbox patch: https://3d-api.si.edu/content/document/3d_package:936d1822-b237-4431-bb3f-a1f9d39a2e90/resources/project_egress-functional_gearbox_patch.zip
