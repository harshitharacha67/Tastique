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
export const parse = (text, veg) => text.trim().split('\n').map(l => {
  const [name, wiki, cuisine, course, price, desc, ing] = l.split('|')
  return { name, wiki, cuisine, course, price: +price, desc, ing: ing.split(','), veg }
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
export const tag = (d, flags = '') => {
  const has = k => flags.includes(k) || flagged[k].includes(d.name)
  return { ...d, vegan: has('g'), gf: has('f'), seafood: has('s') }
}
export const more = (text, veg) => {
  let cuisine
  return text.trim().split('\n').flatMap(l => {
    if (l[0] === '#') { cuisine = l.slice(1); return [] }
    const [title, c, flags, desc, ing] = l.split('|')
    const [name, wiki = name] = title.split('>')
    const [course, base] = courses[c]
    return [tag({ name, wiki, cuisine, course, price: base + (name.length % 6) * 30, desc, ing: ing.split(','), veg }, flags)]
  })
}
export const vegItems = [...parse(raw, true).map(d => tag(d)), ...more(extra, true)]
export default function Veg({ Grid }) { return <Grid title="Vegetarian" items={vegItems} /> }
