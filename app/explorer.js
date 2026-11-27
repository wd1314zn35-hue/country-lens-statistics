'use strict';

const indicators = {
  life: { name: 'Life expectancy', code: 'SP.DYN.LE00.IN', unit: 'Years at birth', definition: 'The years a newborn would live if prevailing patterns of mortality stayed the same throughout life.' },
  gdp: { name: 'GDP per person', code: 'NY.GDP.PCAP.CD', unit: 'Current US dollars per person', definition: 'GDP divided by population, converted to current US dollars. Prices and exchange rates both affect comparisons across years.' },
  population: { name: 'Population', code: 'SP.POP.TOTL', unit: 'People, midyear estimate', definition: 'The de facto population at midyear. The world series is the published global aggregate.' },
  health: { name: 'Health spending', code: 'SH.XPD.CHEX.GD.ZS', unit: 'Current health expenditure, percent of GDP', definition: 'Current health expenditure as a share of GDP. A change in this share can reflect a change in spending, GDP, or both.' }
};
const years = Array.from({length:24}, (_, index) => 2000 + index);
const sections = ['profile','compare','sources'];
const $ = id => document.getElementById(id);
const nf = new Intl.NumberFormat('en-US', {maximumFractionDigits:1});
const compact = new Intl.NumberFormat('en-US', {notation:'compact',maximumFractionDigits:2});
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
function format(metric, value, short = false) {
  if (value == null) return 'Unavailable';
  if (metric === 'population') return short ? compact.format(value) : value.toLocaleString('en-US');
  if (metric === 'gdp') return usd.format(value);
  return nf.format(value) + (metric === 'health' ? '%' : ' yr');
}
function route(iso, metric, section) { return '#' + [iso,metric,section].join('/'); }
function selected() {
  const [iso, metric, section] = location.hash.slice(1).split('/');
  return { iso:Object.hasOwn(countrySeries,iso) ? iso : 'JPN', metric:Object.hasOwn(indicators,metric) ? metric : 'life', section:sections.includes(section) ? section : 'profile' };
}
function make(tag,text) {
  const node=document.createElement(tag);
  if (text != null) node.textContent=text;
  return node;
}
function chart(iso, metric) {
  const lines = iso === 'WLD' ? ['WLD'] : ['WLD',iso];
  const item = id => years.map(y=>countrySeries[id].series[y][metric]);
  const values = lines.flatMap(item).filter(Number.isFinite);
  const min = Math.min(...values), max = Math.max(...values);
  const range = max-min || Math.max(1,max*.1);
  const low = Math.max(0,min-range*.12), high = max+range*.12;
  const x = i=> 80+i*665/23, y=v=> 183-(v-low)*151/(high-low);
  const grid = Array.from({length:4},(_,i)=>{
    const v=low+i*(high-low)/3, py=y(v);
    return '<line x1="80" x2="747" y1="'+py+'" y2="'+py+'" stroke="#d7ded8"/><text x="71" y="'+(py+4)+'" text-anchor="end">'+format(metric,v,true)+'</text>';
  }).join('');
  let paths='';
  for (const id of lines) {
    let previousPoint=false, path='';
    for (const [i,v] of item(id).entries()) {
      if (v==null) { previousPoint=false; continue; }
      path+=(previousPoint?' L':' M')+x(i).toFixed(2)+' '+y(v).toFixed(2);
      previousPoint=true;
    }
    const reference=id==='WLD' && iso!=='WLD';
    paths+='<path d="'+path+'" fill="none" stroke="'+(reference?'#a34623':'#006554')+'" stroke-width="'+(reference?'2':'3.5')+'" '+(reference?'stroke-dasharray="6 4"':'')+'/>';
  }
  const dates=[0,5,10,15,20,23].map(i=>'<text x="'+x(i)+'" y="208" text-anchor="middle">'+years[i]+'</text>').join('');
  $('figure').innerHTML='<svg viewBox="0 0 795 219" role="img" aria-labelledby="trend-svg-title" fill="#52655e" font-size="13"><title id="trend-svg-title">'+indicators[metric].name+', 2000 to 2023. All observations are available in the annual data table.</title>'+grid+paths+dates+'</svg>';
}
function render() {
  const {iso,metric,section}=selected(), country=countrySeries[iso], info=indicators[metric];
  $('country').value=iso;
  $('country-name').textContent=country.name;
  document.title=country.name+' · '+info.name+' | Country Lens';
  $('headline').textContent=info.name+' in 2023: '+format(metric,country.series[2023][metric])+'. In 2000: '+format(metric,country.series[2000][metric])+'.';
  for (const link of document.querySelectorAll('[data-section]')) {
    link.href=route(iso,metric,link.dataset.section);
    link.toggleAttribute('aria-current',link.dataset.section===section);
    if(link.hasAttribute('aria-current')) link.setAttribute('aria-current','location');
  }
  $('cards').replaceChildren(...Object.entries(indicators).map(([key,entry])=>{
    const a=make('a'); a.href=route(iso,key,'profile'); a.className='metric';
    if(key===metric) a.setAttribute('aria-current','true');
    a.append(make('span',entry.name),make('strong',format(key,country.series[2023][key],true)));
    return a;
  }));
  $('plot-name').textContent=info.name;
  const legend=[make('span',country.name)];
  if (iso!=='WLD') {const world=make('span','World');world.className='world';legend.push(world);}
  $('legend').replaceChildren(...legend);
  $('definition').textContent=info.definition;
  $('unit').textContent=info.unit+' · World Development Indicators · 2000–2023';
  chart(iso,metric);
  const ranked=Object.entries(countrySeries).filter(([key])=>key!=='WLD').sort((a,b)=>b[1].series[2023][metric]-a[1].series[2023][metric]);
  const ceiling=ranked[0][1].series[2023][metric];
  $('ranking').replaceChildren(...ranked.map(([key,peer])=>{
    const el=make('div'), link=make('a',peer.name), track=make('span'), bar=make('span'), value=peer.series[2023][metric];
    el.className='rank'; if (key===iso) el.dataset.focus='';
    link.href=route(key,metric,'profile'); track.className='track'; bar.className='bar';
    bar.style.width=(100*value/ceiling)+'%';track.append(bar);
    el.append(link,track,make('strong',format(metric,value,true)));return el;
  }));
  $('export').href='downloads/'+metric+'.csv';
  $('caption').textContent=country.name+' and the world · '+info.unit;
  $('annual').replaceChildren(...years.slice().reverse().map(year=>{
    const row=make('tr'), th=make('th',year);th.scope='row';
    row.append(th,make('td',format(metric,country.series[year][metric])),make('td',format(metric,countrySeries.WLD.series[year][metric])));return row;
  }));
}
for (const [code,c] of Object.entries(countrySeries)) $('country').add(new Option(c.name,code));
for (const entry of Object.values(indicators)) {
  const li=make('li'), a=make('a',entry.name); a.href='https://data.worldbank.org/indicator/'+entry.code; li.append(a);$('sources-list').append(li);
}
$('country').addEventListener('change',()=>{const {metric}=selected();location.hash=route($('country').value,metric,'profile');});
function followRoute() {
  render();
  const section=selected().section;
  if (section==='profile') window.scrollTo(0,0);
  else $(section).scrollIntoView();
}
window.addEventListener('hashchange',followRoute);
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  $('profile').focus();
});
render();
if (location.hash && selected().section!=='profile') $(selected().section).scrollIntoView();
