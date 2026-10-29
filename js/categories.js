/* Divisa — Twelve70 category vocabulary (item names only).
 * Source: Twelve70 outfit calculator category pages, retrieved by
 * clicking into TOP / OUTERWEAR / BOTTOM / FOOTWEAR.
 * Counts: TOP 64, OUTERWEAR 68, BOTTOM 34, FOOTWEAR 122 = 288 total.
 * Gender is NOT stored per item here; see js/gender.js — classifyAud()
 * tags each name male / female / unisex at runtime, so the same
 * catalogue can be filtered per selected gender. */
(function () {
  var CATEGORIES = [
    {
      id: "TOP",
      label: "TOP",
      filters: ["New", "T-Shirts", "Hoodies", "Sportswear", "Casual Shirts", "Formal Shirts", "Knitwear"],
      items: ["Baja Hoodie","Baseball Tee","Breton Sweater","Cable Knit Cardigan","Cable Knit Crewneck Sweater","Cable Knit Shawl Collar Cardigan","Cable Knit Shawl Collar Sweater","Cable Knit Turtleneck","Camp Collar Shirt","Cardigan","Collared Sweater","Corduroy Overshirt","Corduroy Shirt","Crew Neck Sweater","Crew Neck Sweatshirt","Flannel Shirt","Full Zip Sweater","Hawaiian Shirt","Henley","Hooded Shirt","Hoodie","Knitted Blazer","Knitted Polo","Knitted Shirt","Linen Shirt","Long Sleeve Camp Collar Shirt","Long Sleeve Pocket T-Shirt","Long Sleeve Polo","Long Sleeve T-Shirt","Mandarin Collar Pop-Over Shirt","Mandarin Collar Shirt","Military Shirt","Military Sweater","Mock Neck Sweater","Overshirt","Oxford Shirt","Pajama Shirt","Pocket T-Shirt","Polo Shirt","Pop-Over Shirt","Quarter Zip Sweater","Rugby Shirt","Shawl Collar Cardigan","Shawl Collar Sweater","Shirt","Short Sleeve Henley","Shortsleeve Rugby Shirt","Shortsleeve Shirt","Sleeveless T-Shirt","T-Shirt","Tank Top","Tennis Sweater","Tennis Vest","Track Jacket","Tunic Shirt","Turtleneck","V-Neck Sweater","V-Neck T-Shirt","V-Neck Vest","Western Shirt","Work Shirt","Zip-Up Hoodie","Zip Cardigan","Zip Cardigan Vest"]
    },
    {
      id: "OUTERWEAR",
      label: "OUTERWEAR",
      filters: ["New", "Formal Jacket", "Vests", "Light Jackets", "Heavy Jackets"],
      items: ["Anorak","Balmacaan Coat","Blouson","Bomber","Cafe Racer","Car Coat","Chesterfield Coat","Chore Jacket","Coaches Jacket","Collared Leather Jacket","Corduroy Sherpa Trucker Jacket","Corduroy Sports Jacket","Corduroy Trucker Jacket","Cowichan Sweater","Doublebreasted Corduroy Jacket","Doublebreasted Jacket","Doublebreasted Peacoat","Doublebreasted Topcoat","Double Rider","Down Jacket","Down Liner","Down Overshirt","Down Parka","Down Vest","Duffle Coat","Fishtail Parka","Flannel Overshirt","Fleece Jacket","Fleece Vest","Flight Jacket","Full Zip Jacket","Gilet","Harrington","Hooded Down Jacket","Hooded Leather Jacket","Hooded Trucker Jacket","Leather Blazer","Long Down Parka","M-65","Ma-2 Bomber","Mackintosh","Mechanic Jacket","N-1 Deck Jacket","Noragi","Overcoat","Poncho","Puffer Jacket","Quilted Bomber","Quilted Jacket","Quilted Vest","Rain Jacket","Robe Coat","Safari Jacket","Shearling","Shearling Coat","Sherpa Trucker Jacket","Ski Jacket","Souvenir Jacket","Sport Jacket","Teddy Jacket","Topcoat","Trench Coat","Trucker Jacket","Trucker Vest","Utility Vest","Varsity Jacket","Waxed Hunting Jacket","Windbreaker"]
    },
    {
      id: "BOTTOM",
      label: "BOTTOM",
      filters: ["New", "Formal Pants", "Shorts", "Casual Pants"],
      items: ["Athletic Shorts","Baggy Cargo Pants","Cargo Pants","Cargo Shorts","Carpenter Pants","Chinos","Climbing Pants","Corduroy Pants","Double Front Pants","Drawstring Shorts","Drawstring Trousers","Fatigue Pants","Fisherman Pants","Fleece Pants","Gurkha Pants","Gurkha Shorts","Jeans","Joggers","Kilt","Linen Pants","Parachute Pants","Pleated Shorts","Pleated Trousers","Quilted Down Pants","Sarong","Shorts","Ski Pants","Sweatpants","Sweatshorts","Track Pants","Trousers","Wide Leg Jeans","Wide Leg Jean Shorts","Wide Leg Trousers"]
    },
    {
      id: "FOOTWEAR",
      label: "FOOTWEAR",
      filters: ["New", "Casual Dress Shoe", "Casual Shoes", "Boots", "Sandal", "Loafers", "Dress Shoes", "Sneakers"],
      items: ["Af1 High","Af1 Low","Aj1 High","Aj4","Athletic Sneakers","Belgian Loafers","Belgian Tassel Loafers","Blazer High","Boat Shoes","Boost 350 V1","Brogue Boots","Brogues","Bucks","Campus","Canvas High Sneakers","Canvas Low Sneakers","Cap Toe Boots","Cap Toe Derbies","Chelsea Boots","Chukkas","Clogs","Combat Boots","Cowboy Boots","Creepers","Crocs","Derbies","Desert Boots","Doc Martens Boots","Doc Martens Derbies","Double Monkstrap","Driving Moccasins","Duck Boots","Duck Shoes","Dunk High","Dunk Low","Engineer Boots","Espadrilles","Fisherman Sandals","Flip Flops","Foamposites","Gazelles","Geobasket","German Army Trainers","German Army Trainers Mid","Hamburg","Harness Boots","High Sneakers","Hiking Boots","Hiking Sandals","Hiking Sneakers","Horsebit Loafers","Huarache Sandals","Jodhpur Boots","Kiltie Loafers","Knu Skool","Loafer Sneakers","Logger Boot","Low Sneakers","Low Wallabees","Lug Sole Boat Shoes","Lug Sole Derbies","Lug Sole Loafers","Lug Sole Wingtips","Mexico 66","Moc-Toe Bluchers","Moc-Toe Boots","Moccasins","Monarchs","Monk Strap","Mules","Nb 2002r Protection","Nb 550","Nb 650","Nb 990","Nb T500","Nb Wrpd Runner","Nizza High","Nizza Low","Old Schools","Oxfords","Peco Boots","Penny Loafers","Plimsolls","Puma Mostro","Puma Palermo","Puma Roma","Puma Speedcat","Puma Suede","Rain Boots","Ramone High","Ramone Low","Reebok Classic","Reebok Club C 85","Reebok Instapump Fury","Retro Sneakers","Rivieras","Rod Laver","Running Shoes","Sambas","Sandals","Skate Highs","Slides","Slip-On Sneakers","Sock Sneaker","Split Toe Bluchers","Split Toe Boots","Split Toe Loafers","Square-Toe Derby","Square-Toe Loafer","Square-Toe Mule","Stan Smiths","Superstars","Tassel Loafers","Tennis Sneakers","Top 10 High","Velcro Sneakers","Wallabees","Western Boots","Wingtips","Winter Chelsea Boots","Work Boots","Zip Boots"]
    }
  ];
  /* Female staples that are not in the Twelve70 (menswear-leaning)
   * catalogue, kept in the same four-category shape so the library
   * and parser stay gender-aware without a second data model. */
  var FEMALE_STAPLES = [
    { category: "TOP", name: "Dress" },
    { category: "TOP", name: "Shirt Dress" },
    { category: "TOP", name: "Blouse" },
    { category: "TOP", name: "Camisole" },
    { category: "TOP", name: "Crop Top" },
    { category: "TOP", name: "Jumpsuit" },
    { category: "BOTTOM", name: "Skirt" },
    { category: "BOTTOM", name: "Leggings" },
    { category: "FOOTWEAR", name: "Heels" },
    { category: "FOOTWEAR", name: "Ballet Flats" },
    { category: "FOOTWEAR", name: "Flats" },
    { category: "FOOTWEAR", name: "Stilettos" },
    { category: "FOOTWEAR", name: "Pumps" }
  ];
  window.DIVISA_CATEGORIES = CATEGORIES;
  window.DIVISA_FEMALE_STAPLES = FEMALE_STAPLES;
})();
