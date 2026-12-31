// Every dish. The pages and the server both read this file.
// name|Wikipedia photo title|cuisine|course|price|description|ingredients
const raw = `
Bruschetta|Bruschetta|Italian|Appetisers|290|Grilled bread piled with garlicky tomatoes.|Bread,Tomato,Garlic,Basil,Olive oil
Caprese Salad|Caprese salad|Italian|Appetisers|390|Milky mozzarella, ripe tomato and basil.|Tomato,Mozzarella,Basil,Olive oil,Black pepper
Margherita Pizza|Pizza Margherita|Italian|Entrée|520|Blistered crust, bright tomato, fresh basil.|Dough,Tomato sauce,Mozzarella,Basil,Olive oil
Mushroom Risotto|Risotto|Italian|Entrée|560|Slow-stirred rice with earthy mushrooms.|Arborio rice,Edible mushroom,Onion,Parmesan,Butter
Pesto Pasta|Pesto|Italian|Entrée|480|Pasta tossed in fragrant basil pesto.|Pasta,Basil,Pine nut,Parmesan,Garlic
Spring Rolls|Spring roll|Chinese|Appetisers|320|Crisp rolls filled with crunchy vegetables.|Cabbage,Carrot,Scallion,Garlic,Soy sauce
Mapo Tofu|Mapo tofu|Chinese|Entrée|430|Silky tofu in a numbing chilli sauce.|Tofu,Doubanjiang,Sichuan pepper,Garlic,Scallion
Vegetable Chow Mein|Chow mein|Chinese|Entrée|390|Wok-charred noodles and greens.|Noodle,Cabbage,Carrot,Capsicum,Soy sauce
French Onion Soup|French onion soup|Continental|Appetisers|340|Sweet onions under a cheesy crouton.|Onion,Butter,Bread,Gruyère cheese,Thyme
Ratatouille|Ratatouille|Continental|Entrée|470|Provençal vegetables stewed gently.|Eggplant,Zucchini,Capsicum,Tomato,Thyme
Paneer Tikka|Paneer tikka|Indian|Appetisers|380|Smoky tandoor paneer with spiced yoghurt.|Paneer,Yogurt,Capsicum,Onion,Garam masala
Samosa|Samosa|Indian|Appetisers|180|Flaky pastry around spiced potato.|Flour,Potato,Pea,Cumin,Coriander
Palak Paneer|Palak paneer|Indian|Entrée|420|Paneer in a velvety spinach gravy.|Spinach,Paneer,Onion,Garlic,Cream
Dal Makhani|Dal makhani|Indian|Entrée|390|Black lentils simmered with butter.|Vigna mungo,Kidney bean,Butter,Cream,Tomato
Vegetable Biryani|Biryani|Indian|Entrée|410|Saffron rice layered with vegetables.|Basmati,Carrot,Saffron,Fried onion,Mint
Edamame|Edamame|Japanese|Appetisers|260|Warm young soybeans with sea salt.|Soybean,Sea salt,Sesame oil,Garlic,Chili pepper
Avocado Maki|Makizushi|Japanese|Appetisers|450|Neat rolls of rice and ripe avocado.|Nori,Japanese rice,Avocado,Cucumber,Wasabi
Vegetable Tempura|Tempura|Japanese|Entrée|440|Vegetables in a whisper-light batter.|Sweet potato,Eggplant,Flour,Daikon,Soy sauce
Veggie Burger|Veggie burger|American|Entrée|390|Charred vegetable patty in a soft bun.|Bun,Lettuce,Tomato,Cheddar cheese,Onion
Mac and Cheese|Macaroni and cheese|American|Entrée|370|Baked pasta in sharp cheddar sauce.|Macaroni,Cheddar cheese,Milk,Butter,Breadcrumbs
Guacamole|Guacamole|Mexican|Appetisers|350|Hand-mashed avocado with lime.|Avocado,Lime (fruit),Onion,Coriander,Tomato
Quesadilla|Quesadilla|Mexican|Entrée|360|Toasted tortilla with molten cheese.|Tortilla,Cheese,Capsicum,Onion,Jalapeño
Tiramisu (eggless)|Tiramisu|Italian|Dessert|360|Coffee-soaked layers under cocoa.|Ladyfinger (biscuit),Coffee,Mascarpone,Cream,Cocoa solids
Gulab Jamun|Gulab jamun|Indian|Dessert|220|Warm dumplings in rose syrup.|Khoa,Flour,Sugar,Rose water,Cardamom
Mochi|Mochi|Japanese|Dessert|280|Soft, chewy rice cakes.|Glutinous rice,Sugar,Matcha,Adzuki bean,Starch
Churros|Churro|Mexican|Dessert|290|Cinnamon-sugared fritters with chocolate.|Flour,Water,Sugar,Cinnamon,Chocolate
Cheesecake (eggless)|Cheesecake|American|Dessert|380|Dense, creamy, on a biscuit base.|Digestive biscuit,Butter,Cream cheese,Sugar,Strawberry
Mango Lassi|Lassi|Indian|Drinks|190|Chilled yoghurt blended with mango.|Mango,Yogurt,Milk,Sugar,Cardamom
Mojito (alcohol-free)|Mojito|Continental|Drinks|240|Lime and mint over crushed ice.|Lime (fruit),Mentha,Sugar,Carbonated water,Ice
Matcha Latte|Matcha|Japanese|Drinks|260|Stone-ground green tea with milk.|Matcha,Milk,Sugar,Water,Ice
Horchata|Horchata|Mexican|Drinks|210|Cinnamon rice cooler.|Rice,Water,Cinnamon,Sugar,Vanilla
Cappuccino|Cappuccino|Italian|Drinks|230|Espresso under deep milk foam.|Coffee bean,Espresso,Milk,Foam,Cocoa solids`
// The prices above are multiplied by this. Change it to move the whole menu up or down
const FINE_DINING = 5
export const rupees = n => '₹' + Number(n).toLocaleString('en-IN')
const parse = (text, veg) => text.trim().split('\n').map(l => {
  const [name, wiki, cuisine, course, price, desc, ing] = l.split('|')
  return { name, wiki, cuisine, course, price: +price * FINE_DINING, desc, ing: ing.split(','), veg }
})
// Name>Wikipedia title|course|flags (g vegan, f gluten-free, s seafood)|description|ingredients
const extra = `
#Italian
Minestrone|A|g|Hearty vegetable and bean soup.|Carrot,Celery,Tomato,Bean,Onion
Arancini|A||Crisp risotto balls with molten centres.|Arborio rice,Mozzarella,Breadcrumbs,Parmesan,Saffron
Gnocchi|E||Pillowy potato dumplings in sage butter.|Potato,Flour,Butter,Salvia officinalis,Parmesan
Panna cotta (agar)>Panna cotta|D|f|Set vanilla cream, wobbly and light.|Cream,Milk,Sugar,Vanilla,Agar
Gelato (eggless)>Gelato|D|f|Dense, slow-churned ice cream.|Milk,Cream,Sugar,Vanilla,Pistachio
#Chinese
Hot and Sour Soup>Hot and sour soup|A||Peppery broth with a vinegar kick.|Tofu,Shiitake,Bamboo shoot,Vinegar,White pepper
Scallion Pancake>Cong you bing|A|g|Flaky, layered and pan-crisped.|Flour,Scallion,Sesame oil,Salt,Water
Smashed Cucumber>Pai huang gua|A|g|Cool cucumber, garlic and chilli.|Cucumber,Garlic,Vinegar,Sesame oil,Chili oil
Buddha's Delight>Buddha's delight|E|g|A gentle braise of vegetables.|Tofu,Shiitake,Carrot,Bok choy,Soy sauce
Dan Dan Noodles (veg)>Dandan noodles|E|g|Nutty, spicy sesame noodles.|Noodle,Sesame paste,Chili oil,Sichuan pepper,Scallion
Di San Xian>Di san xian|E|g|Potato, aubergine and pepper stir-fry.|Potato,Eggplant,Capsicum,Garlic,Soy sauce
Sesame Balls>Jian dui|D|g|Chewy rice dough, toasted sesame.|Glutinous rice,Sesame,Red bean paste,Sugar,Water
Mango Pudding>Mango pudding|D|f|Silky chilled mango dessert.|Mango,Cream,Sugar,Agar,Milk
Tangyuan|D|gf|Sesame-filled rice balls in syrup.|Glutinous rice,Sesame,Sugar,Water,Ginger
#Continental
Greek Salad>Greek salad|A|f|Crisp vegetables with salty feta.|Tomato,Cucumber,Feta,Olive,Onion
Gazpacho|A|g|Chilled Spanish tomato soup.|Tomato,Cucumber,Capsicum,Bread,Olive oil
Hummus|A|gf|Smooth chickpeas with tahini.|Chickpea,Tahini,Lemon,Garlic,Olive oil
Stuffed Peppers>Stuffed peppers|E|gf|Roasted peppers full of herbed rice.|Capsicum,Rice,Tomato,Onion,Parsley
Spanakopita|E||Spinach and feta in crackling filo.|Spinach,Feta,Filo,Onion,Dill
Apple Strudel (eggless)>Apple strudel|D||Spiced apple in thin pastry.|Apple,Flour,Raisin,Cinnamon,Butter
#Indian
Chole Bhature>Chole bhature|E||Spiced chickpeas with puffed bread.|Chickpea,Flour,Onion,Tomato,Garam masala
Masala Dosa>Masala dosa|E|f|Crisp crepe around spiced potato.|Rice,Vigna mungo,Potato,Onion,Mustard seed
Rasmalai>Ras malai|D|f|Soft cheese discs in saffron milk.|Chhena,Milk,Sugar,Saffron,Pistachio
Kheer|D|f|Cardamom-scented rice pudding.|Rice,Milk,Sugar,Cardamom,Almond
#Japanese
Miso Soup (kombu)>Miso soup|A|g|Warm miso broth with tofu.|Miso,Tofu,Wakame,Scallion,Kombu
Inari Sushi>Inari-zushi|A|g|Sweet tofu pockets of rice.|Aburaage,Japanese rice,Rice vinegar,Sugar,Soy sauce
Agedashi Tofu (veg)>Agedashi tōfu|A|g|Fried tofu in warm broth.|Tofu,Potato starch,Kombu,Daikon,Soy sauce
Yasai Udon>Udon|E|g|Thick noodles with vegetables.|Wheat flour,Kombu,Shiitake,Scallion,Soy sauce
Zaru Soba>Soba|E|g|Chilled buckwheat noodles with dip.|Buckwheat,Nori,Wasabi,Scallion,Soy sauce
Dorayaki (eggless)>Dorayaki|D||Pancake sandwich with red bean.|Flour,Adzuki bean,Sugar,Milk,Honey
Dango|D|g|Glazed rice dumplings on skewers.|Glutinous rice,Sugar,Soy sauce,Water,Starch
#American
Onion Rings>Onion ring|A||Crunchy golden hoops.|Onion,Flour,Breadcrumbs,Milk,Paprika
Coleslaw (vegan)>Coleslaw|A|gf|Crisp slaw with eggless dressing.|Cabbage,Carrot,Vinegar,Sugar,Black pepper
French Fries>French fries|A|g|Crisp, salted potato.|Potato,Salt,Vegetable oil,Black pepper,Ketchup
Corn on the Cob>Corn on the cob|A|f|Charred sweetcorn with butter.|Sweet corn,Butter,Salt,Black pepper,Paprika
Grilled Cheese>Grilled cheese|E||Toasted bread, stretchy cheddar.|Bread,Cheddar cheese,Butter,Mozzarella,Mustard
Brownie (eggless)>Chocolate brownie|D||Fudgy squares of chocolate.|Chocolate,Flour,Butter,Sugar,Walnut
Apple Pie (eggless)>Apple pie|D||Cinnamon apples under a crust.|Apple,Flour,Butter,Sugar,Cinnamon
#Mexican
Elote>Elote|A|f|Street corn with lime and cheese.|Maize,Mayonnaise,Cotija,Chili powder,Lime (fruit)
Pico de Gallo>Pico de gallo|A|gf|Fresh chopped salsa.|Tomato,Onion,Coriander,Jalapeño,Lime (fruit)
Nachos|A|f|Corn chips under melted cheese.|Tortilla chip,Cheese,Jalapeño,Sour cream,Salsa (sauce)
Chiles Rellenos>Chile relleno|E||Cheese-stuffed poblanos.|Poblano,Cheese,Flour,Tomato,Onion
Bean Tostadas>Tostada (tortilla)|E|f|Crisp tortillas with beans.|Tortilla,Bean,Lettuce,Queso fresco,Salsa (sauce)
Arroz con Leche>Arroz con leche|D|f|Cinnamon rice pudding.|Rice,Milk,Sugar,Cinnamon,Vanilla
Paletas>Ice pop|D|gf|Fresh fruit ice pops.|Mango,Strawberry,Lime (fruit),Sugar,Water
#Korean
Vegan Kimchi>Kimchi|A|g|Tangy, fiery fermented cabbage.|Napa cabbage,Gochugaru,Garlic,Ginger,Scallion
Japchae|E|g|Glassy sweet-potato noodles.|Cellophane noodles,Spinach,Carrot,Shiitake,Soy sauce
Bibimbap (veg)>Bibimbap|E||Rice bowl with vegetables and gochujang.|Rice,Spinach,Carrot,Bean sprout,Gochujang
Tteokbokki (veg)>Tteokbokki|E|g|Chewy rice cakes in red sauce.|Tteok,Gochujang,Cabbage,Scallion,Sugar
Gimbap (veg)>Gimbap|A|g|Seaweed rice rolls.|Gim (food),Rice,Spinach,Carrot,Danmuji
Pajeon|A||Crisp scallion pancake.|Flour,Scallion,Rice flour,Water,Soy sauce
Kongnamul>Kongnamul|A|g|Seasoned soybean sprouts.|Bean sprout,Sesame oil,Garlic,Scallion,Salt
Sundubu (veg)>Sundubu-jjigae|E|g|Bubbling soft tofu stew.|Tofu,Gochugaru,Zucchini,Edible mushroom,Soy sauce
Hotteok|D|g|Pancakes with molten brown sugar.|Flour,Brown sugar,Peanut,Cinnamon,Yeast
Bingsu>Patbingsu|D|f|Shaved ice with sweet beans.|Ice,Milk,Adzuki bean,Strawberry,Condensed milk
Yakgwa|D||Honey-soaked ginger cookies.|Flour,Honey,Sesame oil,Ginger,Rice wine
Sikhye|R|g|Sweet chilled rice drink.|Rice,Malt,Water,Sugar,Ginger
#Vietnamese
Gỏi Cuốn (veg)>Gỏi cuốn|A|g|Fresh rice-paper rolls.|Rice paper,Rice vermicelli,Lettuce,Mentha,Tofu
Pho Chay>Pho|E|g|Fragrant vegetable noodle soup.|Rice noodles,Star anise,Cinnamon,Tofu,Thai basil
Bánh Mì Chay>Bánh mì|E|g|Crusty baguette with tofu and pickles.|Baguette,Tofu,Daikon,Carrot,Coriander
Bánh Xèo (veg)>Bánh xèo|E|gf|Crisp turmeric rice crepe.|Rice flour,Turmeric,Coconut milk,Bean sprout,Edible mushroom
Nộm Salad>Green papaya salad|A|gf|Crunchy green papaya with lime.|Papaya,Carrot,Peanut,Mentha,Lime (fruit)
Xôi>Xôi|E|gf|Sticky rice with mung beans.|Glutinous rice,Mung bean,Coconut,Sugar,Salt
Chè|D|gf|Sweet bean and coconut dessert.|Mung bean,Coconut milk,Sugar,Tapioca,Ice
Bánh Flan Coconut (eggless)>Coconut jelly|D|gf|Cool coconut jelly.|Coconut milk,Coconut water,Agar,Sugar,Salt
Chuối Nướng>Chuối nướng|D|g|Grilled banana in sticky rice.|Banana,Glutinous rice,Coconut milk,Banana leaf,Peanut
Cà Phê Sữa Đá>Vietnamese iced coffee|R|f|Strong coffee with condensed milk.|Coffee,Condensed milk,Ice,Water,Sugar
Sugarcane Juice>Sugarcane juice|R|gf|Fresh-pressed cane with lime.|Sugarcane,Lime (fruit),Ice,Kumquat,Salt
#French
Salade Lyonnaise (veg)>Salade lyonnaise|A||Bitter greens with warm croutons.|Frisée,Bread,Shallot,Vinegar,Mustard
Gougères>Gougère|A||Airy cheese puffs (egg-free recipe).|Flour,Gruyère cheese,Butter,Milk,Black pepper
Vichyssoise|A|f|Chilled leek and potato soup.|Leek,Potato,Cream,Onion,Chives
Gratin Dauphinois>Gratin dauphinois|E|f|Creamy layered potatoes.|Potato,Cream,Garlic,Butter,Nutmeg
Socca>Farinata|E|gf|Chickpea flatbread from Nice.|Gram flour,Olive oil,Water,Salt,Rosemary
Pissaladière|E||Caramelised onion tart.|Dough,Onion,Olive,Thyme,Olive oil
Tarte Tatin>Tarte Tatin|D||Upside-down caramel apple tart.|Apple,Sugar,Butter,Puff pastry,Vanilla
Sorbet|D|gf|Bright, dairy-free fruit ice.|Strawberry,Sugar,Water,Lemon,Raspberry
Citron Pressé>Lemonade|R|gf|Fresh lemon, water and sugar.|Lemon,Water,Sugar,Ice,Mentha
Chocolat Chaud>Hot chocolate|R|f|Thick Parisian hot chocolate.|Chocolate,Milk,Cream,Sugar,Vanilla
#Italian
Cannoli|D||Crisp shells with sweet ricotta.|Flour,Ricotta,Sugar,Pistachio,Chocolate
Affogato|D|f|Espresso poured over gelato.|Espresso,Gelato,Milk,Sugar,Cocoa solids
#Chinese
Tanghulu|D|gf|Candied fruit on a skewer.|Crataegus pinnatifida,Strawberry,Sugar,Water,Sesame
Douhua|D|gf|Silky tofu with ginger syrup.|Soybean,Water,Ginger,Brown sugar,Peanut
#Continental
Baklava|D||Nutty filo soaked in syrup.|Filo,Walnut,Pistachio,Butter,Honey
#Indian
Jalebi|D||Crisp syrup-soaked spirals.|Flour,Sugar,Saffron,Cardamom,Ghee
Rasgulla|D|f|Spongy cheese balls in syrup.|Chhena,Sugar,Water,Cardamom,Rose water
#Japanese
Anmitsu|D||Agar jelly with fruit and bean paste.|Agar,Adzuki bean,Strawberry,Mochi,Sugar
#American
Sundae|D|f|Ice cream with chocolate sauce.|Ice cream,Chocolate syrup,Cream,Maraschino cherry,Peanut
#Mexican
Cajeta|D|f|Goat-milk caramel.|Goat milk,Sugar,Cinnamon,Vanilla,Baking soda
#Korean
Songpyeon|D||Half-moon rice cakes.|Rice flour,Sesame,Honey,Chestnut,Pine
#Vietnamese
Bánh Cam>Bánh cam|D|g|Sesame-crusted rice doughnuts.|Glutinous rice,Mung bean,Sesame,Sugar,Water
Bánh Da Lợn>Bánh da lợn|D|gf|Chewy pandan layer cake.|Tapioca,Mung bean,Coconut milk,Pandanus amaryllifolius,Sugar
`
const courses = { A: ['Appetisers', 320], E: ['Entrée', 520], D: ['Dessert', 280], R: ['Drinks', 220] }
const flagged = {
  g: ['Bruschetta', 'Ratatouille', 'Edamame', 'Avocado Maki', 'Guacamole', 'Mojito (alcohol-free)', 'Horchata'],
  f: ['Caprese Salad', 'Mushroom Risotto', 'Ratatouille', 'Paneer Tikka', 'Palak Paneer', 'Dal Makhani', 'Edamame', 'Guacamole', 'Mango Lassi', 'Mojito (alcohol-free)', 'Matcha Latte', 'Horchata', 'Grilled Salmon', 'Rogan Josh'],
  s: ['Calamari Fritti', 'Prawn Cocktail', 'Fish and Chips', 'Grilled Salmon', 'Salmon Nigiri'],
}
const tag = (d, flags = '') => {
  const has = k => flags.includes(k) || flagged[k].includes(d.name)
  return { ...d, vegan: has('g'), gf: has('f'), seafood: has('s') }
}
const more = (text, veg) => {
  let cuisine
  return text.trim().split('\n').flatMap(l => {
    if (l[0] === '#') { cuisine = l.slice(1); return [] }
    const [title, c, flags, desc, ing] = l.split('|')
    const [name, wiki = name] = title.split('>')
    const [course, base] = courses[c]
    return [tag({ name, wiki, cuisine, course, price: (base + (name.length % 6) * 30) * FINE_DINING, desc, ing: ing.split(','), veg }, flags)]
  })
}
export const vegItems = [...parse(raw, true).map(d => tag(d)), ...more(extra, true)]

