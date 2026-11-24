# Coches clásicos icónicos: catálogo y fuentes de datos

> Documento de referencia para Classic Motor · Revisión: 23 de noviembre de 2026.
>
> **Alcance:** 54 entradas (50 referencias internacionales + 4 modelos españoles adicionales). Las fechas se refieren a la variante o familia indicada, y pueden variar según mercado, carrocería y fuente. No se han validado fichas técnicas individuales ni disponibilidad por modelo en las API.

## Índice

- [Catálogo de modelos](#catálogo-de-modelos)
- [Concursos y exposiciones](#concursos-y-exposiciones-de-referencia)
- [Museos y colecciones](#museos-y-colecciones)
- [API reales para recuperar datos](#api-públicas-y-documentadas-para-consultar-datos)
- [Ejemplos de integración](#ejemplos-de-integración)
- [Estrategia para Classic Motor](#estrategia-de-integración-para-classic-motor)

## Catálogo de modelos

Los enlaces en la columna «Búsqueda» abren una búsqueda general en Wikidata sobre el nombre exacto. **No equivalen a un identificador Wikidata verificado**; hay que resolver cada entidad antes de cargarla a una base de datos.

### Los diez grandes iconos

| Nº | Fabricante | Modelo / versión | Años orientativos | País / tradición | Búsqueda |
|---:|---|---|---|---|---|
| 1 | Mercedes-Benz | 300 SL Gullwing | 1954–1957 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=Mercedes-Benz%20300%20SL%20Gullwing) |
| 2 | Ferrari | 250 GTO | 1962–1964 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Ferrari%20250%20GTO) |
| 3 | Jaguar | E-Type Series 1 | 1961–1968 | Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=Jaguar%20E-Type%20Series%201) |
| 4 | Aston Martin | DB5 | 1963–1965 | Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=Aston%20Martin%20DB5) |
| 5 | Porsche | 911 clásico (primera generación) | desde 1963 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=Porsche%20911%20cl%C3%A1sico%20%28primera%20generaci%C3%B3n%29) |
| 6 | Lamborghini | Miura | 1966–1973 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Lamborghini%20Miura) |
| 7 | Bugatti | Type 57SC Atlantic | 1936–1938 | Francia | [Wikidata](https://www.wikidata.org/w/index.php?search=Bugatti%20Type%2057SC%20Atlantic) |
| 8 | Ford | GT40 | 1964–1969 | Estados Unidos / Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=Ford%20GT40) |
| 9 | Ferrari | F40 | 1987–1992 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Ferrari%20F40) |
| 10 | Citroën | DS | 1955–1975 | Francia | [Wikidata](https://www.wikidata.org/w/index.php?search=Citro%C3%ABn%20DS) |

### Pioneros y grandes clásicos de preguerra

| Nº | Fabricante | Modelo / versión | Años orientativos | País / tradición | Búsqueda |
|---:|---|---|---|---|---|
| 11 | Ford | Model T | 1908–1927 | Estados Unidos | [Wikidata](https://www.wikidata.org/w/index.php?search=Ford%20Model%20T) |
| 12 | Rolls-Royce | Silver Ghost | 1906–1926 | Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=Rolls-Royce%20Silver%20Ghost) |
| 13 | Bentley | 4½ Litre Blower | 1929–1931 | Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=Bentley%204%C2%BD%20Litre%20Blower) |
| 14 | Bugatti | Type 35 | 1924–1930 | Francia | [Wikidata](https://www.wikidata.org/w/index.php?search=Bugatti%20Type%2035) |
| 15 | Mercedes-Benz | 540K | 1936–1940 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=Mercedes-Benz%20540K) |
| 16 | Hispano-Suiza | H6 | 1919–1933 | España / Francia | [Wikidata](https://www.wikidata.org/w/index.php?search=Hispano-Suiza%20H6) |
| 17 | Alfa Romeo | 8C 2900 | 1935–1939 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Alfa%20Romeo%208C%202900) |
| 18 | Duesenberg | Model J | 1928–1937 | Estados Unidos | [Wikidata](https://www.wikidata.org/w/index.php?search=Duesenberg%20Model%20J) |
| 19 | Talbot-Lago | T150-C SS | 1937–1939 | Francia | [Wikidata](https://www.wikidata.org/w/index.php?search=Talbot-Lago%20T150-C%20SS) |
| 20 | BMW | 328 | 1936–1940 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=BMW%20328) |

### Edad de oro del automóvil

| Nº | Fabricante | Modelo / versión | Años orientativos | País / tradición | Búsqueda |
|---:|---|---|---|---|---|
| 21 | Porsche | 356 Speedster | 1954–1958 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=Porsche%20356%20Speedster) |
| 22 | Jaguar | XK120 | 1948–1954 | Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=Jaguar%20XK120) |
| 23 | Chevrolet | Corvette C1 | 1953–1962 | Estados Unidos | [Wikidata](https://www.wikidata.org/w/index.php?search=Chevrolet%20Corvette%20C1) |
| 24 | Mercedes-Benz | 300 SLR | 1955 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=Mercedes-Benz%20300%20SLR) |
| 25 | Ferrari | 250 GT California Spider | 1957–1963 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Ferrari%20250%20GT%20California%20Spider) |
| 26 | BMW | 507 | 1956–1959 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=BMW%20507) |
| 27 | Cadillac | Eldorado Biarritz | 1956–1960 | Estados Unidos | [Wikidata](https://www.wikidata.org/w/index.php?search=Cadillac%20Eldorado%20Biarritz) |
| 28 | Volkswagen | Beetle (Escarabajo) | 1938–2003 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=Volkswagen%20Beetle%20%28Escarabajo%29) |
| 29 | Mini | clásico | 1959–2000 | Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=Mini%20cl%C3%A1sico) |
| 30 | Chevrolet | Bel Air 1957 | 1957 | Estados Unidos | [Wikidata](https://www.wikidata.org/w/index.php?search=Chevrolet%20Bel%20Air%201957) |

### Diseño, competición y grandes deportivos

| Nº | Fabricante | Modelo / versión | Años orientativos | País / tradición | Búsqueda |
|---:|---|---|---|---|---|
| 31 | Ferrari | Dino 246 GT | 1969–1974 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Ferrari%20Dino%20246%20GT) |
| 32 | Alfa Romeo | 33 Stradale | 1967–1969 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Alfa%20Romeo%2033%20Stradale) |
| 33 | Shelby | Cobra 427 | 1965–1967 | Estados Unidos / Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=Shelby%20Cobra%20427) |
| 34 | Chevrolet | Corvette Sting Ray C2 | 1963–1967 | Estados Unidos | [Wikidata](https://www.wikidata.org/w/index.php?search=Chevrolet%20Corvette%20Sting%20Ray%20C2) |
| 35 | Ford | Mustang Fastback | 1965–1970 | Estados Unidos | [Wikidata](https://www.wikidata.org/w/index.php?search=Ford%20Mustang%20Fastback) |
| 36 | Toyota | 2000GT | 1967–1970 | Japón | [Wikidata](https://www.wikidata.org/w/index.php?search=Toyota%202000GT) |
| 37 | Lancia | Stratos HF | 1973–1978 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Lancia%20Stratos%20HF) |
| 38 | Lamborghini | Countach | 1974–1990 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Lamborghini%20Countach) |
| 39 | De Tomaso | Pantera | 1971–1992 | Italia / Estados Unidos | [Wikidata](https://www.wikidata.org/w/index.php?search=De%20Tomaso%20Pantera) |
| 40 | Ferrari | 365 GTB/4 Daytona | 1968–1973 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Ferrari%20365%20GTB/4%20Daytona) |

### Clásicos modernos y superdeportivos históricos

| Nº | Fabricante | Modelo / versión | Años orientativos | País / tradición | Búsqueda |
|---:|---|---|---|---|---|
| 41 | Ferrari | Testarossa | 1984–1991 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Ferrari%20Testarossa) |
| 42 | Porsche | 959 | 1986–1988 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=Porsche%20959) |
| 43 | Ferrari | 288 GTO | 1984–1987 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Ferrari%20288%20GTO) |
| 44 | BMW | M3 E30 | 1986–1991 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=BMW%20M3%20E30) |
| 45 | Audi | Sport quattro | 1984–1985 | Alemania | [Wikidata](https://www.wikidata.org/w/index.php?search=Audi%20Sport%20quattro) |
| 46 | Peugeot | 205 Turbo 16 | 1984–1986 | Francia | [Wikidata](https://www.wikidata.org/w/index.php?search=Peugeot%20205%20Turbo%2016) |
| 47 | Lancia | Delta HF Integrale | 1987–1994 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Lancia%20Delta%20HF%20Integrale) |
| 48 | Honda | NSX NA1 | 1990–1997 | Japón | [Wikidata](https://www.wikidata.org/w/index.php?search=Honda%20NSX%20NA1) |
| 49 | McLaren | F1 | 1992–1998 | Reino Unido | [Wikidata](https://www.wikidata.org/w/index.php?search=McLaren%20F1) |
| 50 | Lamborghini | Diablo | 1990–2001 | Italia | [Wikidata](https://www.wikidata.org/w/index.php?search=Lamborghini%20Diablo) |

### Clásicos españoles adicionales

| Nº | Fabricante | Modelo / versión | Años orientativos | País / tradición | Búsqueda |
|---:|---|---|---|---|---|
| 51 | Pegaso | Z-102 | 1951–1958 | España | [Wikidata](https://www.wikidata.org/w/index.php?search=Pegaso%20Z-102) |
| 52 | Hispano-Suiza | H6C | década de 1920 | España / Francia | [Wikidata](https://www.wikidata.org/w/index.php?search=Hispano-Suiza%20H6C) |
| 53 | SEAT | 600 | 1957–1973 | España | [Wikidata](https://www.wikidata.org/w/index.php?search=SEAT%20600) |
| 54 | SEAT | 124 Sport Coupé | 1970–1975 | España | [Wikidata](https://www.wikidata.org/w/index.php?search=SEAT%20124%20Sport%20Coup%C3%A9) |

**Nota sobre duplicidades:** Hispano-Suiza H6 (familia) y H6C (variante), Corvette C1 y C2, Ferrari 250 GTO y 250 GT California Spider, y otros modelos de una misma marca se mantienen como fichas diferentes intencionadamente.

## Concursos y exposiciones de referencia

| Evento | País | Sitio oficial / catálogo | API pública para fichas de vehículos |
|---|---|---|---|
| Pebble Beach Concours d'Elegance | EE. UU. | [pebblebeachconcours.net](https://www.pebblebeachconcours.net/) | **No confirmada**. Consultar resultados e historias publicadas en la web. |
| Concorso d'Eleganza Villa d'Este | Italia | [concorsodeleganzavilladeste.com](https://www.concorsodeleganzavilladeste.com/) | **No confirmada**. |
| Chantilly Arts & Élégance | Francia | [chantillyartsetelegance.com](https://www.chantillyartsetelegance.com/en/) | **No confirmada**. |
| The Amelia Concours d'Elegance | EE. UU. | [ameliaconcours.com](https://ameliaconcours.com/) | **No confirmada**. |
| Salon Privé Concours | Reino Unido | [salonpriveconcours.com](https://www.salonpriveconcours.com/) | **No confirmada**. |
| Goodwood Revival | Reino Unido | [Goodwood Revival](https://www.goodwood.com/motorsport/goodwood-revival/) · [Lista de participantes 2026](https://www.goodwood.com/motorsport/goodwood-revival/entry-list/) | **No se ha confirmado API pública documentada**. La lista web sí presenta vehículos y participantes. Que exista `api.goodwood.com` sirviendo páginas web **no demuestra** que exista un servicio JSON público. |
| Rétromobile Paris | Francia | [retromobile.com](https://retromobile.com/en) | **No confirmada**. |

> «No confirmada» significa que **no se identificó documentación pública de una API oficial para consultar modelos o sus fichas**; no significa que los organizadores carezcan de servicios internos, privados o bajo convenio.

## Museos y colecciones

| Museo | País | Colección / sitio oficial | API pública específica del museo |
|---|---|---|---|
| Louwman Museum | Países Bajos | [Colección de automóviles](https://www.louwmanmuseum.nl/en/collections/automobiles) | **No confirmada**; catálogo web con modelos y años. |
| Cité de l'Automobile | Francia | [Sitio oficial](https://www.musee-automobile.fr/) | **No confirmada**. |
| Mercedes-Benz Museum | Alemania | [Museo oficial](https://www.mercedes-benz.com/en/art-and-culture/museum/) | **No confirmada**. |
| Petersen Automotive Museum | EE. UU. | [Museo oficial](https://www.petersen.org/) | **No confirmada**. |
| Museo Nazionale dell'Automobile (MAUTO) | Italia | [Sitio oficial](https://www.museoauto.com/) | **No confirmada**. |
| National Motor Museum, Beaulieu | Reino Unido | [Sitio oficial](https://nationalmotormuseum.org.uk/) | **No confirmada**. |

**Importante:** No confundir «catálogo consultable en web» con «API REST de acceso público». Para publicar reproducciones, fotografías y descripciones de un museo, verificar también condiciones de uso, derechos y atribuciones.

## API públicas y documentadas para consultar datos

Estas API **no pertenecen a los concursos listados**: son fuentes complementarias, consultables por desarrolladores, útiles para enriquecer fichas de automóviles históricos. La disponibilidad y precisión varía por vehículo.

### 1. Wikidata — entidades, relaciones y metadatos estructurados

- Documentación: https://www.wikidata.org/wiki/Wikidata:Data_access
- SPARQL: https://query.wikidata.org/sparql
- Interfaz de consultas: https://query.wikidata.org/
- Wikibase REST API: https://www.wikidata.org/wiki/Wikidata:REST_API
- Uso: buscar modelos, identificar entidades, extraer fabricante, origen, fechas, imágenes y referencias **cuando consten en la ficha**.
- Acceso: consultas públicas; respetar límites de uso e identificar el cliente adecuadamente.
- Precaución: Wikidata es colaborativa; las propiedades y el grado de detalle son irregulares.

**Ejemplo: búsqueda SPARQL por etiqueta (descubrimiento, no ficha validada)**

```sparql
SELECT ?item ?itemLabel WHERE {
  ?item rdfs:label ?name .
  FILTER(LANG(?name) = "en")
  FILTER(CONTAINS(LCASE(STR(?name)), "jaguar e-type"))
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
}
LIMIT 20
```

**Consulta HTTP:** `GET https://query.wikidata.org/sparql?query=<SPARQL_URL_ENCODED>&format=json`

### 2. Wikimedia Commons — imágenes, autores y licencias

- Documentación: https://commons.wikimedia.org/wiki/Commons:API/MediaWiki
- API de búsqueda y metadatos: https://commons.wikimedia.org/w/api.php
- Parámetros útiles: `action=query`, `generator=search`, `gsrsearch`, `gsrnamespace=6`, `prop=imageinfo`, `iiprop=url|extmetadata|mime`, `format=json`.
- Uso: importar **candidatos** de imágenes con URL, página de origen, autor, licencia y atribución.
- Precaución: **no publicar automáticamente** imágenes sin revisión de licencia, contenido, identidad correcta del modelo y requisitos de atribución. Los metadatos pueden estar incompletos o equivocados.

**Ejemplo de endpoint de búsqueda:**

```text
https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=Jaguar%20E-Type&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url%7Cextmetadata%7Cmime&format=json&origin=*
```

### 3. Europeana — patrimonio fotográfico y documental europeo

- Portal de API: https://www.europeana.eu/en/apis
- Documentación Search API: https://europeana.atlassian.net/wiki/spaces/EF/pages/2385739812/Search
- Search API: `https://api.europeana.eu/record/v2/search.json`
- Acceso: requiere credenciales de Europeana (API key o mecanismo de autenticación pertinente).
- Uso: fotografías históricas, archivos digitalizados, carteles, documentos y objetos de patrimonio.
- Precaución: la existencia de un registro **no garantiza** foto descargable o reutilización libre. Revisar los derechos por objeto.

**Ejemplo ilustrativo** (sustituir el valor):

```text
GET https://api.europeana.eu/record/v2/search.json?query=Jaguar%20E-Type&rows=10&wskey=TU_API_KEY
```

### 4. Smithsonian Open Access — objetos históricos y colecciones

- Documentación / registro: https://www.si.edu/openaccess/devtools
- GitHub oficial: https://github.com/Smithsonian/smithsonian-openaccess
- Servicio REST: `https://api.si.edu/openaccess/api/v1.0/search`
- Acceso: requiere API key gestionada mediante api.data.gov.
- Uso: objetos catalogados y material histórico de sus instituciones; **no es un catálogo universal de automóviles**.
- Precaución: puede no contener un vehículo concreto y no todas las fichas tendrán fotografías con los derechos necesarios.

**Ejemplo ilustrativo:**

```text
GET https://api.si.edu/openaccess/api/v1.0/search?q=automobile&api_key=TU_API_KEY
```

## Ejemplos de integración

### cURL de búsqueda en Commons

```bash
curl -G 'https://commons.wikimedia.org/w/api.php' \
  --data-urlencode 'action=query' \
  --data-urlencode 'generator=search' \
  --data-urlencode 'gsrsearch=Ferrari 250 GTO' \
  --data-urlencode 'gsrnamespace=6' \
  --data-urlencode 'gsrlimit=10' \
  --data-urlencode 'prop=imageinfo' \
  --data-urlencode 'iiprop=url|extmetadata|mime' \
  --data-urlencode 'format=json'
```

### cURL de consulta estructurada en Wikidata

```bash
curl -G 'https://query.wikidata.org/sparql' \
  --data-urlencode 'query=SELECT ?item WHERE { ?item rdfs:label "Ferrari F40"@en } LIMIT 5' \
  --data-urlencode 'format=json' \
  -H 'Accept: application/sparql-results+json' \
  -H 'User-Agent: ClassicMotorResearch/1.0 (contacto: configurar-antes-de-usar)'
```

## Estrategia de integración para Classic Motor

1. **Catálogo maestro local (MySQL):** guardar modelos aprobados, no depender en vivo de API externas para cada visita.
2. **Identificación:** buscar entidades de Wikidata y registrar el QID solo tras comprobar que coincide con modelo y generación.
3. **Enriquecimiento:** importar datos estructurados con procedencia, fecha de consulta y estado «pendiente de revisión».
4. **Imágenes:** usar tu importador Commons, conservar autor, URL fuente, tipo de licencia y URL de licencia; mantener `publicada=false` y `licenciaVerificada=false` hasta revisión humana.
5. **Archivo cultural:** usar Europeana y Smithsonian para ampliar la narrativa histórica; respetar los derechos de cada pieza.
6. **Concursos y museos:** enlazar artículos y fichas oficiales como **fuentes editoriales**, sin asumir disponibilidad de JSON ni hacer scraping masivo sin comprobar condiciones de acceso.
7. **Esquema sugerido:** `vehiculos`, `imagenes_vehiculo`, `fuentes_vehiculo` (tipo, URL, entidad externa, fechaConsulta, licencia, estadoRevision) y `apariciones_evento` (vehículo, evento, edición, premio, URL de respaldo).
8. **Normalización:** distinguir fabricante, familia, generación, variante y vehículo concreto expuesto. Una participación en concurso pertenece normalmente al **ejemplar** y año de edición, no necesariamente a toda la gama.

### Fuentes documentales para revisar

- Wikidata — Data access: https://www.wikidata.org/wiki/Wikidata:Data_access
- Wikimedia Commons — API MediaWiki: https://commons.wikimedia.org/wiki/Commons:API/MediaWiki
- Wikimedia Commons — metadatos: https://commons.wikimedia.org/wiki/Commons:Machine-readable_data
- Europeana — API Documentation: https://europeana.atlassian.net/wiki/spaces/EF/pages/2385313793/Europeana+API+Documentation
- Smithsonian — Developer Tools: https://www.si.edu/openaccess/devtools
- Goodwood — lista oficial de inscritos: https://www.goodwood.com/motorsport/goodwood-revival/entry-list/
- Louwman Museum — colección pública: https://www.louwmanmuseum.nl/en/collections/automobiles

---

*Esta recopilación no afirma que todos los vehículos dispongan de registros en cada API ni que la API o el contenido de un museo permita reutilización comercial. Verificar fichas y licencias antes de importar a producción.*
