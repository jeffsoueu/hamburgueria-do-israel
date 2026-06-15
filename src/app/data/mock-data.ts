import { Product, Review } from './models';

export const products: Product[] = [
  {
    id: 1,
    name: 'Clássico Smash Burger',
    category: 'Smash Burgers',
    price: 38.90,
    active: true,
    badge: '🔥 Popular',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    description: 'Duplo hambúrguer com queijo americano, alface, tomate, picles e molho especial em pão brioche.'
  },
  {
    id: 2,
    name: 'BBQ Bacon Burger',
    category: 'Smash Burgers',
    price: 45.90,
    active: true,
    badge: '🔥 Popular',
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80',
    description: 'Bacon defumado, anéis de cebola crocantes, queijo cheddar e molho BBQ da casa.'
  },
  {
    id: 3,
    name: 'Jalapeño Fire Burger',
    category: 'Smash Burgers',
    price: 43.90,
    active: true,
    badge: '🌶️ Picante',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80',
    description: 'Jalapeños picantes, queijo pepper jack, maionese chipotle, bacon crocante e molho habanero.'
  },
  {
    id: 4,
    name: 'Mushroom Swiss Burger',
    category: 'Smash Burgers',
    price: 41.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80',
    description: 'Cogumelos salteados, queijo suíço, cebola caramelizada e aioli de trufas.'
  },
  {
    id: 5,
    name: 'Urban Special',
    category: 'Especialidades BBQ',
    price: 52.90,
    active: true,
    badge: '🏆 Premiado',
    image: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=800&q=80',
    description: 'Triplo smash, bacon, queijo duplo e molho urban especial. Nossa assinatura.'
  },
  {
    id: 6,
    name: 'Brisket de Costela',
    category: 'Especialidades BBQ',
    price: 62.90,
    active: true,
    badge: '🔥 14h Defumado',
    image: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=800&q=80',
    description: 'Costela bovina defumada lentamente com rub da casa, servida com pão e picles.'
  },
  {
    id: 7,
    name: 'Pulled Pork',
    category: 'Especialidades BBQ',
    price: 49.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1761712826051-b873907fb5d3?auto=format&fit=crop&w=800&q=80',
    description: 'Sanduíche de porco desfiado, molho BBQ, coleslaw e pão artesanal.'
  },
  {
    id: 8,
    name: 'Batatas Fritas Grande',
    category: 'Acompanhamentos',
    price: 22.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=800&q=80',
    description: 'Porção grande de batatas fritas sequinhas e crocantes.'
  },
  {
    id: 9,
    name: 'Onion Rings',
    category: 'Acompanhamentos',
    price: 24.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=800&q=80',
    description: 'Anéis de cebola empanados, crocantes e servidos com molho da casa.'
  },
  {
    id: 10,
    name: 'Refrigerante Zero',
    category: 'Bebidas',
    price: 9.00,
    active: true,
    image: 'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=800&q=80',
    description: 'Coca Zero ou Guaraná Zero 350ml.'
  },
  {
    id: 11,
    name: 'Combo Burger',
    category: 'Combos',
    price: 54.90,
    active: true,
    badge: '🔥 Popular',
    image: 'https://images.unsplash.com/photo-1624855600799-ac8e8bddd1da?auto=format&fit=crop&w=800&q=80',
    description: 'Qualquer hambúrguer + fritas + bebida à sua escolha.'
  },
  {
    id: 12,
    name: 'Festa BBQ',
    category: 'Combos',
    price: 109.90,
    active: true,
    badge: '🔥 Popular',
    image: 'https://images.unsplash.com/photo-1608877907149-a206d75ba011?auto=format&fit=crop&w=800&q=80',
    description: 'Costelas + pulled pork + brisket + 2 acompanhamentos + pão de milho. Serve 2.'
  },
  {
    id: 13,
    name: 'Smash Cheddar Triplo',
    category: 'Smash Burgers',
    price: 49.90,
    active: true,
    badge: '🔥 Popular',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
    description: 'Três smash burgers, cheddar cremoso, cebola crispy e molho especial defumado.'
  },
  {
    id: 14,
    name: 'Burger da Casa com Cebola Roxa',
    category: 'Smash Burgers',
    price: 44.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1551782450-17144efb9c50?auto=format&fit=crop&w=800&q=80',
    description: 'Hambúrguer artesanal com queijo, cebola roxa, alface fresco e maionese da casa.'
  },
  {
    id: 15,
    name: 'Costelinha BBQ',
    category: 'Especialidades BBQ',
    price: 72.90,
    active: true,
    badge: '🏆 Premiado',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Costelinha suína defumada com molho barbecue, finalizada na brasa.'
  },
  {
    id: 16,
    name: 'Mac and Cheese Defumado',
    category: 'Acompanhamentos',
    price: 28.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1697874063828-e3e3d977bdba?auto=format&fit=crop&w=800&q=80',
    description: 'Macarrão cremoso com mix de queijos e toque defumado da casa.'
  },
  {
    id: 17,
    name: 'Batata Rústica',
    category: 'Acompanhamentos',
    price: 22.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1589311671025-647c03293eaa?auto=format&fit=crop&w=800&q=80',
    description: 'Batatas rústicas temperadas, crocantes por fora e macias por dentro.'
  },
  {
    id: 18,
    name: 'Limonada Artesanal',
    category: 'Bebidas',
    price: 14.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=800&q=80',
    description: 'Limonada natural gelada, feita na hora.'
  },
  {
    id: 19,
    name: 'Guaraná 350ml',
    category: 'Bebidas',
    price: 9.00,
    active: true,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80',
    description: 'Guaraná lata 350ml gelado.'
  },
  {
    id: 20,
    name: 'Combo Família Urban',
    category: 'Combos',
    price: 149.90,
    active: true,
    badge: '🔥 Oferta',
    image: 'https://images.unsplash.com/photo-1639031665279-3a0fcb3244df?auto=format&fit=crop&w=800&q=80',
    description: '4 hambúrgueres, 2 batatas grandes, 4 bebidas e molho extra. Serve até 4 pessoas.'
  },
  {
    id: 21,
    name: 'Combo Brasa Individual',
    category: 'Combos',
    price: 59.90,
    active: true,
    image: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=800&q=80',
    description: '1 smash burger, batata rústica e bebida à escolha.'
  }
];

export const reviews: Review[] = [
  {
    initials: 'JM',
    name: 'João Martinez',
    date: '2026-03-12',
    rating: 5,
    text: 'Simplesmente incrível! O Urban Special chegou quente, suculento e com molho perfeito.',
    helpful: 24
  },
  {
    initials: 'ST',
    name: 'Sarah Thompson',
    date: '2026-03-11',
    rating: 5,
    text: 'Entrega rápida e embalagem excelente. O hambúrguer não chegou murcho.',
    helpful: 31
  },
  {
    initials: 'MC',
    name: 'Mike Chen',
    date: '2026-03-11',
    rating: 5,
    text: 'BBQ legítimo. O pulled pork me lembrou casas tradicionais de churrasco americano.',
    helpful: 18
  },
  {
    initials: 'AS',
    name: 'Amanda Silva',
    date: '2026-03-10',
    rating: 4,
    text: 'O Jalapeño Fire tem o nível perfeito de picância. Só demorou um pouco mais que o esperado.',
    helpful: 12
  },
  {
    initials: 'DR',
    name: 'David Rodriguez',
    date: '2026-03-10',
    rating: 5,
    text: 'Dark kitchen feita do jeito certo: tudo chegou fresco, quente e muito bem embalado.',
    helpful: 27
  }
];
