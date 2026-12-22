// Starting content. Once something is saved on /admin, the saved version is used instead.
// LOOKS: the topping drawings in assets/app.js, with how many pieces go on a pizza.
export const LOOKS = { pepperoni: 14, sausage: 12, chicken: 10, mushroom: 10, pepper: 9, onion: 8, olive: 14, jalapeno: 10, basil: 8, mozz: 7, ricotta: 7, tomato: 8, pineapple: 11, spinach: 10, bacon: 11, corn: 18, cubes: 13 };
export const ALLERGENS = ['Milk', 'Eggs', 'Fish', 'Shellfish', 'Tree nuts', 'Peanuts', 'Wheat', 'Soy', 'Sesame'];
export const ALLERGENS_ES = { Milk: 'leche', Eggs: 'huevo', Fish: 'pescado', Shellfish: 'mariscos', 'Tree nuts': 'nueces de árbol', Peanuts: 'cacahuate', Wheat: 'trigo', Soy: 'soya', Sesame: 'ajonjolí' };
const day = { closed: false, open: '11:00', close: '20:00' };
const pie = (name, desc, small, large, sauce, toppings) => ({ name, desc, small, large, sauce, toppings, allergens: [] });
const side = (name, desc, price) => ({ name, desc, price, allergens: [] });
const top = (id, label, look = id) => ({ id, label, look });
export const DEFAULTS = {
  phone: '01234567890',
  notice: '', notice_es: '',
  popup: { on: true, title: 'Grand opening soon', text: 'We’re a brand-new pizza shop, and we’re still building our place at Plaza Las Americas. We’ll share our grand opening date here soon. Until then, take a look around.', title_es: 'Gran apertura muy pronto', text_es: 'Somos una pizzería nueva y todavía estamos preparando nuestro local en Plaza Las Americas. Muy pronto anunciaremos aquí la fecha de la gran apertura. Mientras tanto, echa un vistazo.' },
  notOpen: true, // true says “Opening soon” across the site, for a shop that hasn’t opened yet
  sample: true,
  hours: Array.from({ length: 7 }, () => ({ ...day })), // Monday first
  holidays: [],
  links: { clover: '', doordash: '', ubereats: '' },
  sizes: ['12″', '16″'],
  toppings: [top('pepperoni', 'Pepperoni'), top('sausage', 'Italian sausage'), top('chicken', 'Roasted chicken'), top('mushroom', 'Mushrooms'), top('pepper', 'Green peppers'), top('onion', 'Red onion'), top('olive', 'Black olives'), top('jalapeno', 'Jalapeños'), top('basil', 'Basil'), top('mozz', 'Fresh mozzarella'), top('ricotta', 'Ricotta')],
  pizzas: [
    pie('Margherita', 'Tomato sauce, fresh mozzarella, basil', '13', '18', 'red', ['mozz', 'basil']),
    pie('Pepperoni', 'Tomato sauce, mozzarella, a full layer of pepperoni', '14', '19', 'red', ['pepperoni']),
    pie('The Crustic', 'Pepperoni, Italian sausage, mushrooms, onions, green peppers', '17', '23', 'red', ['pepperoni', 'sausage', 'mushroom', 'pepper', 'onion']),
    pie('Garden', 'Mushrooms, green peppers, black olives, red onion', '15', '21', 'red', ['mushroom', 'pepper', 'olive', 'onion']),
    pie('Mushroom and ricotta', 'White pie with garlic oil, mushrooms, ricotta, basil', '15', '21', 'white', ['mushroom', 'ricotta', 'basil']),
    pie('Spicy sausage', 'Tomato sauce, Italian sausage, jalapeños, red onion', '16', '22', 'red', ['sausage', 'jalapeno', 'onion']),
    pie('Barbecue chicken', 'Barbecue sauce, roasted chicken, red onion', '16', '22', 'bbq', ['chicken', 'onion']),
    pie('Four cheese', 'Mozzarella, provolone, ricotta, parmesan', '14', '20', 'white', ['mozz', 'ricotta'])
  ],
  pasta: [side('Spaghetti and meatballs', 'Marinara, beef meatballs, parmesan', '13'), side('Chicken alfredo', 'Fettuccine, cream sauce, roasted chicken', '14'), side('Baked ziti', 'Marinara, ricotta, melted mozzarella', '12'), side('Penne marinara', 'Tomato sauce, basil, parmesan', '11')],
  wings: [side('6 wings', 'Pick one flavor', '9'), side('12 wings', 'Pick up to two flavors', '16'), side('24 wings', 'Pick up to three flavors', '30')],
  flavors: 'Buffalo, barbecue, lemon pepper, garlic parmesan, plain',
  sides: [side('Garlic knots', 'Six, with marinara', '6'), side('Caesar salad', 'Romaine, parmesan, croutons', '8'), side('Cannoli', 'Two, with sweet ricotta', '5')]
};
