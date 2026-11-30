// SAMPLE TEXT: these reviews and names are made up so you can preview the layout.
// Replace them with real customer reviews before you share the site publicly.
//
// quote      : the customer's review
// name       : customer name
// detail     : project type and city (optional)
// ur         : the same review in Urdu (optional; English is shown if missing): { quote, name, detail }
// photo      : profile picture (optional). Put the image in client/public/testimonials/ and use '/testimonials/ali.jpg'.
//              Leave it out and a circle with the customer's initials is shown instead.
// projectUrl : link opened by the "View Project" button (https://... or '#projects'). Leave it out to hide the button.
// Delete every entry to hide the whole Testimonials section.
export const TESTIMONIALS = [
  {
    quote: 'The team measured everything twice and our glass partition fitted perfectly. Clean finishing, and they left the place tidy.',
    name: 'Ahmed Raza',
    detail: 'Glass partition, Mirpur Khas',
    ur: { quote: 'ٹیم نے ہر چیز دو بار ناپی اور ہماری شیشے کی پارٹیشن بالکل ٹھیک فٹ ہوئی۔ فنشنگ صاف تھی اور انہوں نے جگہ بھی صاف چھوڑی۔', name: 'احمد رضا', detail: 'شیشے کی پارٹیشن، میرپور خاص' },
    photo: '/testimonials/ahmed.png',
    projectUrl: '#projects',
  },
  {
    quote: 'We replaced all our windows with aluminium frames. They look sharp, slide smoothly, and the installation was quick.',
    name: 'Fatima Noor',
    detail: 'Aluminium windows, Hyderabad',
    ur: { quote: 'ہم نے اپنی تمام کھڑکیاں ایلومینیم فریموں میں بدلوائیں۔ وہ شاندار لگتی ہیں، آسانی سے چلتی ہیں اور تنصیب جلدی ہو گئی۔', name: 'فاطمہ نور', detail: 'ایلومینیم کھڑکیاں، حیدرآباد' },
    photo: '/testimonials/fatima.png',
    projectUrl: '#projects',
  },
  {
    quote: 'Good quality material and honest pricing. The shop front glass was installed on time and looks great.',
    name: 'Bilal Shaikh',
    detail: 'Shop front glass, Mirpur Khas',
    ur: { quote: 'مواد کا معیار اچھا اور قیمت ایماندارانہ۔ دکان کے سامنے کا شیشہ وقت پر لگ گیا اور بہت اچھا لگ رہا ہے۔', name: 'بلال شیخ', detail: 'دکان کا فرنٹ گلاس، میرپور خاص' },
    photo: '/testimonials/bilal.png',
    projectUrl: '#projects',
  },
];
