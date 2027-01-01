import urllib.request as u,json
meta=json.load(u.urlopen('https://www.geoboundaries.org/api/current/gbOpen/ZAF/ADM1/'))
geo=json.load(u.urlopen(meta['simplifiedGeometryGeoJSON']))
paths={}
for feature in geo['features']:
 g=feature['geometry']
 polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
 name=feature['properties']['shapeName'].replace('Nothern Cape','Northern Cape')
 paths[name]=''
 for poly in polys:
  for ring in poly:
   if min(x for x,y in ring)>34: continue
   pts=[(round((x-16)*34),round((-y-22)*38)) for x,y in ring]
   pts=[(x,y) for i,(x,y) in enumerate(pts) if not i or pts[i-1]!=(x,y)]
   if len(pts)>3:paths[name]+='M'+' '.join(str(x)+','+str(y) for x,y in pts)+'Z'
 print(name,len(paths[name]))
assert len(paths)==9
json.dump(paths,open('apps/web/src/map.json','w'))


