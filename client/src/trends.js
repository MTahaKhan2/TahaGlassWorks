// Cards for the "Our Trends" section.
// title / price : shown under the image
// image         : photo path. Put the file in client/public/trends/ and use '/trends/your-photo.webp'
//                 (leave it '' to show a placeholder picture)
// ur            : the same title and price in Urdu (optional; English is shown if missing)
// Add or remove cards freely. Delete every entry to hide the whole section.
const ur = (title) => ({ title, price: '12,000 روپے' });
export const TRENDS = [
  { title: 'Sculpt Wave Wall Mirror', price: '12,000 PKR', image: '/trends/sculpt-wave-wall.webp', ur: ur('سکلپٹ ویو وال مرر') },
  { title: 'Sculpt Wave Standing Mirror', price: '12,000 PKR', image: '/trends/sculpt-wave-standing.webp', ur: ur('سکلپٹ ویو اسٹینڈنگ مرر') },
  { title: 'Sculpt Wave Standing Mirror', price: '12,000 PKR', image: '/trends/sculpt-wave-bedroom-2.webp', ur: ur('سکلپٹ ویو اسٹینڈنگ مرر') },
  { title: 'Sculpt Wave Standing Mirror', price: '12,000 PKR', image: '/trends/sculpt-wave-bedroom-1.webp', ur: ur('سکلپٹ ویو اسٹینڈنگ مرر') },
  { title: 'Sculpt Wave Mirror', price: '12,000 PKR', image: '/trends/sculpt-wave-workshop.webp', ur: ur('سکلپٹ ویو مرر') },
];
