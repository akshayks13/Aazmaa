export const templates = {
  bakery: {
    title: 'The school breakfast',
    quantity: 200,
    size: 40,
    slots: 6,
    reserved: 1,
    later: 1,
    fee: 300,
    budget: 500,
  },
  printing: {
    title: 'The concert posters',
    quantity: 750,
    size: 100,
    slots: 9,
    reserved: 2,
    later: 0,
    fee: 200,
    budget: 400,
  },
  delivery: {
    title: 'The library move',
    quantity: 45,
    size: 8,
    slots: 6,
    reserved: 1,
    later: 1,
    fee: 250,
    budget: 1000,
  },
  tailoring: {
    title: 'The uniform order',
    quantity: 70,
    size: 10,
    slots: 6,
    reserved: 1,
    later: 1,
    fee: 150,
    budget: 300,
  },
}
export const names = {
  design: 'Any experience',
  bakery: 'Bakery',
  printing: 'Print shop',
  delivery: 'Delivery van',
  tailoring: 'Tailoring',
}
export const shiftArt = (trade) => '/art/' + (trade === 'printing' ? 'print-shop' : trade) + '.webp'
export const units = {
  design: 'Order quantity',
  bakery: 'Buns',
  printing: 'Posters',
  delivery: 'Boxes',
  tailoring: 'Shirts',
}
export const lost = {
  design: 'After the first promise, one slot disappears. Rush bookings cost double.',
  bakery: 'The oven needs cleaning. You lose one batch before pickup.',
  printing: 'A paper jam costs one print run before pickup.',
  delivery: 'A road closure costs one trip before the deadline.',
  tailoring: 'A machine needs repair. You lose one batch before pickup.',
}
export const labels = {
  quantity: 'Order quantity',
  size: 'Units per batch',
  slots: 'Total slots before pickup',
  reserved: 'Already booked',
  later: 'Batches allowed later',
  fee: 'Partner fee per batch (₹)',
  budget: 'Partner budget (₹)',
}
export const prompts = {
  quantity: 'How many items did the customer order?',
  size: 'How many items fit in one batch or trip?',
  slots: 'How many slots are there before pickup, including existing bookings?',
  reserved: 'How many of those slots are already booked?',
  later: 'How many batches will the customer accept after pickup?',
  fee: 'How much does a partner charge for one batch in rupees?',
  budget: 'How many rupees can you spend on the partner in total?',
}
export const sample =
  'A school ordered 200 buns. The oven fits 40 per batch. We have 6 slots before pickup, 1 already booked. They can take 1 batch later. A partner charges ₹300 per batch and we have a ₹500 budget.'
