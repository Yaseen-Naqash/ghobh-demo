const PartnerData = {
  account: { phone: '09120000000', password: 'Ghobh1405' },
  products: [
    { id: 'm750', name: 'طلای آب‌شده ۱۸ عیار', fineness: 750, karat: 18, group: 'آب‌شده', quote: 'melted750', image: 'melted-750', min: 5, max: 150 },
    { id: 'm705', name: 'طلای آب‌شده ۱۷ عیار', fineness: 705, karat: 17, group: 'آب‌شده', quote: 'melted705', image: 'melted-705', min: 5, max: 85 },
    { id: 'b995', name: 'شمش کارگاهی', fineness: 995, group: 'موجودی ویژه', quote: 'gold24', factor: .995, image: 'bullion-995', min: 10, max: 50 }
  ],
  orders: [
    { id: 'Q-1046', kind: 'buy', product: 'm750', fineness: 750, grams: 12, rate: 14750000, at: '2026-12-11T08:25:00Z', status: 'pending', notes: 'تماس برای هماهنگی تحویل.' },
    { id: 'Q-1045', kind: 'buy', product: 'b995', fineness: 995, grams: 10, rate: 19640000, at: '2026-12-10T10:20:00Z', status: 'confirmed', notes: 'هماهنگی تلفنی برای زمان تسویه و تحویل.' },
    { id: 'Q-1042', kind: 'sell', product: 'm705', fineness: 705, grams: 5, rate: 13800000, at: '2026-12-09T08:30:00Z', status: 'completed', notes: 'عیار بررسی و معامله ثبت شد.' },
    { id: 'Q-1040', kind: 'buy', product: 'm750', fineness: 750, grams: 8, rate: 14750000, at: '2026-12-07T08:45:00Z', status: 'completed', notes: 'تحویل پس از هماهنگی با فروشگاه.' },
    { id: 'Q-1038', kind: 'buy', product: 'm705', fineness: 705, grams: 5, rate: 13780000, at: '2026-12-05T07:15:00Z', status: 'cancelled', notes: 'به درخواست همکار لغو شد.' }
  ],
  // Amounts use the partner's perspective. Positive means credit.
  transactions: [
    { at: '2026-12-07T09:00:00Z', type: 'buy', label: 'خرید', order: 'Q-1040', amount: -118000000 },
    { at: '2026-12-07T09:15:00Z', type: 'payment', label: 'تسویه', description: 'تسویه با قُبه', order: 'Q-1040', amount: 118000000 },
    { at: '2026-12-09T08:45:00Z', type: 'sell', label: 'فروش', order: 'Q-1042', amount: 69000000 },
    { at: '2026-12-09T09:30:00Z', type: 'payment', label: 'تسویه', description: 'تسویه با همکار', order: 'Q-1042', amount: -63000000 }
  ]
};
