# Country Lens

Explore how eight countries changed from 2000 to 2023. Switch among life expectancy, population, GDP per person and health expenditure. Each profile plots the selected indicator beside the world series, ranks the eight countries in 2023 and includes an annual data table and downloadable CSV.

## Open the atlas

Download or clone this repository and open `app/index.html`. All data, charts and downloads are local. The source links open the original World Bank indicator pages when an internet connection is available. The country selector, four indicator links and section links update the URL so that a particular view can be bookmarked.

For example, `app/index.html#JPN/life/profile` shows Japan's life expectancy, and `app/index.html#DEU/health/compare` compares the share of GDP spent on health. The numbers behind every chart are available under **Sources → Annual data for this profile**.

## Coverage and attribution

Brazil, China, Germany, India, Japan, Mexico, South Africa, the United States and the World Bank's published world aggregate. This is a selected comparison group. Downloaded 27 November 2026 from the World Development Indicators API (source 2), 24 annual observations per series. Values are displayed in rounded form and retained at source precision in the downloads. No regional aggregate or rank is calculated from missing observations in this snapshot.

| Indicator | Unit and source |
| --- | --- |
| Population | People at midyear. [SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL) |
| GDP per person | Current US dollars, affected by prices and exchange rates. [NY.GDP.PCAP.CD](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD) |
| Life expectancy | Years at birth. [SP.DYN.LE00.IN](https://data.worldbank.org/indicator/SP.DYN.LE00.IN) |
| Current health spending | Percentage of GDP. [SH.XPD.CHEX.GD.ZS](https://data.worldbank.org/indicator/SH.XPD.CHEX.GD.ZS) |

Example source query: [Japan, life expectancy, 2000–2023](https://api.worldbank.org/v2/country/JPN/indicator/SP.DYN.LE00.IN?date=2000%3A2023&format=json&source=2). Data are credited to the World Bank and the providers identified in each indicator's metadata. See the [World Bank data terms](https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets). Code is available under the MIT license.

## make.fun output

`main.ts` is the kit's Node.js entry point. With three or four genuine JPEG/PNG renders of the site under `screenshots/`, run `node main.ts` with the environment variable `MAKEFUN_OUTPUT_DIR` pointing to an empty output directory. The vendored library writes the dossier. `shots.json` lists three suggested views. The source repository does not include private build chats or an entry receipt.
