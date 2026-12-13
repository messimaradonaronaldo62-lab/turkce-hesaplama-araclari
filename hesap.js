/* 47XPRO hesaplama araçları: tüm hesaplar tarayıcıda yapılır */
function $(i){return document.getElementById(i)}
function num(v){v=String(v).trim().replace(/\s/g,'');if(v.indexOf(',')>-1)v=v.replace(/\./g,'').replace(',','.');return parseFloat(v)}
function tl(x){return x.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL'}
function show(h){var r=$('sonuc');r.innerHTML=h;r.className='result show'}
function err(m){show('<span class="err">'+m+'</span>')}
function row(a,b){return '<div class="row"><span>'+a+'</span><span>'+b+'</span></div>'}

function kdv(){var t=num($('tutar').value),o=num($('oran').value),m=$('mod').value;
if(isNaN(t)||isNaN(o)||t<0||o<0)return err('Geçerli tutar ve oran girin.');
var hariç,dahil,k;
if(m==='haric'){hariç=t;k=t*o/100;dahil=t+k}else{dahil=t;hariç=t/(1+o/100);k=dahil-hariç}
show('<p>'+(m==='haric'?'KDV dahil tutar':'KDV hariç tutar')+'</p><div class="big">'+tl(m==='haric'?dahil:hariç)+'</div>'+row('KDV hariç tutar',tl(hariç))+row('KDV tutarı (%'+o.toLocaleString('tr-TR')+')',tl(k))+row('KDV dahil tutar',tl(dahil)))}

function kredi(){var P=num($('anapara').value),f=num($('faiz').value),n=parseInt($('vade').value,10),v=num($('vergi').value);
if(isNaN(v))v=0;
if(isNaN(P)||isNaN(f)||isNaN(n)||P<=0||f<0||n<1||n>600)return err('Geçerli tutar, faiz ve vade girin.');
var r=f/100*(1+v/100),tak=r===0?P/n:P*r/(1-Math.pow(1+r,-n)),top=tak*n,bal=P,rows='';
for(var i=1;i<=n;i++){var fa=bal*r,an=tak-fa;bal=Math.max(0,bal-an);if(n<=120||i<=24||i===n)rows+='<tr><td>'+i+'</td><td>'+tl(tak)+'</td><td>'+tl(an)+'</td><td>'+tl(fa)+'</td><td>'+tl(bal)+'</td></tr>'}
show('<p>Aylık taksit</p><div class="big">'+tl(tak)+'</div>'+row('Toplam geri ödeme',tl(top))+row('Toplam faiz (vergi dahil)',tl(top-P))+row('Etkin aylık faiz','%'+(r*100).toFixed(3).replace('.',','))+'<div class="tw"><table><tr><th>Ay</th><th>Taksit</th><th>Anapara</th><th>Faiz</th><th>Kalan borç</th></tr>'+rows+'</table></div>')}

function ymd(a,b){var y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();
if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(m<0){y--;m+=12}return [y,m,d]}
function gun(a,b){return Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5)}

function yas(){var d=new Date($('dogum').value),bv=$('bugun').value,b=bv?new Date(bv):new Date();
if(isNaN(d)||isNaN(b))return err('Geçerli bir doğum tarihi girin.');
if(b<d)return err('Hesap tarihi doğum tarihinden önce olamaz.');
var x=ymd(d,b),yd=gun(d,b),nx=new Date(b.getFullYear(),d.getMonth(),d.getDate());
if(nx<=b&&!(nx.getTime()===new Date(b.getFullYear(),b.getMonth(),b.getDate()).getTime()))nx=new Date(b.getFullYear()+1,d.getMonth(),d.getDate());
var kalan=gun(b,nx);
show('<p>Yaşınız</p><div class="big">'+x[0]+' yıl '+x[1]+' ay '+x[2]+' gün</div>'+row('Yaşadığınız toplam gün',yd.toLocaleString('tr-TR'))+row('Yaşadığınız toplam hafta',Math.floor(yd/7).toLocaleString('tr-TR'))+row('Sonraki doğum gününe',kalan===0?'Bugün doğum gününüz!':kalan+' gün kaldı'))}

function tarih(){var a=new Date($('t1').value),b=new Date($('t2').value);
if(isNaN(a)||isNaN(b))return err('İki tarihi de girin.');
var sw=false;if(b<a){var t=a;a=b;b=t;sw=true}
var x=ymd(a,b),g=gun(a,b);
show('<p>Tarih farkı'+(sw?' (tarihler yer değiştirdi)':'')+'</p><div class="big">'+x[0]+' yıl '+x[1]+' ay '+x[2]+' gün</div>'+row('Toplam gün',g.toLocaleString('tr-TR'))+row('Toplam hafta',Math.floor(g/7).toLocaleString('tr-TR')+' hafta '+(g%7)+' gün')+row('Toplam ay (yaklaşık)',(x[0]*12+x[1]).toLocaleString('tr-TR')+' ay '+x[2]+' gün'))}

/* Maaş: 2026 parametreleri */
var MAAS={asg:33030,sgk:.14,isz:.01,tavan:297270,damga:.00759,dil:[[190000,.15],[400000,.20],[1500000,.27],[5300000,.35],[Infinity,.40]]};
function gv(m){var p=0,t=0;for(var i=0;i<MAAS.dil.length;i++){var u=MAAS.dil[i][0];if(m>p){t+=(Math.min(m,u)-p)*MAAS.dil[i][1]}p=u}return t}
function yil(b){var cm=0,as=0,out=[],asm=MAAS.asg-Math.min(MAAS.asg,MAAS.tavan)*(MAAS.sgk+MAAS.isz),ad=MAAS.asg*MAAS.damga;
for(var i=1;i<=12;i++){var s=Math.min(b,MAAS.tavan),sg=s*MAAS.sgk,iz=s*MAAS.isz,mt=b-sg-iz,p=gv(cm);cm+=mt;var vergi=gv(cm)-p;
var pa=gv(as);as+=asm;var ist=gv(as)-pa,g=Math.max(0,vergi-ist),d=Math.max(0,b*MAAS.damga-ad);
out.push({ay:i,sg:sg,iz:iz,gv:g,dv:d,net:b-sg-iz-g-d})}return out}
function maas(){var t=num($('tutar').value),m=$('mod').value;if(isNaN(t)||t<=0)return err('Geçerli bir tutar girin.');
var b=t;if(m==='net'){var lo=t,hi=t*3;for(var k=0;k<60;k++){var mid=(lo+hi)/2;if(yil(mid)[0].net<t)lo=mid;else hi=mid}b=(lo+hi)/2}
var y=yil(b),AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],tn=0,rows='';
y.forEach(function(r,i){tn+=r.net;rows+='<tr><td>'+AY[i]+'</td><td>'+tl(r.sg)+'</td><td>'+tl(r.iz)+'</td><td>'+tl(r.gv)+'</td><td>'+tl(r.dv)+'</td><td>'+tl(r.net)+'</td></tr>'});
show((m==='net'?'<p>Ocak ayında '+tl(t)+' net için gereken brüt maaş</p><div class="big">'+tl(b)+'</div>':'<p>Ocak ayı net maaş</p><div class="big">'+tl(y[0].net)+'</div>')+row('Brüt maaş',tl(b))+row('Aralık ayı net maaş',tl(y[11].net))+row('Yıllık toplam net',tl(tn))+'<div class="tw"><table><tr><th>Ay</th><th>SGK</th><th>İşsizlik</th><th>Gelir vergisi</th><th>Damga</th><th>Net</th></tr>'+rows+'</table></div>')}
