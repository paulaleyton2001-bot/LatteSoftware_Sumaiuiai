/* ============================================================
   ARCHIVO: js/datos.js
   Aqui estan los DATOS que puedes editar sin saber programar:
     - SEED: el menu completo (categoria, producto, precio COP)
     - USERS: los usuarios y sus roles
   Para agregar un producto a mano, agrega una linea asi:
     ["Nombre del producto", 9500],
   dentro de la categoria que quieras.
   ============================================================ */

const SEED = [
 {category:"Variedad de Té", items:[["Té de coca",6500],["Té de hortalizas",7000],["Té negro",6500],["Infusiones herbales",6500],["Té frutal",8500],["Té chai",9000],["Té frío",8500],["Soda de té",9500]]},
 {category:"Café", items:[["Expresso",6000],["Tinto campesino",4500],["Tinto",4000],["Latte",9500],["Capuccino",9500],["Café cacao",10500],["Café selva",11000],["Affogato",12500],["Café con licor - Baileys",9500],["Café con licor - Ron",9500],["Café con licor - Amaretto",9500],["Café con licor - Tequila",9500],["Café con licor - Aguardiente",9500],["Soda de café",10500],["Frappé de café",13000],["Helado de café",11000],["Cóctel de café",17500],["Café en lata",9000],["Té de café",7500]]},
 {category:"Cacao", items:[["Chocolate caliente",8500],["Fondue de chocolate (con fresas)",22000],["Frappé de cacao",13500],["Cacao amazónico",11000]]},
 {category:"Cerveza Artesanal", items:[["Cerveza artesanal - Café",13000],["Cerveza artesanal - Cacao",13000],["Cerveza artesanal - Coca",13500],["Cerveza artesanal - Maracuyá",13000],["Cerveza artesanal - Bruder",12500],["Cerveza artesanal - Sarandonga",13500],["Cerveza artesanal - Moonshine",15000]]},
 {category:"Bebida Ancestral", items:[["Chicha",7500],["Guarapo",7000],["Chirrinche",11000],["Viche",12000],["Vino artesanal",16500]]},
 {category:"Otras Bebidas con Alcohol", items:[["Copa de vino",15000],["Whiskey",18000],["Cerveza",8000],["Cócteles",17500]]},
 {category:"Tortas", items:[["Torta de cacao",9500],["Torta de café",9500],["Torta de mambe",10000],["Torta de amapola",9500],["Torta de zanahoria",9000],["Torta de naranja",8500],["Torta de arándanos",10500]]},
 {category:"Sándwiches", items:[["Sándwich napolitano",14500],["Sándwich vegano",14000],["Sándwich criollo",15500]]},
 {category:"Cremas y Sopas", items:[["Crema de zapallo",11500],["Crema de tomate",11000],["Crema de champiñones",12500]]},
 {category:"Helados", items:[["Helado de azaí",10500],["Helado de mambe",10000],["Helado de cacao",9500],["Helado de café",9500],["Helado de zapote",10000],["Helado de yogurt",9000],["Helado de maracuyá",9000],["Helado de albahaca",9500]]}
];
const USERS = [
 {user:"admin", pass:"1234", role:"Administrador", nombre:"Alejandra Leyton"},
 {user:"cajero", pass:"1234", role:"Cajero"}
];
