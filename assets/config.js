/* Money settings. This is the only file to edit when an account changes. */
window.SITE_CONFIG = {
  /* Amazon Associates tracking ID, Australian program. */
  amazonTag: 'sushidough20a-22',

  /* Store used for the links. Change to www.amazon.com if a .com tag is added later. */
  amazonHost: 'www.amazon.com.au',

  /* Contact address shown on the contact page. Leave empty until one exists. */
  contactEmail: '',

  /* Every item below is a real product page on amazon.com.au, checked on
     12 December 2026. asin is the product number at the end of the /dp/ address.
     q is a search fallback, used only if an asin is removed. */
  items: {
    scale:       { label: 'NEXT-SHINE 5 kg digital kitchen scale, 0.1 g', asin: 'B07T4G8599', q: 'digital kitchen scale 0.1g' },
    stone:       { label: 'Cordierite pizza stone, 12 x 15 inch', asin: 'B0CZS9WTSR', q: 'pizza stone for oven' },
    steel:       { label: 'Baking Steel, 14 x 16 inch steel plate', asin: 'B00N205G22', q: 'pizza steel for oven' },
    peel:        { label: 'KITCHUS 16 inch metal pizza peel', asin: 'B094DPS7S3', q: 'pizza peel metal' },
    thermometer: { label: 'TempPro infrared thermometer', asin: 'B07VTPJXH9', q: 'infrared thermometer' },
    boxes:       { label: 'Vodolo dough proofing boxes, set of 6', asin: 'B0C69BR72B', q: 'dough proofing containers' },
    scraper:     { label: 'Winco stainless steel dough scraper', asin: 'B0017HUR9E', q: 'dough scraper' },
    flour00:     { label: 'Caputo 00 Cuoco pizza flour, 5 kg', asin: 'B00X45YJV4', q: 'tipo 00 pizza flour' },
    gfFlour:     { label: 'King Arthur gluten free bread and pizza mix', asin: 'B00OZENFT0', q: 'gluten free bread flour blend' },
    pan:         { label: 'Lodge 10.25 inch cast iron skillet', asin: 'B00006JSUA', q: 'cast iron skillet 30cm' }
  }
};
