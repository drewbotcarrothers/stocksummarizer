/**
 * Resolves verified, CC-licensed Canadian editorial photography already hosted in
 * public/images/ (1280x720 + 640w WebP/JPG) for every /stocks/tsx/[ticker]/ page.
 *
 * Returns a hero photo (used on-page and as og:image for max-image-preview:large)
 * plus a distinct secondary editorial photo for mid-page visual rhythm.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { TsxStock } from './tsx-stocks';

export interface EditorialPhoto {
  /** Base path without extension, e.g. "/images/sectors/banks" */
  base: string;
  jpg: string;
  jpg640?: string;
  webp?: string;
  webp640?: string;
  alt: string;
  caption: string;
  credit: string;
}

interface PhotoSpec {
  base: string;
  alt: string;
  caption: string;
  credit: string;
}

const PHOTOS: Record<string, PhotoSpec> = {
  financialDistrict: {
    base: '/images/sectors/banks',
    alt: 'Night view of Toronto’s financial district, including First Canadian Place and Scotia Plaza',
    caption: 'Toronto’s Bay Street financial district — home to Canada’s largest banks, asset managers, and TSX-listed financial issuers.',
    credit: 'Photo by Arild Vågen (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  bankOfCanada: {
    base: '/images/sectors/banks-bank-of-canada',
    alt: 'Bank of Canada headquarters on Wellington Street in Ottawa',
    caption: 'Bank of Canada headquarters in Ottawa — domestic policy rates remain a primary macro lever for Canadian equities and yields.',
    credit: 'Photo by Colin Rose (CC BY 2.0), via Wikimedia Commons.',
  },
  torontoSkyline: {
    base: '/images/sectors/insurers-manulife-skyline',
    alt: 'Downtown Toronto skyline and CN Tower viewed from the Manulife Centre',
    caption: 'Downtown Toronto skyline — the headquarters hub for Canada’s major financial, asset-management, and real-asset franchises.',
    credit: 'Photo by Cyrobyte (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  insurersTower: {
    base: '/images/sectors/insurers',
    alt: 'Sun Life Centre office towers at King Street West and University Avenue in Toronto',
    caption: 'King Street West & University Avenue in Toronto, anchoring Canada’s life insurance and diversified financial sector.',
    credit: 'Photo by Ken Lund (CC BY-SA 2.0), via Wikimedia Commons.',
  },
  goldMine: {
    base: '/images/sectors/gold-precious-metals',
    alt: 'Open-pit gold mine with terraced pit walls and haul road',
    caption: 'Open-pit gold mining operations — TSX-listed precious-metal producers and royalty firms anchor global gold equity markets.',
    credit: 'Photo by jhm_ (CC BY 2.0), via Wikimedia Commons.',
  },
  goldCamp: {
    base: '/images/sectors/gold-precious-metals-hollinger',
    alt: 'Historic Hollinger gold mine headframes in Timmins, Ontario',
    caption: 'Timmins, Ontario — one of Canada’s historic gold mining districts supporting generations of TSX resource issuers.',
    credit: 'Vintage postcard via pkdon50 (CC BY 2.0), Wikimedia Commons.',
  },
  copperMine: {
    base: '/images/sectors/base-metals-mining',
    alt: 'Highland Valley copper mine in British Columbia beside turquoise tailings pond',
    caption: 'Highland Valley copper complex in British Columbia — illustrating the scale of Canadian base-metals and critical-minerals mining.',
    credit: 'Photo by Alvestrand (CC BY-SA 3.0), via Wikimedia Commons.',
  },
  copperOverlook: {
    base: '/images/sectors/base-metals-mining-overlook',
    alt: 'Mining haul trucks overlooking the Highland Valley copper pit near Logan Lake, British Columbia',
    caption: 'Haul trucks above the Highland Valley pit in British Columbia — capital intensity and operating grades drive mining cash flow.',
    credit: 'Photo by Jeffrey Wynne (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  oilSands: {
    base: '/images/sectors/oil-gas-producers',
    alt: 'Aerial view of Alberta oil-sands operations and tailings basins',
    caption: 'Northeast Alberta energy operations — Western Canadian producers generate a large share of TSX free cash flow and dividends.',
    credit: 'Photo by Dicklyon (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  haulTruck: {
    base: '/images/sectors/oil-gas-producers-haul-truck',
    alt: 'Heavy mining haul truck in Fort McMurray, Alberta',
    caption: 'Fort McMurray heavy equipment — sustaining capital discipline and realized differentials drive Canadian energy returns.',
    credit: 'Photo by Wilson Hui (CC BY 2.0), via Wikimedia Commons.',
  },
  pipeline: {
    base: '/images/sectors/midstream-pipelines',
    alt: 'Large-diameter pipeline construction along a forested right-of-way in Alberta',
    caption: 'Canadian energy infrastructure right-of-way — fee-based midstream and industrial networks underpin long-duration cash flows.',
    credit: 'Photo by Jason Woodhead (CC BY 2.0), via Wikimedia Commons.',
  },
  calgaryTower: {
    base: '/images/sectors/midstream-pipelines-transcanada-tower',
    alt: 'Glass office tower in downtown Calgary, Alberta',
    caption: 'Downtown Calgary — corporate headquarters hub for Canadian energy, midstream, and industrial-services operators.',
    credit: 'Photo via Wikimedia Commons (CC BY-SA).',
  },
  reitsEdmonton: {
    base: '/images/sectors/real-estate-reits',
    alt: 'Apartment buildings beside the North Saskatchewan River in Edmonton, Alberta',
    caption: 'Canadian multi-residential real estate in Edmonton — occupancy, rent spreads, and debt refinancing shape REIT cash flows.',
    credit: 'Photo by Chris Woodrich (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  reitsHumberBay: {
    base: '/images/sectors/real-estate-reits-humber-bay',
    alt: 'Residential condominium towers along Humber Bay in Toronto',
    caption: 'Humber Bay waterfront skyline in Toronto — urban population growth and cap-rate spreads anchor Canadian real estate valuations.',
    credit: 'Photo via Wikimedia Commons (CC BY-SA 4.0).',
  },
  retailDollarama: {
    base: '/images/sectors/retail-consumer',
    alt: 'Dollarama storefront on Yonge Street in Toronto',
    caption: 'Yonge Street retail corridor in Toronto — same-store sales, inventory turns, and private-label mix drive Canadian retail margins.',
    credit: 'Photo by Dillan Payne (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  retailLoblaws: {
    base: '/images/sectors/retail-consumer-loblaws',
    alt: 'Loblaws grocery supermarket exterior in Ontario',
    caption: 'Canadian grocery and everyday-essentials retail — steady foot traffic supports defensive cash flow across cycles.',
    credit: 'Photo by Canmenwalker (CC BY 4.0), via Wikimedia Commons.',
  },
  consumerStaples: {
    base: '/images/investing/analyze-dividends-canadian-consumer-staples',
    alt: 'Metro grocery store exterior in Toronto, Ontario',
    caption: 'Toronto grocery retail — pricing power and store-network scale separate durable consumer-staples compounders.',
    credit: 'Photo by JFVoll (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  consumerDiscretionary: {
    base: '/images/investing/analyze-dividends-canadian-consumer-discretionary',
    alt: 'Canadian Tire retail storefront with Canadian flag banner',
    caption: 'Canadian consumer discretionary retail — household debt sensitivity and brand loyalty dictate through-cycle profitability.',
    credit: 'Photo by Sikander Iqbal (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  softwareToronto: {
    base: '/images/sectors/software-tech',
    alt: 'Historic brick block beside glass technology offices on Duncan Street in Toronto',
    caption: 'Toronto’s downtown technology corridor — recurring software revenue and capital allocation drive TSX tech compounders.',
    credit: 'Photo by Can Pac Swire (CC BY-SA 2.0), via Wikimedia Commons.',
  },
  softwareOffice: {
    base: '/images/sectors/software-tech-kennedy',
    alt: 'Curved glass corporate technology office building in Scarborough, Ontario',
    caption: 'Greater Toronto corporate tech campus — high gross margins and net dollar retention underpin software free cash flow.',
    credit: 'Photo by Jason Zhang (CC BY-SA 3.0), via Wikimedia Commons.',
  },
  telecomBell: {
    base: '/images/sectors/telecom',
    alt: 'Downtown Montreal telecommunications office tower against a blue sky',
    caption: 'Montreal’s telecommunications corridor — spectrum CapEx, wireless ARPU, and dividend coverage define Canadian telecom returns.',
    credit: 'Photo by Jeangagnon (CC BY-SA 3.0), via Wikimedia Commons.',
  },
  telecomTower: {
    base: '/images/sectors/telecom-sasktel',
    alt: 'Tall lattice wireless communications tower in Saskatchewan',
    caption: 'Canadian wireless and broadband tower infrastructure — capital intensity shapes free cash flow across communications networks.',
    credit: 'Photo via Wikimedia Commons (CC BY-SA).',
  },
  railRockies: {
    base: '/images/sectors/transportation',
    alt: 'Freight locomotives hauling railcars through forest in Alberta',
    caption: 'Western Canadian rail corridor — Class I freight networks, aviation, and logistics link Canada’s export economy.',
    credit: 'Photo by Kabelleger / David Gubler (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  railMorants: {
    base: '/images/sectors/transportation-morants-curve',
    alt: 'Canadian freight train rounding Morant’s Curve in the Rocky Mountains',
    caption: 'Kicking Horse Pass rail corridor — operating ratios and volume mix anchor Canadian transportation earnings.',
    credit: 'Photo by Kabelleger / David Gubler (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  utilitiesHydro: {
    base: '/images/sectors/utilities',
    alt: 'Sir Adam Beck hydroelectric generating station beside the Niagara River in Ontario',
    caption: 'Sir Adam Beck hydroelectric station in Niagara, Ontario — regulated rate bases and contracted power generation drive utility payouts.',
    credit: 'Photo by Changku88 (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  utilitiesLines: {
    base: '/images/sectors/utilities-beck-lines',
    alt: 'High-voltage transmission power lines overlooking the Niagara River',
    caption: 'High-voltage transmission infrastructure in Ontario — rate-base growth and interest-rate sensitivity frame utility valuations.',
    credit: 'Photo by Mr. Matté (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  industrialsInfra: {
    base: '/images/investing/analyze-dividends-canadian-industrials',
    alt: 'Heavy construction excavator working on municipal infrastructure in Windsor, Ontario',
    caption: 'Canadian civil and industrial infrastructure — project backlog quality and margin execution drive industrial cash flow.',
    credit: 'Photo by Crisco 1492 (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  steelMill: {
    base: '/images/investing/analyze-industrials-cycle-backlog-clues',
    alt: 'Industrial steel mill smokestacks along Hamilton harbour in Ontario',
    caption: 'Hamilton harbour industrial corridor — capacity utilization, backlog cycles, and working capital shape manufacturing returns.',
    credit: 'Photo by K2HWY (CC BY 4.0), via Wikimedia Commons.',
  },
  agribusiness: {
    base: '/images/investing/analyze-dividends-canadian-agribusiness',
    alt: 'Fertilizer storage domes and bulk-handling conveyor gantries',
    caption: 'Global fertilizer and process-industry logistics — commodity input spreads and export volumes drive cash-flow cycles.',
    credit: 'Photo by Calistemon (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  healthcare: {
    base: '/images/investing/analyze-dividends-canadian-healthcare',
    alt: 'Three-storey brick retirement and healthcare residence in Bowmanville, Ontario',
    caption: 'Canadian healthcare and senior-living infrastructure — demographic demand and staffing efficiency drive operating margins.',
    credit: 'Photo by Dillan Payne (CC BY-SA 4.0), via Wikimedia Commons.',
  },
  canadianTaxAccount: {
    base: '/images/investing/account-location-canadian-dividend-stocks',
    alt: 'Canada Post community mailboxes in Ontario',
    caption: 'Canadian DIY investing — placing TSX dividends in the right TFSA, RRSP, FHSA, or taxable account reduces lifetime tax drag.',
    credit: 'Photo by Dillan Payne (CC BY-SA 4.0), via Wikimedia Commons.',
  },
};

