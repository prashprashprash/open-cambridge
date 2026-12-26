# Memorial Hall at 45 Quincy Street

[Start on Cambridge Street](../walk.html?light=day#F_760082_2962301~row-8306) or [look down from the rooftops](../walk.html?light=day#F_760082_2962301~roof~row-8306). Search Walk for **Memorial Hall**, **Sanders Theatre** or **Annenberg Hall**. Click a window or the tower to select the building. Switch to [Geometry](../walk.html?light=day#F_760082_2962301~roof~geometry~row-8306) to compare the city mesh from the same angle.

[Approach from the Science Center plaza](../walk.html?light=day#arcade) or [stand at the head of the Loker Commons stairs](../walk.html?light=day#loker). Hold **W** or scroll forward to descend to the landing and climb the opposite flight. At [Sanders Theatre](../walk.html?light=day#sanders), look between the two fire escapes for a shorter flight down from the path.

## What the illustration shows

[The exterior](../viewer/campus/memorial-hall.mjs) replaces one flat pilot extrusion in Illustrated mode. Annenberg Hall occupies the long western wing, the tower rises over the transept and Sanders Theatre closes the east end with a faceted roof. [Procedural materials](../viewer/campus/hall-materials.mjs) draw brick, patterned slate, stained glass and lettering in the browser. The app includes no source photographs.

The city model guides placement and the main roof profiles. Window divisions, stonework, glass patterns, colors, the rear service wing and smaller roof details are visual estimates. There is no interior. Parcel data and the underlying city mesh are unchanged.

In Illustrated mode [the stairs](../viewer/campus/hall-stairs.mjs) cut through the pavement, the walking camera follows the slope of the treads and the retaining walls block sideways crossings. [The two fire escapes](../viewer/campus/sanders.mjs) are exterior details only. The estimated drops of 11 ft at Loker Commons and 6.6 ft at Sanders Theatre, tread counts, simplified entrance lettering, doors and sculptural details are illustrative. The drawing cannot establish current accessibility or egress routes.

## Placement and references

- [Snapshot cambridge-2026-12-23, row 8306](../baseline.html#lot=F_760082_2962301&row=8306&dates=1) identifies building 266-20. The [overlap table](../data/building-parcel-overlaps.csv) places 100% of the footprint on map-lot 143-17, parcel F_760082_2962301, GlobalID `{96A11E0B-76FF-45C4-ABBF-81823A40CF7B}`. The parcel address is 1785 Cambridge St.
- [City of Cambridge GIS](https://www.cambridgema.gov/gis/3d/3ddata/buildngmodelobj), [model inventory](tiles/models.csv), tile E-3, CAM_MVTFN-DML7Y-S6PS8. CyberCity 3D with Harvard Planning modifications, Infotech imagery, catalog date April 14, 2010. The tower center is near (−777.64, −756.05) in local east and north US survey feet. The ridge runs about 2.85 ft south per 16.98 ft east. The drawing uses the model peak of 196.7 ft. The separate footprint peak of 210.2 ft remains on record.
- [Cambridge Historical Commission, 2023 Preservation Awards, pp. 77–93](https://www.cambridgema.gov/-/media/files/historicalcommission/pdf/awards_2023_slides_sm.pdf#page=77). Historical and restoration views distinguish the former clock tower from the present roof. The slate bands, spires and cresting follow the restoration views. Individual exposure dates are uncertain.
- [Chad Davis, Harvard University Memorial Hall](https://chaddavis.photography/harvard-university-memorial-hall/), April 16, 2024. The Cambridge Street elevation guides the entrance arches, inscription, rose window and tower openings.
- [City of Cambridge stairs](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_stairs) and [walls](https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_walls) in the same snapshot. [Stair matches](porch-matches.csv.gz) 8227 and 8315 flank the landing at the west end, beside retaining wall 1204. Stair 8174 is the small step outside the side porch. Stair 8173 runs between walls 3892 and 3893 at the east end. The data locates the outlines and gives no riser heights.
- Harvard University, [Loker Commons entrance photograph](https://bpb-us-e1.wpmucdn.com/websites.harvard.edu/dist/e/71/files/2022/04/LOWERLEV.jpeg), exposure date unknown. The view looking south shows the curved brick wall, light stone cap, handrails, lower doors and seven arches under the west window.
- Ryan Pflaum, [Memorial Hall side](https://commons.wikimedia.org/wiki/File:Harvard_University_Memorial_Hall_side.jpg), September 22, 2019, and Another Believer, [Cambridge, Massachusetts, no. 119](https://commons.wikimedia.org/wiki/File:Cambridge,_Massachusetts_%282019%29_-_119.jpg), November 9, 2019. These show the lower steps, ironwork and offset escapes flanking the center bay.

References checked December 26, 2026. Run `node --test viewer/memorial-hall.test.mjs` to check the match, dimensions, mesh buffers, stair openings, walking heights and picking. Recheck the row, pilot and parcel before carrying the drawing to another snapshot.
