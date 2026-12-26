# Science Center at 1 Oxford Street

[Walk up from Harvard Yard](../walk.html?light=day#science-plaza), [see the roof](../walk.html?light=day#F_759365_2962999~roof~row-8498) or [compare the footprint in Geometry](../walk.html?light=day#F_759365_2962999~roof~geometry~row-8498). See the [plaza](SCIENCE-PLAZA.md) and [underpass](UNDERPASS.md) notes for the two levels. Repeat the [scene review](../tools/review-scene/README.md) after changing any of the three drawings.

## Registration

[Snapshot cambridge-2026-12-23](../baseline.html#lot=F_759365_2962999&row=8498&dates=1) identifies row 8498, building 266-18. The [city parcel overlap table](../data/building-parcel-overlaps.csv) assigns 76.17% to parcel 157-69 (F_759365_2962999, GlobalID `{50FE0EA9-BFA7-4D1E-B48D-76CA0CAD42E7}`) and 23.83% to 143-17 (F_760082_2962301, GlobalID `{96A11E0B-76FF-45C4-ABBF-81823A40CF7B}`). The primary parcel address differs from the building entrance address.

[Illustrated mode](../viewer/campus/science-center.mjs) uses the [existing pilot](../viewer/pilot.js) site 89 as a dimensional reference. Its local origin is −1268.529 ft east and −582.2708 ft north of Walk's anchor. Turning the axes one quarter turn makes local +X run toward Oxford Street and local +Z toward the plaza. The transformed coordinate system is in US survey feet. The pilot's stepped mass and two domes reach 139.2 ft. The [city footprint](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_buildings) reaches 135.9 ft in Geometry. Both source datasets remain intact.

## Exterior references

- [Harvard's building history](https://scictr.fas.harvard.edu/about) identifies Josep Lluís Sert and the 1973 opening. [SAH Archipedia](https://sah-archipedia.org/buildings/MA-01-NY2) describes the laboratory wing, descending classrooms and steel framework above the demonstration theaters.
- Daderot, [Science Center panorama](https://commons.wikimedia.org/wiki/File:Harvard_University_Science_Center_-_panorama.jpg), April 24, 2010. The facade above the entrance shows white projecting fins, two glazed levels, horizontal red stripes, the dark entrance canopy and wide-spaced structural columns. This image predates the renovated plaza.
- Gunnar Klack, [Science Center from the southwest](https://commons.wikimedia.org/wiki/File:Harvard-Science-Center-Josep-Lluis-Sert-Apr-2014.jpg), April 2014. The angled lecture theaters have low glazing between sloping concrete returns, a box projecting over the entrance and exposed steel roof frames.
- Leers Weinzapfel Associates, [Science Center Transformations 1998–2025](https://www.lwa-architects.com/project/harvard-science-center-transformations-1998-2025/). The exploded floor diagrams locate the additions at both ends and show the central courtyard. The view past Memorial Hall shows the blue-green east wing and rooftop equipment. Exposure dates are uncertain.

## Scope and review

The pilot geometry omits much of the north laboratory wing. The illustration extends this mass to the city footprint, including the regularly spaced projecting piers, using the architects' diagrams for the upper volumes. These heights, the rear glazing, secondary entrances, mechanical forms, truss spacing, mullions and door details are estimates. The canopies and exterior approaches are modeled. Interiors and through-routes are outside this drawing.

The first review showed a generic brick foundation crossing the recessed doors and a tree beneath the canopy. The illustrated model extends its own walls below grade and the plaza treatment clears the tree. Check the approach at eye level after changes to the terrain or plaza. Run `node --test viewer/science-center.test.mjs` for row and parcel checks, registration, individual roof heights, courtyard clearance, entrance sightlines and support contacts.

References checked December 26, 2026. The model includes no source photographs.