function hydratePhoto(spec: PhotoSpec): EditorialPhoto {
  const pub = join(process.cwd(), 'public');
  const jpg = `${spec.base}.jpg`;
  const jpg640 = `${spec.base}-640.jpg`;
  const webp = `${spec.base}.webp`;
  const webp640 = `${spec.base}-640.webp`;
  return {
    base: spec.base,
    jpg,
    jpg640: existsSync(join(pub, jpg640.slice(1))) ? jpg640 : undefined,
    webp: existsSync(join(pub, webp.slice(1))) ? webp : undefined,
    webp640: existsSync(join(pub, webp640.slice(1))) ? webp640 : undefined,
    alt: spec.alt,
    caption: spec.caption,
    credit: spec.credit,
  };
}

function pickSectorPair(stock: TsxStock): [PhotoSpec, PhotoSpec] {
  const sec = (stock.sectorSlug ?? stock.sectorName ?? '').toLowerCase();
  const comp = stock.company.toLowerCase();
  const isReit = /\.un$/i.test(stock.ticker) || /reit|real estate|properties|residential|apartments/i.test(comp);
  const isGold = /gold|silver|precious|royalty|bullion|franco|wheaton|agnico|barrick|kinross|alamos|lundin gold/i.test(comp);

  if (sec.includes('bank')) return [PHOTOS.financialDistrict, PHOTOS.bankOfCanada];
  if (sec.includes('insur')) return [PHOTOS.insurersTower, PHOTOS.torontoSkyline];
  if (sec.includes('real-estate') || sec.includes('reit') || isReit) return [PHOTOS.reitsEdmonton, PHOTOS.reitsHumberBay];
  if (sec.includes('finance')) return [PHOTOS.financialDistrict, PHOTOS.torontoSkyline];
  if (sec.includes('gold') || (sec.includes('non-energy') && isGold)) return [PHOTOS.goldMine, PHOTOS.goldCamp];
  if (sec.includes('base-metals') || sec.includes('non-energy') || sec.includes('mining')) return [PHOTOS.copperMine, PHOTOS.copperOverlook];
  if (sec.includes('midstream') || sec.includes('pipeline')) return [PHOTOS.pipeline, PHOTOS.calgaryTower];
  if (sec.includes('oil') || sec.includes('energy')) return [PHOTOS.oilSands, PHOTOS.haulTruck];
  if (sec.includes('utilit')) return [PHOTOS.utilitiesHydro, PHOTOS.utilitiesLines];
  if (sec.includes('telecom') || sec.includes('comm')) return [PHOTOS.telecomBell, PHOTOS.telecomTower];
  if (sec.includes('transport')) return [PHOTOS.railRockies, PHOTOS.railMorants];
  if (sec.includes('software') || sec.includes('tech')) return [PHOTOS.softwareToronto, PHOTOS.softwareOffice];
  if (sec.includes('retail')) return [PHOTOS.retailDollarama, PHOTOS.retailLoblaws];
  if (sec.includes('consumer non-durable')) return [PHOTOS.consumerStaples, PHOTOS.retailLoblaws];
  if (sec.includes('consumer')) return [PHOTOS.consumerDiscretionary, PHOTOS.retailDollarama];
  if (sec.includes('health')) return [PHOTOS.healthcare, PHOTOS.canadianTaxAccount];
  if (sec.includes('process')) return [PHOTOS.agribusiness, PHOTOS.steelMill];
  if (sec.includes('producer') || sec.includes('industrial') || sec.includes('distribution') || sec.includes('commercial')) {
    return [PHOTOS.industrialsInfra, PHOTOS.steelMill];
  }
  return [PHOTOS.torontoSkyline, PHOTOS.canadianTaxAccount];
}

