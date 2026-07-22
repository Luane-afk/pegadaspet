from OSMPythonTools.overpass import Overpass

overpass = Overpass()

consulta = """
(
  node["amenity"="veterinary"](around:10000,-22.7592,-43.4508);
  way["amenity"="veterinary"](around:10000,-22.7592,-43.4508);
  relation["amenity"="veterinary"](around:10000,-22.7592,-43.4508);

  node["amenity"="animal_shelter"](around:10000,-22.7592,-43.4508);
  way["amenity"="animal_shelter"](around:10000,-22.7592,-43.4508);
  relation["amenity"="animal_shelter"](around:10000,-22.7592,-43.4508);
);
out center;
"""

resultado = overpass.query(consulta)

for local in resultado.elements():
    tags = local.tags()

    print("------------------------")
    print(tags.get("name", "Sem nome"))
    print(tags.get("amenity"))