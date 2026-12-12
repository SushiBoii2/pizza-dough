/* Money settings. This is the only file to edit when an account is approved. */
window.SITE_CONFIG = {
  /* Amazon Associates tracking ID, for example "sushi002-22".
     Leave this empty until Amazon approves the account.
     An empty tag means the links still work, but earn nothing. */
  amazonTag: '',

  /* Store used for the links. Change to www.amazon.com if most readers are in the US. */
  amazonHost: 'www.amazon.com.au',

  /* Contact address shown on the contact page. Leave empty until one exists. */
  contactEmail: '',

  /* Amazon search pages used by the links. No product IDs are invented. */
  items: {
    scale: { label: '0.1 g digital kitchen scale', q: 'digital kitchen scale 0.1g' },
    steel: { label: 'pizza steel', q: 'pizza steel for oven' },
    stone: { label: 'pizza stone', q: 'pizza stone for oven' },
    peel: { label: 'pizza peel', q: 'pizza peel metal' },
    tubs: { label: 'dough containers', q: 'dough proofing containers' },
    thermometer: { label: 'infrared thermometer', q: 'infrared thermometer' },
    pan: { label: 'cast iron pan', q: 'cast iron skillet 30cm' },
    gfFlour: { label: 'gluten free bread flour', q: 'gluten free bread flour blend' }
  }
};