const nonVegRaw = `
Calamari Fritti|Fried calamari|Italian|Appetisers|490|Golden squid rings with lemon.|Squid as food,Flour,Lemon,Garlic,Parsley
Spaghetti Carbonara|Carbonara|Italian|Entrée|590|Egg, pecorino and crisp cured pork.|Spaghetti,Egg as food,Guanciale,Pecorino romano,Black pepper
Pepperoni Pizza|Pepperoni pizza|Italian|Entrée|640|Cupped pepperoni on a charred crust.|Dough,Tomato sauce,Mozzarella,Pepperoni,Basil
Lasagne|Lasagne|Italian|Entrée|620|Layers of ragù, pasta and béchamel.|Pasta,Ground beef,Tomato,Béchamel sauce,Parmesan
Chicken Dumplings|Jiaozi|Chinese|Appetisers|390|Juicy steamed parcels with dipping sauce.|Dough,Chicken as food,Ginger,Scallion,Soy sauce
Kung Pao Chicken|Kung Pao chicken|Chinese|Entrée|520|Chicken, peanuts and dried chillies.|Chicken as food,Peanut,Chili pepper,Sichuan pepper,Scallion
Peking Duck|Peking duck|Chinese|Entrée|1290|Lacquered skin, thin pancakes.|Duck as food,Pancake,Cucumber,Scallion,Hoisin sauce
Prawn Cocktail|Prawn cocktail|Continental|Appetisers|450|Chilled prawns in a rosy dressing.|Shrimp,Lettuce,Mayonnaise,Ketchup,Lemon
Fish and Chips|Fish and chips|Continental|Entrée|560|Crisp battered fish, thick-cut chips.|Cod as food,Flour,Potato,Lemon,Tartar sauce
Grilled Salmon|Salmon as food|Continental|Entrée|890|Seared salmon with lemon butter.|Salmon,Butter,Lemon,Dill,Asparagus
Chicken Cordon Bleu|Cordon bleu (dish)|Continental|Entrée|610|Crumbed chicken, ham and cheese.|Chicken as food,Ham,Gruyère cheese,Egg as food,Breadcrumbs
Chicken 65|Chicken 65|Indian|Appetisers|390|Fiery fried chicken with curry leaves.|Chicken as food,Yogurt,Curry tree,Chili pepper,Garlic
Butter Chicken|Butter chicken|Indian|Entrée|540|Tandoori chicken in silky tomato gravy.|Chicken as food,Tomato,Butter,Cream,Garam masala
Hyderabadi Biryani|Hyderabadi biryani|Indian|Entrée|520|Dum-cooked rice and marinated meat.|Basmati,Chicken as food,Saffron,Fried onion,Mint
Rogan Josh|Rogan josh|Indian|Entrée|650|Lamb braised in Kashmiri spices.|Lamb and mutton,Yogurt,Kashmiri chili,Ginger,Cardamom
Salmon Nigiri|Sushi|Japanese|Appetisers|690|Silken fish over seasoned rice.|Japanese rice,Rice vinegar,Salmon,Wasabi,Soy sauce
Tonkotsu Ramen|Tonkotsu ramen|Japanese|Entrée|580|Rich pork broth and springy noodles.|Ramen,Pork,Egg as food,Scallion,Nori
Chicken Katsu Curry|Japanese curry|Japanese|Entrée|560|Crunchy cutlet with mellow curry.|Japanese rice,Chicken as food,Panko,Carrot,Curry powder
Buffalo Wings|Buffalo wing|American|Appetisers|420|Tangy hot-sauce wings.|Chicken as food,Hot sauce,Butter,Celery,Blue cheese
Cheeseburger|Cheeseburger|American|Entrée|490|Seared patty with melted cheddar.|Bun,Ground beef,Cheddar cheese,Onion,Pickled cucumber
BBQ Ribs|Pork ribs|American|Entrée|820|Slow-cooked, sticky and smoky.|Pork,Barbecue sauce,Brown sugar,Paprika,Garlic
Chicken Tacos|Taco|Mexican|Entrée|440|Soft tortillas, spiced chicken, salsa.|Tortilla,Chicken as food,Salsa (sauce),Coriander,Lime (fruit)
Beef Burrito|Burrito|Mexican|Entrée|520|Stuffed tortilla with beans and rice.|Tortilla,Ground beef,Rice,Black turtle bean,Cheese
Chicken Enchiladas|Enchilada|Mexican|Entrée|530|Rolled tortillas baked in chilli sauce.|Tortilla,Chicken as food,Chili pepper,Cheese,Sour cream`
const nonVegExtra = `
#Italian
Osso Buco>Ossobuco|E||Braised veal shank with gremolata.|Veal,Tomato,White wine,Parsley,Lemon
Chicken Parmigiana>Chicken parmigiana|E||Crumbed chicken, tomato, cheese.|Chicken as food,Breadcrumbs,Tomato sauce,Mozzarella,Parmesan
Spaghetti alle Vongole>Spaghetti alle vongole|E|s|Clams, garlic and white wine.|Spaghetti,Clam,Garlic,White wine,Parsley
Beef Carpaccio>Carpaccio|A|f|Paper-thin beef with parmesan.|Beef,Olive oil,Parmesan,Lemon,Arugula
#Chinese
Sweet and Sour Pork>Sweet and sour pork|E||Crisp pork in a glossy sauce.|Pork,Pineapple,Capsicum,Vinegar,Sugar
Wonton Soup>Wonton|A|s|Prawn parcels in clear broth.|Wonton,Shrimp,Scallion,Ginger,Broth
Steamed Fish>Steamed fish|E|s|Whole fish with ginger and soy.|Fish as food,Ginger,Scallion,Soy sauce,Sesame oil
Char Siu>Char siu|E||Honey-glazed roast pork.|Pork,Honey,Hoisin sauce,Soy sauce,Five-spice powder
Egg Tart>Egg tart|D||Warm custard in flaky pastry.|Egg as food,Milk,Sugar,Flour,Butter
#Continental
Chicken Schnitzel>Schnitzel|E||Thin, golden crumbed cutlet.|Chicken as food,Breadcrumbs,Egg as food,Flour,Lemon
Paella|E|sf|Saffron rice with seafood.|Rice,Shrimp,Mussel,Saffron,Capsicum
Beef Stroganoff>Beef Stroganoff|E||Tender beef in sour cream.|Beef,Edible mushroom,Onion,Sour cream,Mustard
Garlic Prawns>Gambas al ajillo|A|sf|Sizzling prawns in garlic oil.|Shrimp,Garlic,Olive oil,Chili pepper,Parsley
Shepherd's Pie>Shepherd's pie|E||Lamb under buttery mash.|Lamb and mutton,Potato,Carrot,Onion,Butter
Pavlova|D|f|Crisp meringue, cream and fruit.|Egg white,Sugar,Cream,Strawberry,Kiwifruit
Trifle|D||Layers of sponge, custard and fruit.|Sponge cake,Custard,Cream,Strawberry,Sherry
#Indian
Tandoori Chicken>Tandoori chicken|A|f|Charred, yoghurt-marinated chicken.|Chicken as food,Yogurt,Kashmiri chili,Lemon,Garam masala
Goan Fish Curry>Fish curry|E|sf|Tangy coconut fish curry.|Fish as food,Coconut,Tamarind,Chili pepper,Turmeric
Prawn Masala>Prawn curry|E|sf|Prawns in spiced tomato gravy.|Shrimp,Tomato,Onion,Ginger,Garam masala
Seekh Kebab>Seekh kebab|A|f|Spiced minced lamb skewers.|Lamb and mutton,Onion,Ginger,Coriander,Cumin
Haleem|E||Slow-cooked meat and wheat.|Lamb and mutton,Wheat,Lentil,Ghee,Fried onion
#Japanese
Yakitori|A||Glazed chicken skewers.|Chicken as food,Scallion,Mirin,Sake,Soy sauce
Takoyaki|A|s|Octopus dumplings with sauce.|Octopus as food,Flour,Egg as food,Scallion,Katsuobushi
Sashimi|A|s|Pristine slices of raw fish.|Tuna,Salmon,Daikon,Wasabi,Soy sauce
Unadon|E|s|Glazed eel over rice.|Eel as food,Japanese rice,Mirin,Sugar,Soy sauce
Okonomiyaki|E|s|Savoury cabbage pancake.|Cabbage,Flour,Egg as food,Shrimp,Mayonnaise
#American
Clam Chowder>Clam chowder|A|s|Creamy soup of clams and potato.|Clam,Potato,Cream,Bacon,Onion
Lobster Roll>Lobster roll|E|s|Buttery lobster in a soft bun.|Lobster,Bun,Butter,Mayonnaise,Celery
Fried Chicken>Fried chicken|E||Craggy, juicy and golden.|Chicken as food,Flour,Buttermilk,Paprika,Black pepper
Crab Cakes>Crab cake|A|s|Pan-crisped sweet crab.|Crab meat,Breadcrumbs,Egg as food,Mayonnaise,Mustard
Hot Dog>Hot dog|E||Grilled sausage in a bun.|Sausage,Bun,Mustard,Ketchup,Onion
Jambalaya|E|sf|Spiced Louisiana rice.|Rice,Shrimp,Sausage,Celery,Capsicum
Banana Pudding>Banana pudding|D||Custard, banana and wafers.|Banana,Custard,Vanilla wafer,Cream,Sugar
#Mexican
Ceviche|A|sf|Lime-cured fish with chilli.|Fish as food,Lime (fruit),Onion,Coriander,Chili pepper
Carnitas|E|f|Slow-cooked crisp pork.|Pork,Orange (fruit),Lard,Garlic,Cumin
Pozole|E|f|Hominy and pork stew.|Hominy,Pork,Chili pepper,Radish,Oregano
Fajitas|E||Sizzling chicken and peppers.|Chicken as food,Capsicum,Onion,Tortilla,Lime (fruit)
Tamales|E|f|Steamed masa parcels.|Masa,Pork,Lard,Chili pepper,Corn husk
Flan|D|f|Caramel custard.|Egg as food,Milk,Sugar,Condensed milk,Vanilla
#Korean
Bulgogi|E||Sweet-savoury grilled beef.|Beef,Asian pear,Garlic,Sesame oil,Soy sauce
Korean Fried Chicken>Korean fried chicken|A||Shatter-crisp, sticky chicken.|Chicken as food,Potato starch,Gochujang,Garlic,Honey
Galbi|E||Charred marinated short ribs.|Short ribs,Asian pear,Garlic,Sugar,Soy sauce
Samgyeopsal|E|f|Grilled pork belly in lettuce.|Pork belly,Lettuce,Garlic,Sesame oil,Salt
Samgyetang|E|f|Ginseng chicken soup.|Chicken as food,Ginseng,Glutinous rice,Jujube,Garlic
Haemul Pajeon>Haemul pajeon|A|s|Seafood scallion pancake.|Flour,Shrimp,Squid as food,Scallion,Egg as food
Kimchi Jjigae>Kimchi-jjigae|E|s|Deep, spicy kimchi stew.|Kimchi,Pork,Tofu,Scallion,Fish sauce
Mandu>Mandu (food)|A||Plump Korean dumplings.|Flour,Pork,Tofu,Kimchi,Scallion
#Vietnamese
Pho Bo>Pho|E||Beef noodle soup, slow broth.|Rice noodles,Beef,Star anise,Thai basil,Fish sauce
Bún Chả>Bún chả|E|s|Grilled pork with noodles.|Pork,Rice vermicelli,Fish sauce,Lettuce,Mentha
Cơm Tấm>Cơm tấm|E|s|Broken rice with grilled pork.|Broken rice,Pork,Egg as food,Cucumber,Fish sauce
Chả Giò>Chả giò|A|s|Crisp fried pork rolls.|Rice paper,Pork,Shrimp,Taro,Fish sauce
Cá Kho Tộ>Cá kho tộ|E|s|Caramel-braised fish in clay pot.|Catfish,Sugar,Fish sauce,Black pepper,Shallot
Bún Bò Huế>Bún bò Huế|E|s|Spicy lemongrass beef soup.|Rice vermicelli,Beef,Cymbopogon,Chili pepper,Shrimp paste
Bò Lúc Lắc>Bò lúc lắc|E|s|Seared shaking beef.|Beef,Garlic,Onion,Black pepper,Fish sauce
Gỏi Cuốn Tôm>Gỏi cuốn|A|s|Prawn summer rolls.|Rice paper,Shrimp,Rice vermicelli,Mentha,Lettuce
Cháo Gà>Congee|E|f|Comforting chicken rice porridge.|Rice,Chicken as food,Ginger,Scallion,Black pepper
#French
Coq au Vin>Coq au vin|E||Chicken braised in red wine.|Chicken as food,Red wine,Bacon,Edible mushroom,Onion
Boeuf Bourguignon>Beef bourguignon|E||Burgundy beef stew.|Beef,Red wine,Carrot,Onion,Bacon
Bouillabaisse|E|s|Saffron fish stew from Marseille.|Fish as food,Mussel,Saffron,Fennel,Tomato
Moules Marinières>Moules marinières|A|sf|Mussels steamed in white wine.|Mussel,White wine,Shallot,Parsley,Butter
Confit de Canard>Duck confit|E|f|Duck slow-cooked in its fat.|Duck as food,Duck fat,Salt,Garlic,Thyme
Quiche Lorraine>Quiche Lorraine|E||Bacon and egg custard tart.|Shortcrust pastry,Egg as food,Cream,Bacon,Nutmeg
Escargots>Escargot|A|f|Snails in garlic herb butter.|Snail,Butter,Garlic,Parsley,Shallot
Crème Brûlée>Crème brûlée|D|f|Custard under cracking sugar.|Cream,Egg yolk,Sugar,Vanilla,Salt
Chocolate Mousse>Chocolate mousse|D|f|Airy dark chocolate.|Chocolate,Egg as food,Cream,Sugar,Salt
Crêpes Suzette>Crêpe Suzette|D||Crêpes in orange butter.|Flour,Egg as food,Butter,Orange (fruit),Sugar
#Continental
Eton Mess>Eton mess|D|f|Meringue, cream and strawberries.|Egg white,Sugar,Cream,Strawberry,Vanilla
#Japanese
Taiyaki|D||Fish-shaped cake with red bean.|Flour,Egg as food,Adzuki bean,Sugar,Milk
#American
Chocolate Chip Cookie>Chocolate chip cookie|D||Chewy centre, crisp edge.|Flour,Butter,Brown sugar,Egg as food,Chocolate
#Mexican
Tres Leches Cake>Tres leches cake|D||Sponge soaked in three milks.|Flour,Egg as food,Evaporated milk,Condensed milk,Cream
#French
Macarons>Macaron|D|f|Crisp almond meringue sandwiches.|Almond,Egg white,Sugar,Butter,Vanilla
Éclair>Éclair|D||Choux filled with cream.|Flour,Egg as food,Butter,Cream,Chocolate
Profiteroles>Profiterole|D||Choux puffs with chocolate sauce.|Flour,Egg as food,Butter,Ice cream,Chocolate
`
export const nonVegItems = [...parse(nonVegRaw, false).map(d => tag(d)), ...more(nonVegExtra, false)]

export const all = [...vegItems, ...nonVegItems]
export const diets = { Vegetarian: d => d.veg, Vegan: d => d.vegan, 'Gluten-free': d => d.gf, Seafood: d => d.seafood }
