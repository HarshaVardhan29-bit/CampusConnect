# MRU campus model and source confidence

## Reference frame

The labelled layout (1825 × 723) and aerial image (1787 × 631) supplied for the project are preserved in pilot/references. Both are also bundled in dist. The scene uses the aerial image as a local coordinate plane with the top left as origin. The two images have separate feature anchors in pilot/site.ts. The plan and 3D views share the same traced outlines. The layout helps identify relative positions. A marker in one image does not give a precise coordinate in the other.

| Area in the references | Treatment |
| --- | --- |
| Left side | D above B above C. D and B retain their courtyards. The canteen area is left of B, close to the Surajkund approach |
| Upper band | E and F above the court. G and I appear in more than one place. G1/G2 and I1/I2 are internal distinctions pending confirmation |
| Centre | K beside the central field, possible L below it, round pavilion and H along the lower edge. The lawn west of K remains open |
| Right side | Dental College above the library cluster. School of Leadership and Management recorded as a point of interest. General parking and bus parking retain their separate positions |
| Other features | Roads, junctions, paths, playing fields, canteen, landscaping and parking are traced or approximated where visible |

The [MRIIRS library directory](https://manavrachna.edu.in/mriirs/life/library) identifies Dr. O.P. Bhalla Central Library with T Block. The polygon near the screenshot label is an estimated visual match. Exact boundary, entrance, floors and room assignments need confirmation. Both MRU and MRIIRS labels appear on this shared campus. Additional references include the [institutional brochure](https://manavrachna.edu.in/assets/pdf/MREI-Brochure-2021-22.pdf#page=160), [MRU sports facilities](https://manavrachna.edu.in/mru/life/sports) and [MRU campus facilities record](https://mru.edu.in/NAAC/C4/4.4.1/fileno%283%29.pdf#page=8).

## Interpretation

There are 26 selectable places, including 14 individually selectable modelled structures. The remaining places are landmarks, facilities or landscape features. Context masses, relative heights, façade rhythms, shadows, roof treatments, trees, road widths and camera paths are illustrative. No survey scale, absolute GPS positions, official gate permissions, floor counts or step-free paths were inferred.

The indoor simulator contains 44 sample rooms over six teaching examples, with alternate lift and stairs routing. These data are independent of the MRU footprints. No BLE, UWB, GPS, live sensor or emergency-routing service is connected. Do not use the model as safety guidance.

## Updating the model

Change traced building anchors and rings in pilot/site.ts and the road, planting, massing and walk data in pilot/geometry.ts. The geometry builder is in pilot/model.ts. Camera interaction and disposal are in pilot/scene.ts. Keep server/campus.json in sync when changing names or catalogue entries. A surveyed plan and authoritative room schedules are required before connecting indoor routes to the outdoor reference.