export function getStockEditorialPhotos(stock: TsxStock): {
  hero: EditorialPhoto;
  secondary: EditorialPhoto;
} {
  const [sectorHeroSpec, sectorSecondarySpec] = pickSectorPair(stock);
  const briefImg = stock.briefs[0]?.image;

  // If the stock has its own published Stock Brief hero photo, lead with it!
  if (briefImg && /\.(jpg|jpeg|png|webp)$/i.test(briefImg)) {
    const base = briefImg.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    const pub = join(process.cwd(), 'public');
    if (existsSync(join(pub, briefImg.replace(/^\//, '')))) {
      const hero: EditorialPhoto = {
        base,
        jpg: briefImg,
        jpg640: existsSync(join(pub, `${base}-640.jpg`.slice(1))) ? `${base}-640.jpg` : undefined,
        webp: existsSync(join(pub, `${base}.webp`.slice(1))) ? `${base}.webp` : undefined,
        webp640: existsSync(join(pub, `${base}-640.webp`.slice(1))) ? `${base}-640.webp` : undefined,
        alt: stock.briefs[0]?.imageAlt ?? `${stock.displayCompany ?? stock.company} (TSX: ${stock.ticker}) editorial photo`,
        caption: `${stock.displayCompany ?? stock.company} (TSX: ${stock.ticker}) — featured editorial photo from our latest coverage.`,
        credit: 'See linked stock brief for full media attribution.',
      };
      // Use sectorHeroSpec as secondary if distinct from hero
      const secSpec = sectorHeroSpec.base !== hero.base ? sectorHeroSpec : sectorSecondarySpec;
      return { hero, secondary: hydratePhoto(secSpec) };
    }
  }

  return {
    hero: hydratePhoto(sectorHeroSpec),
    secondary: hydratePhoto(sectorSecondarySpec),
  };
}
