# Cambridge Street under Science Center Plaza

Start at the [east approach](../walk.html?light=day#underpass) and scroll forward through the tunnel, or start at the [west approach](../walk.html?light=day#underpass-west). Open the [plaza](../walk.html?light=day#science-plaza) to see the same crossing from above. These are virtual viewpoints. Geometry mode keeps the city's original surface representation.

## Registering the crossing

The [drawing](../viewer/campus/underpass.mjs) uses local US survey feet east and north in snapshot cambridge-2026-12-23. It shares an axis with the [plaza](SCIENCE-PLAZA.md). The inferred west and east portal centers are (−1498.1, −738.8) and (−1129.9, −834.3), about 380 ft apart. Along that axis the deck spans 74 ft across the roadway.

- [City of Cambridge GIS](https://www.cambridgema.gov/gis), Cambridge St and connecting paths in `walk/streets.json.gz`, plus the [wall layer](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_walls) in `walk/ancillaries.json.gz`. In Illustrated mode the new walls replace RETWALL 7, 8, 2615 and 3813 and WALL 4554, 4556 and 4557. The source layers are untouched.
- City of Cambridge Department of Public Works and STV, [Restoration of the Cambridge Street Underpass](https://www.cambridgema.gov/-/media/files/publicworksdepartment/engineering/cityprojects/cambridgetunnel/cambridgetunnelplans.pdf#page=3), progress plans dated April 19, 2012. Sheets R-C-09 through R-C-13, PDF pages 2–6, locate the forks. R-C-10 shows two 12 ft lanes each way with a 2.5 ft offset beside the median and a 6 ft outer shoulder. The drawing uses the lane spacing and fits the shoulders to the illustrated walls. Sign details OHS-5 through OHS-8 on page 6 guide the brown panels and arrows. The plans describe proposed work. Current sign positions and finishes remain unverified.
- [The Harvard Crimson, April 27, 1968](https://www.thecrimson.com/article/1968/4/27/underpass-dedicated-on-cambridge-street-pmayor/) describes three eastbound lanes at dedication. The model follows the later city plans for lane count. [Stoss, Harvard Plaza](https://www.stoss.net/projects/campus-institutional/harvard-plaza), 2011–2013, shows how the pedestrian space crosses the road.

References checked December 26, 2026. The model estimates the vertical profile. With terrain enabled the floor and ceiling use elevations of 3 and 19 ft respectively, with fixtures below the ceiling. Flat mode uses −18.5 and −2.5 ft. Ramp interpolation, panels, lights and parapet geometry are illustrative. An as-built longitudinal section and dated photographs at the portals would resolve these estimates. Do not use the model to determine real clearance.

## Checking the two levels

Walk cuts the approach ramps out of the terrain and keeps the plaza surface across the enclosed segment. The camera remembers which level it entered. A position directly above the tunnel cannot by itself select the road below.

Run `node --test viewer/underpass*.test.mjs viewer/science-crossing.test.mjs` from the repository root. The route tests sample each pair of branches in both directions, on measured and flat terrain. They also check the rendered road at the Broadway seam and the opening at the west fork. Use the [scene review](../tools/review-scene/README.md) to compare the portals, interior and deck at eye level.
