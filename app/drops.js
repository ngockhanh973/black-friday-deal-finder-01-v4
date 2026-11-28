// drops.js — the deal log itself. Every row is one price-drop event.
//
// A row reads, in order: id, verdict index, name, category index, store
// index, sale price, usual price, last night's price (null when the price
// did not move overnight), freshness (0 carried over, 1 new today, 2
// re-checked today), promo code, 90-day tracker floor (null when no
// tracker knows one), mid-trail prices, the dates those mids were seen,
// the store-by-store comparison, the source that showed the price, the
// one-line evidence for the verdict, a note, and a condition.
// The floor is the 90-day tracker low, null when unknown.

export const CK1 = '27 Nov 2026, 23:20 +07';
export const CK2 = '28 Nov 2026, 11:30 +07';
export const DOOR_END = '28 Nov, 11:59 p.m. CT';

export const CATS = ['Tech','Gaming','Home','Beauty','Fashion','Fitness','Tools','Smart Home','Toys'];
export const STORES = [
  ['Amazon','https://www.amazon.com/s?k='],
  ['Best Buy','https://www.bestbuy.com/site/searchpage.jsp?st='],
  ['Target','https://www.target.com/s?searchTerm='],
  ['Walmart','https://www.walmart.com/search?q='],
  ['Samsung','https://www.samsung.com/us/search/?searchvalue='],
  ['B&H','https://www.bhphotovideo.com/c/search?q='],
  ['Newegg','https://www.newegg.com/p/pl?d='],
  ['Woot','https://www.woot.com/search?query='],
  ["Kohl's",'https://www.kohls.com/search.jsp?search='],
  ['ShopSimon','https://www.shopsimon.com/search?q='],
  ['Costco','https://www.costco.com/CatalogSearch?dept=All&keyword='],
  ['Apple Store','https://www.apple.com/us/search/'],
  ['Nike','https://www.nike.com/w?q='],
];
export const VERDICTS = ['new-low','strong','routine','inflated'];

