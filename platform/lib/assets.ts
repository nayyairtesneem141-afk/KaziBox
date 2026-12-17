/**
 * Asset mapping helpers for Hadjir's official KaziBox SVG assets under /assets/.
 */

export const KAZIBOX_LOGO_SVG = '/assets/01-logo/kazibox.svg';

const MODULE_ICON_MAP: Record<string, string> = {
  'hotel-property': '/assets/02-icones-applications/kaziplanning.svg',
  'garage-auto': '/assets/02-icones-applications/kazidriver.svg',
  garage: '/assets/02-icones-applications/kazidriver.svg',
  'taxi-fleet': '/assets/02-icones-applications/kazidriver.svg',
  'hair-salon': '/assets/02-icones-applications/kaziplanning.svg',
  salon: '/assets/02-icones-applications/kaziplanning.svg',
  'salon-beauty': '/assets/02-icones-applications/kaziplanning.svg',
  pharmacy: '/assets/02-icones-applications/kazisoins-kazipharma.svg',
  pharmastock: '/assets/02-icones-applications/kazisoins-kazipharma.svg',
  restaurant: '/assets/02-icones-applications/kazicaisse.svg',
  'tool-margin-calculator': '/assets/02-icones-applications/budget-personnel.svg',
  'tool-qr-code': '/assets/02-icones-applications/pointageqr.svg',
  'tool-image-compressor': '/assets/02-icones-applications/kazistock.svg',
  'tool-img-to-pdf': '/assets/02-icones-applications/kazifacture.svg',
  kaziplanning: '/assets/02-icones-applications/kaziplanning.svg',
  kaziachat: '/assets/02-icones-applications/kaziachat.svg',
  pointageqr: '/assets/02-icones-applications/pointageqr.svg',
  relancepay: '/assets/02-icones-applications/relancepay.svg',
  kazisoins: '/assets/02-icones-applications/kazisoins-kazipharma.svg',
  kazipharma: '/assets/02-icones-applications/kazisoins-kazipharma.svg',
  kazistock: '/assets/02-icones-applications/kazistock.svg',
  starcall: '/assets/02-icones-applications/starcall-space.svg',
  confirmact: '/assets/02-icones-applications/confirmact.svg',
  kazifacture: '/assets/02-icones-applications/kazifacture.svg',
  kazidriver: '/assets/02-icones-applications/kazidriver.svg',
  divinecall: '/assets/02-icones-applications/divinecall.svg',
  stopdanger: '/assets/02-icones-applications/stopdanger.svg',
  kazicaisse: '/assets/02-icones-applications/kazicaisse.svg',
  'budget-personnel': '/assets/02-icones-applications/budget-personnel.svg',
  decido: '/assets/02-icones-applications/decido.svg',
  kazivendeur: '/assets/02-icones-applications/kazivendeur.svg',
};

const TRADE_ICON_MAP: Record<string, string> = {
  all: '/assets/03-tuiles-metiers/tous.svg',
  automotive: '/assets/03-tuiles-metiers/artisans.svg',
  artisans: '/assets/03-tuiles-metiers/artisans.svg',
  beauty: '/assets/03-tuiles-metiers/artisans.svg',
  commerce: '/assets/03-tuiles-metiers/commerce.svg',
  retail: '/assets/03-tuiles-metiers/commerce.svg',
  construction: '/assets/03-tuiles-metiers/construction.svg',
  education: '/assets/03-tuiles-metiers/education.svg',
  finance: '/assets/03-tuiles-metiers/argent.svg',
  food: '/assets/03-tuiles-metiers/restauration.svg',
  restaurant: '/assets/03-tuiles-metiers/restauration.svg',
  hospitality: '/assets/03-tuiles-metiers/restauration.svg',
  health: '/assets/03-tuiles-metiers/sante.svg',
  pharmacy: '/assets/03-tuiles-metiers/sante.svg',
  logistics: '/assets/03-tuiles-metiers/transport.svg',
  transport: '/assets/03-tuiles-metiers/transport.svg',
  services: '/assets/03-tuiles-metiers/autres.svg',
  utilities: '/assets/03-tuiles-metiers/autres.svg',
  other: '/assets/03-tuiles-metiers/autres.svg',
};

const NEED_ICON_MAP: Record<string, string> = {
  all: '/assets/04-tuiles-besoins/tous-les-besoins.svg',
  sell: '/assets/04-tuiles-besoins/vendre.svg',
  expenses: '/assets/04-tuiles-besoins/depenses.svg',
  stock: '/assets/04-tuiles-besoins/stock.svg',
  clients: '/assets/04-tuiles-besoins/clients.svg',
  invoices: '/assets/04-tuiles-besoins/factures.svg',
  transport: '/assets/04-tuiles-besoins/transport.svg',
  appointments: '/assets/04-tuiles-besoins/rendez-vous.svg',
};

export function getModuleAssetIcon(slugOrId?: string, category?: string): string {
  const key = (slugOrId || '').toLowerCase();
  if (MODULE_ICON_MAP[key]) return MODULE_ICON_MAP[key];
  const cat = (category || '').toLowerCase();
  if (cat === 'health') return '/assets/02-icones-applications/kazisoins-kazipharma.svg';
  if (cat === 'food' || cat === 'hospitality') return '/assets/02-icones-applications/kazicaisse.svg';
  if (cat === 'logistics' || cat === 'automotive') return '/assets/02-icones-applications/kazidriver.svg';
  if (cat === 'beauty') return '/assets/02-icones-applications/kaziplanning.svg';
  if (cat === 'finance') return '/assets/02-icones-applications/budget-personnel.svg';
  if (cat === 'commerce' || cat === 'retail') return '/assets/02-icones-applications/kazivendeur.svg';
  return '/assets/02-icones-applications/kazistock.svg';
}

export function getTradeAssetIcon(category?: string): string {
  const key = (category || 'all').toLowerCase();
  return TRADE_ICON_MAP[key] || '/assets/03-tuiles-metiers/autres.svg';
}

export function getNeedAssetIcon(needId?: string): string {
  const key = (needId || 'all').toLowerCase();
  return NEED_ICON_MAP[key] || '/assets/04-tuiles-besoins/tous-les-besoins.svg';
}
