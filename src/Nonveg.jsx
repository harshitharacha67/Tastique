import { parse, more, tag } from './Veg.jsx'
const raw = `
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
const extra = `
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
export const nonVegItems = [...parse(raw, false).map(d => tag(d)), ...more(extra, false)]
export default function Nonveg({ Grid }) { return <Grid title="Non-vegetarian" items={nonVegItems} /> }