const LOG = [
['airpods-pro-3',0,'Apple AirPods Pro 3',0,0,149,249,null,2,'',149,[179,169.99],['19 Nov','22 Nov'],[[0,149],[1,149],[2,149.99],[3,149.99]],'9to5Toys','Cheapest ever: $179 (19 Nov), $169.99 (22 Nov), $149 since 23 Nov.','',''],
['apple-watch-series-12-42',0,'Apple Watch Series 12, 42mm GPS',0,0,299,399,null,2,'',299,null,null,[[0,299],[3,299]],'9to5Toys','All-time low — $100 under list; 46mm is $349.','',''],
['macbook-air-m5-13',0,'Apple MacBook Air 13-inch, M5, 16GB / 512GB',0,0,999,1299,null,2,'',999,[1049],['19-26 Nov'],[[0,999],[1,999],[3,1049]],'9to5Toys','$1,049 at Best Buy all week, $999 now at Amazon and Best Buy.','Midnight was $989.10 at Amazon on 23 Nov.',''],
['airtag-2-single',0,'Apple AirTag 2, single',0,0,18,29,null,2,'P',18,null,null,[[0,18],[11,29]],'9to5Toys','All-time low for one tag; the 4-pack is $80.','',''],
['sony-wh1000xm5',1,'Sony WH-1000XM5 noise cancelling headphones',0,1,169.99,398,null,2,'F',169.99,null,null,null,'The Shortcut','$228 under list — cheapest XM5 tracked this season.','','Pickup'],
['bose-quietcomfort-2',1,'Bose QuietComfort headphones, 2nd gen',0,1,199,359,null,0,'',null,null,null,null,'Slickdeals','44% off list, close to the lowest tracked price.','',''],
['beats-solo-4',0,'Beats Solo 4 on-ear headphones',0,2,79.99,199.99,null,2,'',79.99,[99.99],['Before'],null,'The Verge','New low: $99.99 at Best Buy before, $79.99 at Target now.','',''],
['galaxy-s26-fe',1,'Samsung Galaxy S26 FE 5G, 6.7-inch',0,1,499.99,699.99,null,2,'',null,null,null,null,'Best Buy',"Best Buy's listing shows $200 off the $699.99 list.",'','No trade-in'],
['pixel-11-pro-256',1,'Google Pixel 11 Pro, unlocked, 256GB, Obsidian',0,0,749,1099,null,0,'',null,null,null,null,'Slickdeals','31% off; $350 under the $1,099 list on Amazon.','','Prime Visa 10% back'],
['tcl-65-tv',1,'TCL 65-inch 4K TV',0,1,229.99,469.99,null,2,'F',null,null,null,null,'Best Buy','Best Buy lists $240 off. A 65-inch 4K set under $230.','',''],
['hisense-98-qd5',0,'Hisense 98-inch QD5 Hi-QLED 4K Fire TV, 2026 model',0,1,799.99,2500,null,2,'F',799.99,null,null,null,'Slickdeals','68% off list. Front-page deal at $799.99, free shipping.','',''],
['hisense-qd5-55',0,'Hisense 55-inch QD5 Hi-QLED 4K Roku TV, 2026 model',0,1,179.99,379.99,null,0,'F',179.99,[299.99],['Before'],null,'Slickdeals','Lowest ever at Best Buy: $299.99 before, $379.99 comp.','55QD5SR Roku TV; open-box $159.99.',''],
['samsung-9100-pro-2tb',1,'Samsung 9100 Pro 2TB NVMe SSD, PCIe 5.0',0,1,350,680,null,0,'',null,null,null,null,'Slickdeals','48% off; $330 under the $680 list.','',''],
['dualsense-controller',1,'PlayStation DualSense wireless controller',0,0,54,74,null,2,'',null,null,null,null,"Tom's Guide",'Was $74, now $54 — 27% off the standard controller.','',''],
['elden-ring-ps5',1,'Elden Ring, PlayStation 5',1,0,20,50,null,0,'',null,null,null,null,'Slickdeals','60% off; a $50 PS5 game at $20.','',''],
['sonos-arc-ultra',0,'Sonos Arc Ultra soundbar, Dolby Atmos',0,0,849,1099,null,0,'',849,null,null,null,'The Verge','New low — $250 off list at Amazon, Best Buy and Sonos.','',''],
['galaxy-s26-ultra-256',1,'Samsung Galaxy S26 Ultra, 256GB, unlocked',0,0,949.99,1400,1049,2,'',null,null,null,null,'The Shortcut','Cut $99.01 overnight: $1,049 last night, $949.99 today.','',''],
['lenovo-legion-pro-7i',1,'Lenovo Legion Pro 7i gaming laptop',0,5,3999.99,5299.99,null,2,'',null,null,null,null,'Benzinga','$1,300 off list at B&H Photo.','',''],
['msi-crosshair-16',0,'MSI Crosshair 16 laptop, QHD+ 240Hz, RTX 5060, 16GB, 1TB',0,3,1199,2099,null,0,'',1199,null,null,null,'Slickdeals','42% off a 240Hz RTX 5060 laptop — deepest cut yet.','',''],
['aoc-agon-qd-oled',1,'AOC AGON Pro 27-inch 1440p 240Hz QD-OLED monitor',0,0,297.49,350,null,0,'',null,null,null,null,'Slickdeals','15% off a 240Hz QD-OLED — cheapest OLED entry.','',''],
['viofo-a229-plus',1,'VIOFO A229 Plus front and rear dash cam, STARVIS 2',0,0,159.99,209.99,null,0,'',null,null,null,null,'Slickdeals','Front + rear STARVIS 2 cam; $50 off, +373 votes.','',''],
['ryzen-5800x3d-bundle',1,'AMD Ryzen 7 5800X3D + B550 board + 32GB RAM + 1TB SSD bundle',0,6,439,878,null,0,'',null,null,null,null,'Slickdeals','50% off — the CPU alone costs more than this kit.','B550, 32GB DDR4, 1TB SSD.','Free shipping over $99'],
['hisense-c2-ultra',1,'Hisense C2 Ultra triple-laser 4K smart projector',0,1,1500,2500,null,0,'',null,null,null,null,'Slickdeals','40% off the triple-laser 4K projector.','',''],
['sony-wh1000xm4',2,'Sony WH-1000XM4 noise cancelling headphones',0,0,188,300,null,0,'',178,null,null,null,'Slickdeals','Hits $188 often; its low is about $178.','Black. XM5 is $169.99 at Best Buy.',''],
['jbl-flip-6',3,'JBL Flip 6 portable Bluetooth speaker',0,0,114.95,129.95,null,0,'',84,null,null,null,'Keepa','Only 12% under list — 37% above its ~$84 low.','',''],
['switch-2-mario-kart-bundle',2,'Nintendo Switch 2 + Mario Kart World bundle',1,2,499.99,549.99,null,2,'',null,null,null,[[2,499.99],[3,499],[10,519.99]],'PhillyVoice','Only $50 off a $550 bundle; Walmart matches at $499.','Digital Mario Kart + 3 mo Online.','Through 5 Dec'],
['castlevania-belmont-ps5',1,'Castlevania: Belmont\'s Curse, Midnight Edition, PS5',1,3,15,40,null,0,'',null,null,null,null,'Slickdeals','62% off; Walmart front-page game deal at $15.','',''],
['sonic-x-shadow-switch2',1,'Sonic X Shadow Generations, Switch 2 game-key card',1,0,15,50,null,0,'',null,null,null,null,'Slickdeals','70% off; a $50 Switch 2 game at $15.','',''],
['xbox-forza-controller',1,'Xbox Wireless Controller, Forza Horizon 6 Limited Edition',1,3,49,84,null,0,'',null,null,null,null,'Slickdeals','41% off the limited edition — standard price.','',''],
['steelseries-arctis-nova-7',1,'SteelSeries Arctis Nova 7 wireless gaming headset',1,7,64.99,200,null,0,'',null,null,null,null,'Slickdeals','67% off; a $200 headset at $64.99 on Woot.','','Ships from Woot'],
['dyson-v12-detect-slim',1,'Dyson V12 Detect Slim cordless vacuum',2,3,429.99,729.99,null,0,'',null,null,null,null,'ComicBook','$300 under list at Walmart.','',''],
['shark-powerdetect-speed',1,'Shark PowerDetect Speed cordless stick vacuum',2,1,199.99,499.99,null,2,'',null,null,null,null,'Best Buy','Best Buy lists $300 off; 60% off list.','',''],
['roomba-104',1,'iRobot Roomba 104 2-in-1 vacuum & mop robot',2,0,199.99,450,null,0,'',null,null,null,null,'Slickdeals','55% off; self-emptying robot at $199.99.','',''],
['roomba-105',3,'iRobot Roomba 105 robot vacuum',2,0,149,299.99,null,0,'',133,null,null,null,'Keepa',"'50% off' — yet $149 or less on ~3 of 4 days.",'',''],
['ninja-blendsense',1,'Ninja Kitchen System with BlendSense',2,0,179,249,null,0,'',null,null,null,null,'neeshu','$70 under list at Amazon.','',''],
['eufy-omni-c28',0,'Eufy Omni C28 robot vacuum and mop',2,0,379.99,799.99,null,0,'CWS24C28200NEW1',379.99,null,null,null,'The Verge','New low — $420 off list at Amazon, Best Buy, Eufy.','Code WS24C28200NEW1 at Eufy direct.',''],
['cuisinart-fp5',1,'Cuisinart 5-Cup Chop & Shred Food Processor, FP-5',2,0,41.99,70,null,0,'',null,null,null,null,'Slickdeals','40% off the 5-cup chopper; front page.','',''],
['keurig-k-duo-gen2',3,'Keurig K-Duo Gen 2 single-serve and carafe coffee maker',2,0,129.99,219.99,null,0,'',101,null,null,null,'Keepa',"'41% off' — but its 12-month low is about $101.",'',''],
['dyson-hot-cool-hf1',1,'Dyson Hot+Cool HF1 rapid-react heater fan',2,1,300,500,null,0,'',null,null,null,null,'Slickdeals','40% off the heater fan that also cools.','',''],
['stanley-quencher-40',2,'Stanley Quencher H2.0 tumbler, 40 oz',2,0,29.97,45,null,0,'',27,null,null,null,'Keepa','33% off list, but its 12-month low is ~$27.','',''],
['sensi-st55',3,'Emerson Sensi ST55 Wi-Fi smart thermostat',7,0,74.22,129.99,null,0,'',65,null,null,null,'Smart Home Perfected',"43% off, yet it sold near $74 most of the year.",'',''],
['dyson-corrale',1,'Dyson Corrale hair straightener',3,8,349,449,null,0,'',null,null,null,null,"Kohl's",'Dyson hair tools from $349 at Kohl\'s, list $449.','','Black Friday Week'],
['adidas-runfalcon-5',1,'Adidas Runfalcon 5 running shoes, men\'s',4,9,18,65,null,0,'',null,null,null,null,'Slickdeals','72% off list at ShopSimon. Cloud White colour.','','Sizes vary'],
['garmin-forerunner-265',1,'Garmin Forerunner 265 running watch',5,0,299.99,449.99,null,0,'',null,null,null,null,'The Verge','$150 off; matches the best price to date.','265 and 265S both $299.99.',''],
['galaxy-watch-8',0,'Samsung Galaxy Watch 8, 40mm Bluetooth',5,0,199.99,299.99,null,2,'',199.99,null,null,[[0,199.99],[1,199.99]],'Android Police','Lowest price ever, say Android Police and Tech Advisor.','40mm Bluetooth; 44mm $229.99.',''],
['apple-watch-se-3-40',1,'Apple Watch SE 3, 40mm GPS',5,0,179,249,null,2,'',null,null,null,[[0,179],[2,179.99],[3,199]],'Slickdeals','28% off; 40mm GPS at $179, 44mm at $209.','',''],
['leatherman-charge-tti',0,'Leatherman Charge+ TTI multi-tool, titanium handles',6,0,100,200,null,0,'',100,null,null,null,'Slickdeals','50% off with titanium handles — deepest cut yet.','',''],
['lego-polaroid',1,'LEGO Ideas Polaroid OneStep SX-70 set, 516 pieces',8,0,45,80,null,0,'',null,null,null,null,'Slickdeals','43% off the 516-piece LEGO Ideas Polaroid set.','',''],
['apple-watch-ultra-4',0,'Apple Watch Ultra 4, Natural Titanium',5,0,649,799,null,2,'',649,null,null,null,'9to5Toys','New all-time low — $150 off list, first cut this far.','',''],
['macbook-neo-13',1,'Apple MacBook Neo 13-inch, A18 Pro, 256GB',0,0,599.99,699,null,2,'',null,null,null,[[0,599.99],[2,649]],'MacRumors',"First $100 cut on Apple's new entry laptop; Target lists $649.",'',''],
['airpods-max-2',0,'Apple AirPods Max 2, H2 chip',0,0,419,549,null,1,'',419,null,null,[[0,419],[2,429.99]],'9to5Toys','$130 off — one of the best Max prices ever tracked.','',''],
['macbook-pro-m6-14',0,'Apple MacBook Pro 14-inch, M6, 16GB / 1TB',0,0,1749,1999,null,1,'',1749,null,null,null,'9to5Toys','$250 off, all-time low on the brand-new M6 Pro.','',''],
['mac-mini-m6',1,'Apple Mac mini, M6, 16GB / 256GB',0,0,779,899,null,1,'',null,null,null,null,'9to5Toys','$120 off the new M6 mini.','',''],
['ipad-mini-oled',0,'Apple iPad mini, OLED, A20 Pro',0,0,599,699,null,1,'',599,null,null,null,'9to5Toys','All-time low on the just-released OLED iPad mini.','',''],
['macbook-air-m5-15',1,'Apple MacBook Air 15-inch, M5, 16GB / 512GB',0,0,1199,1499,null,1,'',null,null,null,null,'9to5Toys','$300 off the 15-inch M5 Air.','',''],
['macbook-air-m5-13-1tb',1,'Apple MacBook Air 13-inch, M5, 16GB / 1TB',0,0,1199,1599,null,1,'',null,null,null,null,'9to5Toys','$400 off the 1TB M5 Air — the deepest Air cut this year.','',''],
['macbook-neo-512',1,'Apple MacBook Neo 13-inch, A18 Pro, 512GB',0,0,699,799,null,1,'',null,null,null,null,'9to5Toys','$100 off the 512GB Neo, live again this morning.','',''],
['beats-360',0,'Beats 360 wireless over-ear headphones',0,2,249,349,null,1,'',249,null,null,null,'9to5Toys','All-time low — $100 off the new Beats 360.','',''],
['sony-wh1000xm6',1,'Sony WH-1000XM6 noise cancelling headphones',0,1,348,458,null,1,'',null,null,null,null,'YouTube Live Check',"24% off the new XM6, read off Best Buy's live page.",'',''],
['lg-b6-oled-65',1,'LG 65-inch B6 OLED 4K Smart TV, 2026 model',0,0,999.99,1999.99,null,1,'',null,null,null,null,'StealProfit',"Half off a current-year OLED — the week's headline TV.",'',''],
['asus-rog-xg32',1,'ASUS ROG Strix XG32UCWG 32-inch 4K OLED gaming monitor',0,0,598.99,896,null,1,'',null,null,null,null,'StealProfit','$297 off a 4K OLED that doubles as a console screen.','',''],
['hp-omnibook-5',1,'HP OmniBook 5 14-inch 2K OLED touchscreen laptop',0,1,449.99,799.99,null,1,'F',null,null,null,null,'Best Buy','$350 off; still a Best Buy Doorbuster this morning.','','Doorbuster ends 28 Nov'],
['iphone-air',1,'Apple iPhone Air',0,1,799,1099,null,1,'',null,null,null,null,'The Shortcut','$300 off the thinnest iPhone at Best Buy.','',''],
['iphone-16e-straight-talk',1,'Straight Talk Apple iPhone 16e, 128GB, locked',0,3,199,349,null,1,'',null,null,null,null,'Slickdeals','42% off the 128GB iPhone 16e on Straight Talk.','','Locked to Straight Talk'],
['nike-free-metcon-7',1,'Nike Free Metcon 7 men\'s training shoes',4,12,62,125,null,1,'',null,null,null,null,'Slickdeals','Half price at Nike, free shipping.','Light Pumice / Slate / Black / Silver.',''],
['dji-osmo-action-4',1,'DJI Osmo Action 4 Essential Combo, 4K/120fps',0,0,155,239,null,1,'',null,null,null,null,'Slickdeals','35% off the waterproof 4K action cam, front page.','',''],
['lego-animal-crossing',1,'LEGO Animal Crossing Creative Houses: Seasons of Fun, 814 pieces',8,0,44,90,null,1,'',null,null,null,null,'Slickdeals','51% off the 814-piece Animal Crossing set.','',''],
['dyson-v9',1,'Dyson V9 Motorbar cordless stick vacuum',2,2,269.99,599.99,null,1,'',null,null,null,null,'StealProfit','55% off — the safer Dyson pick for most homes.','',''],
['dyson-v15',1,'Dyson V15 Detect cordless vacuum',2,1,599.99,899.99,null,1,'',null,null,null,null,'YouTube Live Check',"33% off the V15, read off Best Buy's live page.",'',''],
['logitech-mx-master-4',1,'Logitech MX Master 4 wireless mouse with haptics',0,7,71.99,120,null,1,'',null,null,null,null,'Slickdeals','40% off the new MX Master 4 at Woot.','',''],
['bose-qc-anc-167',1,'Bose QuietComfort ANC over-ear headphones',0,0,167,359,null,1,'',null,null,null,null,'Slickdeals','53% off — $32 under the $199 Best Buy price last night.','',''],
['ghost-of-yotei-ps5',1,'Ghost of Yotei, PlayStation 5',1,1,49.99,69.99,null,1,'',null,null,null,null,'YouTube Live Check',"29% off, read off Best Buy's live page.",'',''],
['ghost-of-tsushima-ps5',1,'Ghost of Tsushima Director\'s Cut, PlayStation 5',1,0,29.99,69.99,null,1,'',null,null,null,null,'StealProfit','57% off — one of the best PS5 games at about $30.','',''],
['spider-man-2-ps5',1,"Marvel's Spider-Man 2, PlayStation 5",1,3,30,69.99,null,1,'',null,null,null,null,'StealProfit','57% off at Walmart, about $30 for a top PS5 game.','',''],
['silent-hill-2-ps5',1,'Silent Hill 2, PlayStation 5',1,0,20,30,null,1,'',null,null,null,null,'Slickdeals','33% off, front page this morning.','',''],
['meta-quest-3s',1,'Meta Quest 3S, 128GB',1,3,297,349.99,null,1,'',null,null,null,null,'The Shortcut','$53 off the 128GB Quest 3S at Walmart.','',''],
['beats-studio-pro',0,'Beats Studio Pro wireless headphones',0,3,99,299,null,1,'',99,null,null,null,'The Shortcut','67% off — the best gaming audio deal of the weekend.','',''],
['xbox-controller-ice-breaker',1,'Microsoft Xbox Wireless Controller, Ice Breaker Special Edition',1,0,49,80,null,1,'',null,null,null,null,'Slickdeals','39% off the Ice Breaker special edition, front page.','',''],
['apple-watch-series-11-46',0,'Apple Watch Series 11, GPS + Cellular, 46mm, Natural Titanium',5,3,399.50,799,null,1,'',399.50,null,null,null,'Slickdeals','Half price — 49% off the cellular 46mm with Milanese loop.','Natural Titanium, Milanese Loop S/M.',''],
['dyson-360-vis-nav',1,'Dyson 360 Vis Nav robot vacuum',2,0,279.99,999.99,null,1,'',null,null,null,null,'StealProfit',"72% off Dyson's robot vacuum — the steepest Dyson cut.",'',''],
];

function decodeRow(row) {
  const [id,v,name,ci,si,sale,usual,lastNight,fresh,promo,floor,mids,midDates,cmp,src,ev,note,cond] = row;
  return {
    id,verdict:VERDICTS[v],name,cat:CATS[ci],store:STORES[si][0],sale,usual,lastNight,fresh,promo,floor,
    trail:[usual,...(mids || []),sale],
    labels:['List',...((midDates || []).map((d) => d)),'28 Nov'],
    compare:cmp ? cmp.map(([s,p]) => ({store:STORES[s][0],price:p})) : null,
    url:STORES[si][1] + encodeURIComponent(name.split(',')[0]),
    source:src,evidence:ev,note,cond,
  };
}

export const deals = LOG.map(decodeRow);
export const WAR_IDS = ['airpods-pro-3','macbook-air-m5-13','galaxy-watch-8','apple-watch-se-3-40','switch-2-mario-kart-bundle','airtag-2-single','macbook-neo-13','airpods-max-2'];
