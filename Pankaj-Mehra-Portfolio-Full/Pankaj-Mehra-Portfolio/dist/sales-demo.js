const categories = {
  'Wireless Headphones':'Electronics', 'Bluetooth Speaker':'Electronics', 'Running Shoes':'Sports',
  'Yoga Mat':'Sports', 'Coffee Mug':'Home', 'Laptop Stand':'Electronics', 'Water Bottle':'Sports',
  'Desk Lamp':'Home', 'Phone Case':'Electronics', 'Kitchen Scale':'Home'
};
const products = Object.keys(categories);
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'];
const money = cents => (cents / 100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const integer = limit => Math.floor(Math.random()*limit);
function simulate(){
  return Array.from({length:500},(_,i)=>{
    const product=products[integer(products.length)], price=Math.round((10+Math.random()*140)*100);
    const quantity=1+integer(5), date=new Date(Date.UTC(2024,0,1+integer(244))).toISOString().slice(0,10);
    return {id:'ORD-'+String(i+1).padStart(4,'0'),customer:'CUST-'+(1+integer(200)),product,
      category:categories[product],quantity,price,date,revenue:quantity*price};
  });
}
function group(rows,key){
  const groups=new Map();
  for(const row of rows){
    const name=row[key], entry=groups.get(name) || {name,revenue:0,quantity:0};
    entry.revenue+=row.revenue; entry.quantity+=row.quantity; groups.set(name,entry);
  }
  return [...groups.values()].sort((a,b)=>b.revenue-a.revenue);
}
function table(title,heads,rows){
  return '<div class="scroll"><table><caption>'+title+'</caption><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function monthlyChart(values,bars){
  const peak=Math.max(...values,1), coords=values.map((v,i)=>[54+i*51,137-v/peak*109]);
  const label=v=>bars?String(Math.round(v)):money(v).replace(/\.00$/,'');
  const guides=[0,.5,1].map(f=>'<path stroke="#d8ded9" d="M48 '+(137-f*109)+'h382"/><text x="45" y="'+(141-f*109)+'" text-anchor="end">'+label(peak*f)+'</text>').join('');
  const marks=bars?coords.map(([x,y])=>'<rect x="'+(x-10)+'" y="'+y+'" width="20" height="'+(137-y)+'" fill="#edab35"/>').join(''):
    '<polyline fill="none" stroke="#127d77" stroke-width="3" points="'+coords.map(p=>p.join(',')).join(' ')+'"/>'+coords.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#127d77"/>').join('');
  return '<svg class="chart" viewBox="0 0 445 166" role="img" aria-label="'+(bars?'Monthly order counts':'Monthly revenue in USD')+'; exact values in analysis tables" font-size="10">'+guides+marks+coords.map(([x],i)=>'<text x="'+x+'" y="157" text-anchor="middle">'+months[i]+'</text>').join('')+'</svg>';
}
function render(){
  const rows=simulate(), ranked=group(rows,'product').slice(0,5), cats=group(rows,'category');
  const total=rows.reduce((sum,r)=>sum+r.revenue,0), monthly=months.map(()=>({revenue:0,orders:0}));
  for(const r of rows){const m=monthly[Number(r.date.slice(5,7))-1];m.revenue+=r.revenue;m.orders++;}
  const metrics=[['Total revenue',money(total)],['Orders',rows.length],['Average order value',money(total/rows.length)],['Top product by revenue',ranked[0].name],['Top category by revenue',cats[0].name]];
  const colors=['#269a90','#f2bf40','#6988bb'];let offset=0;
  const gradient=cats.map((c,i)=>{const start=offset;offset+=100*c.revenue/total;return colors[i]+' '+start+'% '+offset+'%';}).join(',');
  const panel=(name,content)=>'<article><h2>'+name+'</h2>'+content+'</article>';
  const totalsTable=(title,items)=>table(title,['Name','Revenue','Units'],items.map(r=>[r.name,money(r.revenue),r.quantity]));
  document.querySelector('#results').innerHTML='<div class="metrics">'+metrics.map(([k,v])=>'<article>'+k+'<strong>'+v+'</strong></article>').join('')+'</div><div class="grid">'+
    panel('Top five products by revenue',ranked.map(r=>'<div class="row"><span>'+r.name+'</span><b>'+money(r.revenue)+'</b></div><div class="bar" style="width:'+100*r.revenue/ranked[0].revenue+'%"></div>').join(''))+
    panel('Revenue by category','<div class="pie" style="background:conic-gradient('+gradient+')"></div>'+cats.map((r,i)=>'<div class="row"><span><i class="swatch" style="background:'+colors[i]+'"></i>'+r.name+'</span><b>'+(100*r.revenue/total).toFixed(1)+'%</b></div>').join(''))+
    panel('Monthly revenue',monthlyChart(monthly.map(m=>m.revenue),false))+panel('Orders per month',monthlyChart(monthly.map(m=>m.orders),true))+
    '</div><details><summary>Analysis tables</summary>'+totalsTable('Top five products',ranked)+totalsTable('Category performance',cats)+table('Monthly trends',['Month','Revenue','Orders'],monthly.map((m,i)=>[months[i],money(m.revenue),m.orders]))+
    '</details><details><summary>First 10 orders</summary>'+table('Generated order preview',['Order','Customer','Product','Category','Units','Unit price','Date','Revenue'],rows.slice(0,10).map(r=>[r.id,r.customer,r.product,r.category,r.quantity,money(r.price),r.date,money(r.revenue)]))+'</details>';
}
document.querySelector('#generate').addEventListener('click',render);
render();
