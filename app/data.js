// National statistics dataset
// Source: World Bank World Development Indicators (CC BY 4.0), via api.worldbank.org
// Population, GDP, GDP per capita, area: 2024. Life expectancy at birth: 2023.
// Density (people per km2) computed as population / area.
const COUNTRIES = [
  {
    "iso": "IND",
    "name": "India",
    "region": "South Asia",
    "population": 1450935791,
    "gdp": 3760813470500,
    "gdpPerCapita": 2592,
    "lifeExpectancy": 72.0,
    "areaKm2": 3287263,
    "density": 441.4
  },
  {
    "iso": "CHN",
    "name": "China",
    "region": "East Asia",
    "population": 1408975000,
    "gdp": 18729668435848,
    "gdpPerCapita": 13293,
    "lifeExpectancy": 78.0,
    "areaKm2": 9562910,
    "density": 147.3
  },
  {
    "iso": "USA",
    "name": "United States",
    "region": "North America",
    "population": 340003797,
    "gdp": 29298013000000,
    "gdpPerCapita": 86170,
    "lifeExpectancy": 78.4,
    "areaKm2": 9831510,
    "density": 34.6
  },
  {
    "iso": "IDN",
    "name": "Indonesia",
    "region": "Southeast Asia",
    "population": 283487931,
    "gdp": 1396301788461,
    "gdpPerCapita": 4925,
    "lifeExpectancy": 71.1,
    "areaKm2": 1916906,
    "density": 147.9
  },
  {
    "iso": "PAK",
    "name": "Pakistan",
    "region": "South Asia",
    "population": 251269164,
    "gdp": 371747087751,
    "gdpPerCapita": 1479,
    "lifeExpectancy": 67.6,
    "areaKm2": 796100,
    "density": 315.6
  },
  {
    "iso": "NGA",
    "name": "Nigeria",
    "region": "West Africa",
    "population": 232679478,
    "gdp": 252261880140,
    "gdpPerCapita": 1084,
    "lifeExpectancy": 54.5,
    "areaKm2": 923768,
    "density": 251.9
  },
  {
    "iso": "BRA",
    "name": "Brazil",
    "region": "South America",
    "population": 211998573,
    "gdp": 2185821610689,
    "gdpPerCapita": 10311,
    "lifeExpectancy": 75.8,
    "areaKm2": 8510420,
    "density": 24.9
  },
  {
    "iso": "BGD",
    "name": "Bangladesh",
    "region": "South Asia",
    "population": 173562364,
    "gdp": 450119432068,
    "gdpPerCapita": 2593,
    "lifeExpectancy": 74.7,
    "areaKm2": 147570,
    "density": 1176.1
  },
  {
    "iso": "RUS",
    "name": "Russia",
    "region": "Europe",
    "population": 143669648,
    "gdp": 2186462268813,
    "gdpPerCapita": 14962,
    "lifeExpectancy": 73.3,
    "areaKm2": 17125190,
    "density": 8.4
  },
  {
    "iso": "ETH",
    "name": "Ethiopia",
    "region": "East Africa",
    "population": 132059767,
    "gdp": 149740297952,
    "gdpPerCapita": 1134,
    "lifeExpectancy": 67.3,
    "areaKm2": 1129818,
    "density": 116.9
  },
  {
    "iso": "MEX",
    "name": "Mexico",
    "region": "North America",
    "population": 130861007,
    "gdp": 1830489311088,
    "gdpPerCapita": 13988,
    "lifeExpectancy": 75.1,
    "areaKm2": 1957193,
    "density": 66.9
  },
  {
    "iso": "JPN",
    "name": "Japan",
    "region": "East Asia",
    "population": 123975371,
    "gdp": 4190008188358,
    "gdpPerCapita": 33797,
    "lifeExpectancy": 84.0,
    "areaKm2": 377974,
    "density": 328.0
  },
  {
    "iso": "EGY",
    "name": "Egypt",
    "region": "North Africa",
    "population": 116538258,
    "gdp": 389059910593,
    "gdpPerCapita": 3338,
    "lifeExpectancy": 71.6,
    "areaKm2": 1001450,
    "density": 116.4
  },
  {
    "iso": "PHL",
    "name": "Philippines",
    "region": "Southeast Asia",
    "population": 115843670,
    "gdp": 461671157904,
    "gdpPerCapita": 3985,
    "lifeExpectancy": 69.8,
    "areaKm2": 300000,
    "density": 386.1
  },
  {
    "iso": "COD",
    "name": "DR Congo",
    "region": "Central Africa",
    "population": 109276265,
    "gdp": 75716176105,
    "gdpPerCapita": 693,
    "lifeExpectancy": 61.9,
    "areaKm2": 2345410,
    "density": 46.6
  },
  {
    "iso": "VNM",
    "name": "Viet Nam",
    "region": "Southeast Asia",
    "population": 100987686,
    "gdp": 476324572783,
    "gdpPerCapita": 4717,
    "lifeExpectancy": 74.6,
    "areaKm2": 331338,
    "density": 304.8
  },
  {
    "iso": "IRN",
    "name": "Iran",
    "region": "West Asia",
    "population": 91567738,
    "gdp": 475252089215,
    "gdpPerCapita": 5190,
    "lifeExpectancy": 77.7,
    "areaKm2": 1745150,
    "density": 52.5
  },
  {
    "iso": "TUR",
    "name": "T\u00fcrkiye",
    "region": "West Asia",
    "population": 85518661,
    "gdp": 1359123768774,
    "gdpPerCapita": 15893,
    "lifeExpectancy": 77.2,
    "areaKm2": 785350,
    "density": 108.9
  },
  {
    "iso": "DEU",
    "name": "Germany",
    "region": "Western Europe",
    "population": 83516593,
    "gdp": 4685592577804,
    "gdpPerCapita": 56104,
    "lifeExpectancy": 81.0,
    "areaKm2": 357680,
    "density": 233.5
  },
  {
    "iso": "THA",
    "name": "Thailand",
    "region": "Southeast Asia",
    "population": 71668011,
    "gdp": 529385520941,
    "gdpPerCapita": 7387,
    "lifeExpectancy": 76.4,
    "areaKm2": 513115,
    "density": 139.7
  },
  {
    "iso": "GBR",
    "name": "United Kingdom",
    "region": "Northern Europe",
    "population": 69281000,
    "gdp": 3695539513534,
    "gdpPerCapita": 53341,
    "lifeExpectancy": 81.2,
    "areaKm2": 243610,
    "density": 284.4
  },
  {
    "iso": "TZA",
    "name": "Tanzania",
    "region": "East Africa",
    "population": 68560157,
    "gdp": 79235713444,
    "gdpPerCapita": 1193,
    "lifeExpectancy": 67.0,
    "areaKm2": 945500,
    "density": 72.5
  },
  {
    "iso": "FRA",
    "name": "France",
    "region": "Western Europe",
    "population": 68551653,
    "gdp": 3160442622465,
    "gdpPerCapita": 46103,
    "lifeExpectancy": 82.8,
    "areaKm2": 606410,
    "density": 113.0
  },
  {
    "iso": "ZAF",
    "name": "South Africa",
    "region": "Southern Africa",
    "population": 64007187,
    "gdp": 401144998373,
    "gdpPerCapita": 6267,
    "lifeExpectancy": 66.1,
    "areaKm2": 1219602,
    "density": 52.5
  },
  {
    "iso": "ITA",
    "name": "Italy",
    "region": "Southern Europe",
    "population": 58952704,
    "gdp": 2383435562458,
    "gdpPerCapita": 40430,
    "lifeExpectancy": 83.4,
    "areaKm2": 302070,
    "density": 195.2
  },
  {
    "iso": "KEN",
    "name": "Kenya",
    "region": "East Africa",
    "population": 56432944,
    "gdp": 120397537849,
    "gdpPerCapita": 2133,
    "lifeExpectancy": 63.6,
    "areaKm2": 591970,
    "density": 95.3
  },
  {
    "iso": "MMR",
    "name": "Myanmar",
    "region": "Southeast Asia",
    "population": 54500091,
    "gdp": 74068349523,
    "gdpPerCapita": 1359,
    "lifeExpectancy": 66.9,
    "areaKm2": 676578,
    "density": 80.6
  },
  {
    "iso": "COL",
    "name": "Colombia",
    "region": "South America",
    "population": 52886363,
    "gdp": 420504033143,
    "gdpPerCapita": 7951,
    "lifeExpectancy": 77.7,
    "areaKm2": 1140619,
    "density": 46.4
  },
  {
    "iso": "KOR",
    "name": "South Korea",
    "region": "East Asia",
    "population": 51751065,
    "gdp": 1875388209406,
    "gdpPerCapita": 36239,
    "lifeExpectancy": 83.4,
    "areaKm2": 100460,
    "density": 515.1
  },
  {
    "iso": "SDN",
    "name": "Sudan",
    "region": "North Africa",
    "population": 50448963,
    "gdp": 49672435513,
    "gdpPerCapita": 985,
    "lifeExpectancy": 66.3,
    "areaKm2": 1878000,
    "density": 26.9
  },
  {
    "iso": "ESP",
    "name": "Spain",
    "region": "Southern Europe",
    "population": 48848840,
    "gdp": 1725671652742,
    "gdpPerCapita": 35327,
    "lifeExpectancy": 83.9,
    "areaKm2": 505981,
    "density": 96.5
  },
  {
    "iso": "ARG",
    "name": "Argentina",
    "region": "South America",
    "population": 45696159,
    "gdp": 638365455340,
    "gdpPerCapita": 13970,
    "lifeExpectancy": 77.4,
    "areaKm2": 2780400,
    "density": 16.4
  },
  {
    "iso": "CAN",
    "name": "Canada",
    "region": "North America",
    "population": 41262329,
    "gdp": 2270076189683,
    "gdpPerCapita": 55016,
    "lifeExpectancy": 81.6,
    "areaKm2": 15634410,
    "density": 2.6
  },
  {
    "iso": "MAR",
    "name": "Morocco",
    "region": "North Africa",
    "population": 38081173,
    "gdp": 160610994054,
    "gdpPerCapita": 4153,
    "lifeExpectancy": 75.3,
    "areaKm2": 446550,
    "density": 85.3
  },
  {
    "iso": "UKR",
    "name": "Ukraine",
    "region": "Eastern Europe",
    "population": 37860221,
    "gdp": 190833835445,
    "gdpPerCapita": 5392,
    "lifeExpectancy": 73.4,
    "areaKm2": 603550,
    "density": 62.7
  },
  {
    "iso": "POL",
    "name": "Poland",
    "region": "Eastern Europe",
    "population": 36559233,
    "gdp": 917767106146,
    "gdpPerCapita": 25104,
    "lifeExpectancy": 78.3,
    "areaKm2": 313940,
    "density": 116.5
  },
  {
    "iso": "SAU",
    "name": "Saudi Arabia",
    "region": "West Asia",
    "population": 35300280,
    "gdp": 1254140800000,
    "gdpPerCapita": 35528,
    "lifeExpectancy": 78.7,
    "areaKm2": 2149690,
    "density": 16.4
  },
  {
    "iso": "PER",
    "name": "Peru",
    "region": "South America",
    "population": 34217848,
    "gdp": 291751523018,
    "gdpPerCapita": 8526,
    "lifeExpectancy": 77.7,
    "areaKm2": 1285215,
    "density": 26.6
  },
  {
    "iso": "AUS",
    "name": "Australia",
    "region": "Oceania",
    "population": 27194286,
    "gdp": 1757022451652,
    "gdpPerCapita": 64610,
    "lifeExpectancy": 83.1,
    "areaKm2": 7741220,
    "density": 3.5
  },
  {
    "iso": "CHL",
    "name": "Chile",
    "region": "South America",
    "population": 19764771,
    "gdp": 329260633698,
    "gdpPerCapita": 16659,
    "lifeExpectancy": 81.2,
    "areaKm2": 756556,
    "density": 26.1
  },
  {
    "iso": "NLD",
    "name": "Netherlands",
    "region": "Western Europe",
    "population": 17993485,
    "gdp": 1213936238063,
    "gdpPerCapita": 67465,
    "lifeExpectancy": 81.9,
    "areaKm2": 41540,
    "density": 433.2
  },
  {
    "iso": "CHE",
    "name": "Switzerland",
    "region": "Western Europe",
    "population": 9005582,
    "gdp": 969919786394,
    "gdpPerCapita": 107702,
    "lifeExpectancy": 84.2,
    "areaKm2": 41290,
    "density": 218.1
  },
  {
    "iso": "SGP",
    "name": "Singapore",
    "region": "Southeast Asia",
    "population": 6036860,
    "gdp": 572877260178,
    "gdpPerCapita": 94897,
    "lifeExpectancy": 83.1,
    "areaKm2": 735,
    "density": 8206.7
  },
  {
    "iso": "NOR",
    "name": "Norway",
    "region": "Northern Europe",
    "population": 5572279,
    "gdp": 500886328034,
    "gdpPerCapita": 89889,
    "lifeExpectancy": 83.0,
    "areaKm2": 624500,
    "density": 8.9
  },
  {
    "iso": "NZL",
    "name": "New Zealand",
    "region": "Oceania",
    "population": 5290000,
    "gdp": 261497198363,
    "gdpPerCapita": 49432,
    "lifeExpectancy": 81.8,
    "areaKm2": 267710,
    "density": 19.8
  }
];
const WORLD = {"population": 8140897523, "gdp": 111669432109121};
const DATA_SOURCE = 'World Bank World Development Indicators';
const DATA_YEARS = { population: 2024, gdp: 2024, gdpPerCapita: 2024, lifeExpectancy: 2023, areaKm2: 2024 };
