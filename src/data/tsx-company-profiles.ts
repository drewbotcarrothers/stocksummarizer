/**
 * Curated, factual business descriptions for flagship TSX-listed companies.
 * Covers headquarters, business model, core operating segments, and plain-English
 * company overviews for /stocks/tsx/[ticker]/ hubs and Corporation JSON-LD.
 */
import type { TsxStock } from '../lib/tsx-stocks';
import { EXTENDED_COMPANY_PROFILES } from './tsx-company-profiles-extended';

export interface CompanyProfile {
  hq?: string;
  businessModel: string;
  summary: string;
  segments: string[];
}

export const COMPANY_PROFILES: Record<string, CompanyProfile> = {
  // === BIG SIX + CANADIAN BANKS ===
  RY: {
    hq: 'Toronto, ON',
    businessModel: 'Global diversified bank',
    summary:
      'Royal Bank of Canada (RBC) is Canada’s largest bank by market capitalization and one of North America’s largest diversified financial institutions. Following its acquisition of HSBC Bank Canada, RBC holds leading market share across Canadian retail banking, commercial lending, wealth management (including City National in the US), insurance, and global capital markets.',
    segments: ['Personal & Commercial Banking', 'Wealth Management', 'Capital Markets & Insurance'],
  },
  TD: {
    hq: 'Toronto, ON',
    businessModel: 'North American retail bank',
    summary:
      'Toronto-Dominion Bank (TD) is one of Canada’s Big Six banks with a major Canadian personal and commercial banking franchise, TD Direct Investing, wealth management, and TD Securities, alongside a large US East Coast retail banking footprint operating under an asset cap while completing US anti-money-laundering remediation.',
    segments: ['Canadian Personal & Commercial', 'US Retail Banking', 'Wealth, Insurance & Wholesale'],
  },
  BMO: {
    hq: 'Montreal, QC / Toronto, ON',
    businessModel: 'North American commercial bank',
    summary:
      'Bank of Montreal (BMO) is Canada’s oldest bank and a top-10 North American commercial lender following its Bank of the West acquisition. BMO operates Canadian and US personal and commercial banking, BMO Global Asset Management (including a flagship Canadian ETF lineup), private wealth, and BMO Capital Markets.',
    segments: ['Canadian & US Commercial Banking', 'BMO Wealth Management & ETFs', 'BMO Capital Markets'],
  },
  BNS: {
    hq: 'Toronto, ON',
    businessModel: 'Canada & Americas bank',
    summary:
      'The Bank of Nova Scotia (Scotiabank) is a Big Six Canadian bank pairing domestic retail banking (including Tangerine) and global wealth management with an international banking network centered on Mexico, Peru, Chile, and the Caribbean, while refocusing capital toward the North American trade corridor.',
    segments: ['Canadian Banking', 'International Banking (LatAm / Caribbean)', 'Global Wealth & Banking Markets'],
  },
  CM: {
    hq: 'Toronto, ON',
    businessModel: 'Canadian-focused Big Six bank',
    summary:
      'Canadian Imperial Bank of Commerce (CIBC) is a major Canadian bank with a strong domestic mortgage, retail, and commercial lending base, CIBC Asset Management and Wood Gundy wealth advisory, US commercial banking and wealth management, and a growing North American capital markets franchise.',
    segments: ['Canadian Personal & Business Banking', 'Canadian Commercial & Wealth', 'US Commercial & Capital Markets'],
  },
  NA: {
    hq: 'Montreal, QC',
    businessModel: 'Quebec-anchored national bank',
    summary:
      'National Bank of Canada is the sixth-largest Canadian bank, anchored by a dominant retail, commercial, and wealth franchise in Quebec and expanded nationally across Western Canada through its acquisition of Canadian Western Bank (CWB). It also operates a high-ROE Financial Markets division and ABA Bank in Cambodia.',
    segments: ['Personal & Commercial Banking (incl. CWB)', 'Wealth Management', 'Financial Markets & International'],
  },
  EQB: {
    hq: 'Toronto, ON',
    businessModel: 'Digital challenger bank',
    summary:
      'EQB Inc. is the parent company of Equitable Bank, Canada’s largest digital challenger bank operating under the EQ Bank consumer brand. It focuses on alternative single-family residential mortgages, insured multi-unit commercial lending, decumulation products, and high-interest digital deposits without a legacy branch network.',
    segments: ['Personal & Alternative Mortgages', 'Commercial & Multi-Unit Lending', 'EQ Bank Digital Deposits'],
  },

  // === BROOKFIELD ECOSYSTEM & DIVERSIFIED FINANCIALS / INSURERS ===
  BN: {
    hq: 'Toronto, ON',
    businessModel: 'Global alternative asset & real-asset owner',
    summary:
      'Brookfield Corporation is one of the world’s largest global investment firms, deploying long-term capital across alternative asset management (through its controlling stake in Brookfield Asset Management), insurance and annuity-backed Wealth Solutions, and directly owned operating businesses in renewable power, infrastructure, private equity, and premier real estate.',
    segments: ['Asset Management (BAM)', 'Wealth Solutions & Insurance', 'Operating Businesses (Infrastructure, Renewables, Real Estate & PE)'],
  },
  BAM: {
    hq: 'Toronto, ON / New York, NY',
    businessModel: 'Asset-light alternative asset manager',
    summary:
      'Brookfield Asset Management is a pure-play, asset-light global alternative asset manager overseeing institutional and retail capital across renewable power and transition, infrastructure, private equity, real estate, and credit. Revenue is driven primarily by long-duration, fee-bearing capital and management fees.',
    segments: ['Infrastructure & Renewable Transition', 'Private Credit & Real Estate', 'Private Equity Fee-Bearing Capital'],
  },
  BBUC: {
    hq: 'Toronto, ON',
    businessModel: 'Global industrial & services private equity',
    summary:
      'Brookfield Business Corporation provides corporate-share exposure to Brookfield Business Partners, acquiring and operating market-leading business services and industrial companies globally—including advanced energy storage, dealer software, lottery technology, and healthcare services—focused on operational margin expansion.',
    segments: ['Business Services', 'Industrials & Energy Storage', 'Infrastructure Services'],
  },
  MFC: {
    hq: 'Toronto, ON',
    businessModel: 'Global life insurer & wealth manager',
    summary:
      'Manulife Financial Corporation is Canada’s largest life insurer, operating across Asia, Canada, and the United States (under the John Hancock brand), alongside Manulife Investment Management. Its fast-growing Asian insurance and global wealth businesses are primary long-term earnings engines.',
    segments: ['Asia Life & Health Insurance', 'Canada & US (John Hancock)', 'Global Wealth & Asset Management'],
  },
  GWO: {
    hq: 'Winnipeg, MB',
    businessModel: 'International life & retirement insurer',
    summary:
      'Great-West Lifeco is an international financial services holding company controlled by Power Corporation of Canada. It operates Canada Life in Canada, Empower (the second-largest US retirement recordkeeper), and insurance and wealth franchises across the UK, Ireland, and continental Europe.',
    segments: ['Canada Life', 'Empower (US Retirement)', 'Europe & Capital Risk Solutions'],
  },
  SLF: {
    hq: 'Toronto, ON',
    businessModel: 'Life insurance, group benefits & asset management',
    summary:
      'Sun Life Financial provides protection, group health and dental benefits, and wealth solutions across Canada, the United States (including DentaQuest), and Asia, paired with major institutional asset-management franchises MFS Investment Management and SLC Management.',
    segments: ['Asset Management (MFS & SLC)', 'Canada & US Group Benefits', 'Asia Protection & Wealth'],
  },
  IFC: {
    hq: 'Toronto, ON',
    businessModel: 'Property & casualty (P&C) insurer',
    summary:
      'Intact Financial Corporation is Canada’s largest provider of property and casualty insurance (Intact Insurance, belairdirect) and a leading specialty insurer across North America and the UK & Ireland (following its RSA acquisition). Earnings come from disciplined underwriting margins and investment income on float.',
    segments: ['Canadian Personal & Commercial P&C', 'UK & International (RSA)', 'North American Specialty Lines'],
  },
  FFH: {
    hq: 'Toronto, ON',
    businessModel: 'P&C insurance & value-investing conglomerate',
    summary:
      'Fairfax Financial Holdings is a Toronto-based holding company engaged in global property and casualty insurance, reinsurance (Odyssey, Allied World, Brit, Northbridge, Crum & Forster), and value-oriented investment management of its large bond and equity float.',
    segments: ['Global P&C Insurance', 'Reinsurance (Odyssey / Allied World)', 'Investment Float & Non-Insurance Holdings'],
  },
  POW: {
    hq: 'Montreal, QC',
    businessModel: 'Financial services holding company',
    summary:
      'Power Corporation of Canada is an international management and holding company whose core net asset value is anchored by controlling stakes in Great-West Lifeco and IGM Financial, complemented by alternative investment platforms (Sagard, Power Sustainable) and a major stake in Wealthsimple.',
    segments: ['Great-West Lifeco (GWO)', 'IGM Financial & Wealthsimple', 'Alternative Investment Platforms (Sagard)'],
  },
  IGM: {
    hq: 'Winnipeg, MB',
    businessModel: 'Canadian wealth & asset manager',
    summary:
      'IGM Financial is one of Canada’s largest diversified wealth and asset management firms, operating IG Wealth Management and Mackenzie Investments alongside strategic stakes in Rockefeller Capital Management, Wealthsimple, and ChinaAMC.',
    segments: ['IG Wealth Management', 'Mackenzie Investments', 'Strategic Stakes (Wealthsimple, Rockefeller, ChinaAMC)'],
  },
  IAG: {
    hq: 'Quebec City, QC',
    businessModel: 'Canadian insurance & wealth group',
    summary:
      'iA Financial Corporation (Industrial Alliance) is one of Canada’s largest insurance and wealth management groups, offering individual and group insurance, segregated funds, mutual funds, auto/home coverage, and US dealer-services warranty products.',
    segments: ['Insurance Canada', 'Wealth Management', 'US Operations & Dealer Services'],
  },
  DFY: {
    hq: 'Waterloo, ON',
    businessModel: 'Canadian P&C insurer',
    summary:
      'Definity Financial Corporation is one of Canada’s largest property and casualty insurers, operating Economical Insurance, Sonnet (digital direct-to-consumer), Petline, and Family Insurance Solutions across personal auto, home, and commercial lines.',
    segments: ['Personal Auto & Property', 'Commercial Insurance', 'Sonnet Digital Insurance'],
  },
  X: {
    hq: 'Toronto, ON',
    businessModel: 'Exchange operator & financial data provider',
    summary:
      'TMX Group operates Canada’s core equity and derivatives markets—including the Toronto Stock Exchange (TSX), TSX Venture Exchange, Montréal Exchange, and CDCC clearing—alongside a fast-growing global data, analytics, and indexing business (TMX VettaFi and Trayport).',
    segments: ['Global Solutions, Insights & Analytics (Trayport / VettaFi)', 'Capital Formation (Listings)', 'Equities & Derivatives Trading / Clearing'],
  },
  EFN: {
    hq: 'Toronto, ON',
    businessModel: 'Commercial fleet management',
    summary:
      'Element Fleet Management is the largest pure-play automotive fleet manager in the world, providing vehicle acquisition, financing, maintenance, fuel cards, telematics, and remarketing services to corporate and government fleets across North America, Mexico, Australia, and New Zealand.',
    segments: ['Fleet Services & Maintenance', 'Net Financing Revenue', 'Syndication & Originations'],
  },
  ONEX: {
    hq: 'Toronto, ON',
    businessModel: 'Private equity & credit investor',
    summary:
      'Onex Corporation is a Canadian alternative asset manager and principal investor deploying its own balance-sheet capital and institutional third-party funds across North American and European private equity (Onex Partners, ONCAP) and structured credit.',
    segments: ['Private Equity (Onex Partners / ONCAP)', 'Structured & Opportunistic Credit', 'Proprietary Balance-Sheet Investments'],
  },
  FSV: {
    hq: 'Toronto, ON',
    businessModel: 'North American property services',
    summary:
      'FirstService Corporation is a North American leader in essential outsourced property services, operating FirstService Residential (the largest residential property manager in North America) and FirstService Brands (property restoration, roofing, painting, and home improvement franchises).',
    segments: ['FirstService Residential', 'FirstService Brands (Restoration & Roofing)', 'Franchise Property Services'],
  },
  CIGI: {
    hq: 'Toronto, ON',
    businessModel: 'Commercial real estate & engineering services',
    summary:
      'Colliers International Group is a global diversified professional services and investment management firm offering commercial real estate brokerage, leasing, property management, institutional investment management, and a rapidly expanding engineering consultancy platform.',
    segments: ['Commercial Real Estate Services', 'Engineering & Project Management', 'Investment Management'],
  },
  SII: {
    hq: 'Toronto, ON',
    businessModel: 'Precious metals & critical materials asset manager',
    summary:
      'Sprott Inc. is a global alternative asset manager specializing in physical precious-metals and critical-materials trusts (gold, silver, uranium, copper), managed resource equities, and private resource lending.',
    segments: ['Exchange-Listed Physical Trusts (Gold, Uranium)', 'Managed Resource Equities', 'Private Resource Lending'],
  },

  // === ENERGY PRODUCERS & MIDSTREAM PIPELINES ===
  ENB: {
    hq: 'Calgary, AB',
    businessModel: 'North American energy infrastructure',
    summary:
      'Enbridge Inc. is North America’s premier energy infrastructure company, operating the Mainline liquids pipeline network (moving roughly 30% of North American crude), extensive natural gas transmission pipelines, North America’s largest regulated gas utility franchise, and contracted renewable power assets.',
    segments: ['Liquids Pipelines (Mainline)', 'Gas Transmission & Midstream', 'Regulated Gas Distribution & Renewables'],
  },
  TRP: {
    hq: 'Calgary, AB',
    businessModel: 'Natural gas pipelines & power infrastructure',
    summary:
      'TC Energy Corporation is a pure-play North American natural gas infrastructure and power company following the spin-off of its liquids pipeline arm (South Bow). Its regulated pipelines transport over 30% of North American natural gas across Canada, the US, and Mexico, alongside Bruce Power nuclear generation.',
    segments: ['Canadian & US Natural Gas Pipelines', 'Mexico Natural Gas Pipelines', 'Power & Energy Solutions (Bruce Power)'],
  },
  PPL: {
    hq: 'Calgary, AB',
    businessModel: 'Western Canadian midstream & NGL infrastructure',
    summary:
      'Pembina Pipeline Corporation operates an integrated value chain of hydrocarbon liquids pipelines, natural gas processing plants, NGL fractionation hubs, and export terminals serving Western Canada’s Montney and Duvernay basins, plus a 50% stake in the Cedar LNG project.',
    segments: ['Pipelines (Conventional & Transmission)', 'Gas Processing & NGL Facilities', 'Marketing & Cedar LNG'],
  },
  KEY: {
    hq: 'Calgary, AB',
    businessModel: 'Natural gas gathering & NGL midstream',
    summary:
      'Keyera Corp. is a Calgary-based midstream operator providing natural gas gathering and processing, NGL fractionation, condensate rail/pipeline logistics, and iso-octane marketing in Western Canada, anchored by the KAPS liquids pipeline system.',
    segments: ['Gathering & Processing', 'Liquids Infrastructure (KAPS / Fractionation)', 'Marketing (Iso-Octane & NGLs)'],
  },
  SOBO: {
    hq: 'Calgary, AB',
    businessModel: 'Crude oil pipeline operator',
    summary:
      'South Bow Corporation is the spun-out liquids pipeline business formerly owned by TC Energy, anchored by the 4,900-kilometre Keystone Pipeline System transporting Western Canadian crude oil to US Midwest and Gulf Coast refineries under long-term committed contracts.',
    segments: ['Keystone Crude Oil Pipeline System', 'US Gulf Coast Marketlink', 'Contracted Liquids Storage & Terminals'],
  },
  GEI: {
    hq: 'Calgary, AB',
    businessModel: 'Oil storage terminals & export infrastructure',
    summary:
      'Gibson Energy Inc. is a liquids infrastructure company focused on crude oil storage terminals at Hardisty and Edmonton, Alberta, plus the South Texas Gateway crude export terminal in Ingleside, Texas, generating predominantly fee-based cash flows.',
    segments: ['Hardisty & Edmonton Oil Terminals', 'South Texas Gateway Export Terminal', 'Crude Oil Marketing'],
  },
  CNQ: {
    hq: 'Calgary, AB',
    businessModel: 'Senior oil sands & natural gas producer',
    summary:
      'Canadian Natural Resources Limited (CNRL) is Canada’s largest oil and natural gas producer, operating long-life, low-decline oil sands mining and upgrading assets (Horizon, AOSP), thermal in-situ heavy oil, conventional crude, and Western Canadian natural gas with industry-leading operating costs.',
    segments: ['Oil Sands Mining & Upgrading', 'Thermal & Conventional Crude Oil', 'North American Natural Gas'],
  },
  SU: {
    hq: 'Calgary, AB',
    businessModel: 'Integrated oil sands & refining leader',
    summary:
      'Suncor Energy Inc. is a Canadian integrated energy leader combining large-scale Alberta oil sands mining and upgrading (Base Plant, Fort Hills, Syncrude) with four major refineries and the nationwide Petro-Canada retail fuel network.',
    segments: ['Oil Sands Mining & Upgrading', 'Refining & Petro-Canada Retail', 'Offshore Exploration & Production'],
  },
  IMO: {
    hq: 'Calgary, AB',
    businessModel: 'Integrated oil producer & refiner',
    summary:
      'Imperial Oil Limited—majority-owned by ExxonMobil—is one of Canada’s largest integrated petroleum companies, pairing the Kearl oil sands mine, Cold Lake thermal operations, and Syncrude stake with Canada’s largest refining network and Esso/Mobil fuel marketing.',
    segments: ['Upstream (Kearl, Cold Lake, Syncrude)', 'Downstream Refining & Esso Marketing', 'Petrochemicals'],
  },
  CVE: {
    hq: 'Calgary, AB',
    businessModel: 'Integrated oil sands & North American refiner',
    summary:
      'Cenovus Energy Inc. is an integrated Canadian oil and natural gas company operating premier SAGD thermal oil sands projects (Foster Creek, Christina Lake), offshore Asia-Pacific and Atlantic assets, and a large Canadian and US refining footprint.',
    segments: ['Oil Sands (Foster Creek / Christina Lake)', 'Canadian & US Refining', 'Conventional & Offshore Production'],
  },
  TOU: {
    hq: 'Calgary, AB',
    businessModel: 'Canada’s largest natural gas producer',
    summary:
      'Tourmaline Oil Corp. is Canada’s largest natural gas producer and a top-five North American gas producer, operating low-cost drilling inventories in the Alberta Deep Basin, NEBC Montney, and Peace River High with direct access to LNG and premium US gas hubs.',
    segments: ['Alberta Deep Basin Natural Gas', 'NEBC Montney Gas & Condensate', 'LNG & Premium Market Diversification'],
  },
  WCP: {
    hq: 'Calgary, AB',
    businessModel: 'Light oil & Montney/Duvernay producer',
    summary:
      'Whitecap Resources Inc. is a Western Canadian oil-weighted energy producer operating across the Alberta Montney, Duvernay, and Saskatchewan light-oil pools, paired with large-scale CO2 enhanced oil recovery and carbon-sequestration infrastructure.',
    segments: ['Alberta Montney & Duvernay', 'Saskatchewan Light Oil', 'CO2 Carbon Sequestration'],
  },
  ARX: {
    hq: 'Calgary, AB',
    businessModel: 'Montney condensate & natural gas producer',
    summary:
      'ARC Resources Ltd. is Canada’s largest pure-play Montney producer and the country’s biggest condensate supplier, developing low-cost liquids-rich natural gas assets across northeastern British Columbia and northern Alberta with long-term LNG supply agreements.',
    segments: ['Kakwa & Attachie Condensate/Gas', 'NEBC Montney Natural Gas', 'LNG Supply Agreements'],
  },
  MEG: {
    hq: 'Calgary, AB',
    businessModel: 'Pure-play SAGD thermal oil producer',
    summary:
      'MEG Energy Corp. is a focused thermal oil producer operating the Christina Lake SAGD asset in northeastern Alberta, known for low steam-oil ratios, cogeneration power sales, and direct pipeline access to US Gulf Coast heavy-oil markets.',
    segments: ['Christina Lake Thermal Oil Sands', 'Cogeneration Power Sales', 'Gulf Coast Heavy-Oil Marketing'],
  },
  PEY: {
    hq: 'Calgary, AB',
    businessModel: 'Low-cost Deep Basin gas producer',
    summary:
      'Peyto Exploration & Development Corp. is one of North America’s lowest-cost natural gas producers, operating owned-and-operated gas processing plants across Alberta’s Deep Basin with a systematic multi-year hedging program.',
    segments: ['Alberta Deep Basin Natural Gas', 'Natural Gas Liquids (NGLs)', 'Owned Gas Processing Infrastructure'],
  },
  TVE: {
    hq: 'Calgary, AB',
    businessModel: 'Clearwater & Charlie Lake oil producer',
    summary:
      'Tamarack Valley Energy Ltd. is a Western Canadian oil producer focused on low-decline heavy oil in Alberta’s Clearwater play and light oil in the Charlie Lake formation, emphasizing waterflood recovery and shareholder returns.',
    segments: ['Clearwater Heavy Oil & Waterflood', 'Charlie Lake Light Oil', 'Western Canadian Liquids'],
  },
  SCR: {
    hq: 'Calgary, AB',
    businessModel: 'Heavy oil & thermal energy producer',
    summary:
      'Strathcona Resources Ltd. is one of North America’s fastest-growing oil producers, operating long-life thermal oil sands, Cold Lake heavy oil, and Montney condensate assets across Alberta and Saskatchewan.',
    segments: ['Cold Lake & Lloydminster Heavy Oil', 'Montney Condensate & Gas', 'Thermal Oil Sands'],
  },
  SOIL: {
    hq: 'Calgary, AB',
    businessModel: 'Light-oil producer (Saskatchewan / Alberta)',
    summary:
      'Saturn Oil & Gas Inc. is a Calgary-based light-oil weighted producer operating low-decline conventional oil assets across Saskatchewan (Bakken, Viking, Cardium) and Alberta, focused on rapid deleveraging and free cash flow.',
    segments: ['Southeast Saskatchewan Light Oil', 'Viking & Cardium Oil Plays', 'Conventional Liquids'],
  },
  PXT: {
    hq: 'Calgary, AB',
    businessModel: 'Colombian onshore oil producer',
    summary:
      'Parex Resources Inc. is a Calgary-headquartered international oil exploration and production company operating exclusively in Colombia’s Llanos and Magdalena basins, selling Brent-linked crude with a debt-light balance sheet.',
    segments: ['Colombian Onshore Crude Oil', 'Llanos Basin Exploration', 'Brent-Linked Export Sales'],
  },
  PD: {
    hq: 'Calgary, AB',
    businessModel: 'Contract oil & gas drilling',
    summary:
      'Precision Drilling Corporation is Canada’s largest oilfield drilling contractor and a major US and Middle East provider of Super Series high-spec land rigs, well servicing, and automated drilling software.',
    segments: ['Canadian & US Contract Drilling', 'International Rigs (Middle East)', 'Completion & Production Services'],
  },
  EFX: {
    hq: 'Calgary, AB',
    businessModel: 'Natural gas compression & energy infrastructure',
    summary:
      'Enerflex Ltd. designs, manufactures, and operates natural gas compression, processing, refrigeration, and water-treatment systems globally, earning recurring cash flows from long-term Build-Own-Operate-Maintain (BOOM) infrastructure contracts.',
    segments: ['Energy Infrastructure (BOOM)', 'After-Market Services', 'Engineered Compression Systems'],
  },

  // === MINING: GOLD, COPPER, URANIUM & FERTILIZER ===
  AEM: {
    hq: 'Toronto, ON',
    businessModel: 'Senior low-risk gold producer',
    summary:
      'Agnico Eagle Mines Limited is Canada’s largest gold mining company and one of the world’s top three gold producers, operating high-margin mines almost exclusively in Tier-1 jurisdictions across Canada (Quebec, Ontario, Nunavut), Australia, Finland, and Mexico.',
    segments: ['Canadian Gold Mines (Abitibi & Nunavut)', 'Australia & Finland Operations', 'Exploration & Reserve Growth'],
  },
  ABX: {
    hq: 'Toronto, ON',
    businessModel: 'Global Tier-One gold & copper miner',
    summary:
      'Barrick Mining Corporation (formerly Barrick Gold) is one of the world’s largest gold and copper producers, operating Tier-One mines across Nevada Gold Mines (JV with Newmont), the Dominican Republic, Africa, and expanding copper growth projects including Lumwana and Reko Diq.',
    segments: ['North American Gold (Nevada Gold Mines)', 'Global Gold Portfolio', 'Copper Growth Assets'],
  },
  WPM: {
    hq: 'Vancouver, BC',
    businessModel: 'Precious metals streaming company',
    summary:
      'Wheaton Precious Metals Corp. is one of the world’s largest precious-metals streaming companies. Rather than operating mines, it provides upfront financing to miners in exchange for the right to purchase gold, silver, and cobalt at fixed, low per-ounce contract prices.',
    segments: ['Gold Streaming Contracts', 'Silver Streaming Contracts', 'Cobalt & Development Streams'],
  },
  FNV: {
    hq: 'Toronto, ON',
    businessModel: 'Gold & energy royalty/streaming leader',
    summary:
      'Franco-Nevada Corporation is a premier debt-free gold-focused royalty and streaming company holding a diversified portfolio of over 400 precious-metal, iron-ore, and energy royalties globally, delivering high EBITDA margins without direct mine-operating cost inflation.',
    segments: ['Precious Metal Royalties & Streams', 'Diversified Mining Royalties', 'North American Energy Royalties'],
  },
  K: {
    hq: 'Toronto, ON',
    businessModel: 'Senior gold producer',
    summary:
      'Kinross Gold Corporation is a Toronto-based senior gold miner operating open-pit and underground mines in the United States, Brazil, Mauritania (Tasiast), Chile, and advancing the high-grade Great Bear gold project in Red Lake, Ontario.',
    segments: ['Tasiast & Paracatu Flagship Mines', 'US & Chile Gold Operations', 'Great Bear Development (Ontario)'],
  },
  AGI: {
    hq: 'Toronto, ON',
    businessModel: 'Intermediate North American gold producer',
    summary:
      'Alamos Gold Inc. is a Canadian intermediate gold producer operating the Island Gold and Magino complex and Young-Davidson mine in Ontario alongside the Mulatos District in Mexico, known for declining all-in sustaining costs and self-funded expansion.',
    segments: ['Island Gold / Magino District (Ontario)', 'Young-Davidson (Ontario)', 'Mulatos District (Mexico)'],
  },
  LUG: {
    hq: 'Vancouver, BC',
    businessModel: 'High-grade single-asset gold producer',
    summary:
      'Lundin Gold Inc. owns and operates the Fruta del Norte gold mine in southeastern Ecuador—one of the highest-grade, lowest-cost producing underground gold mines in the world—generating substantial free cash flow and dividends.',
    segments: ['Fruta del Norte Gold Mine (Ecuador)', 'Near-Mine Exploration', 'Free Cash Flow & Dividends'],
  },
  PAAS: {
    hq: 'Vancouver, BC',
    businessModel: 'Americas silver & gold producer',
    summary:
      'Pan American Silver Corp. is one of the world’s largest primary silver producers and a major gold miner with producing mines across Mexico, Peru, Brazil, Chile, Argentina, Bolivia, and Canada following its Yamana Gold acquisition.',
    segments: ['Silver Mining (Mexico, Peru, Bolivia)', 'Gold Mining (South America & Canada)', 'Escobal & La Colorada Skarn Optionality'],
  },
  EDV: {
    hq: 'London, UK / Toronto, ON',
    businessModel: 'West African senior gold producer',
    summary:
      'Endeavour Mining PLC is a leading senior gold producer focused on West Africa (Senegal, Côte d’Ivoire, Burkina Faso), operating multi-mine hubs with low all-in sustaining costs and organic greenfield discovery.',
    segments: ['Côte d’Ivoire & Senegal Gold Mines', 'West African Exploration', 'Capital Returns'],
  },
  IMG: {
    hq: 'Toronto, ON',
    businessModel: 'Intermediate gold producer',
    summary:
      'IAMGOLD Corporation is a Canadian intermediate gold producer anchored by the large-scale Côté Gold mine in northern Ontario, alongside the Essakane mine in Burkina Faso and Westwood in Quebec.',
    segments: ['Côté Gold Mine (Ontario)', 'Essakane & Westwood Operations', 'Quebec Exploration'],
  },
  ELD: {
    hq: 'Vancouver, BC',
    businessModel: 'Gold & base-metals producer',
    summary:
      'Eldorado Gold Corporation operates gold mines in Quebec (Lamaque), Turkey, and Greece, while commissioning the transformative Skouries copper-gold porphyry project in northern Greece.',
    segments: ['Lamaque Complex (Quebec)', 'Turkey Gold Operations', 'Skouries Copper-Gold Project (Greece)'],
  },
  BTO: {
    hq: 'Vancouver, BC',
    businessModel: 'International low-cost gold producer',
    summary:
      'B2Gold Corp. is a Vancouver-based international gold producer operating mines in Mali (Fekola), the Philippines, and Namibia, while ramping up the high-grade Goose gold mine in Nunavut, Canada.',
    segments: ['Fekola, Masbate & Otjikoto Mines', 'Goose Project (Nunavut)', 'Global Gold Exploration'],
  },
  OR: {
    hq: 'Montreal, QC',
    businessModel: 'Precious metals royalty & streaming',
    summary:
      'OR Royalties Inc. (formerly Osisko Gold Royalties) is a North America-focused precious-metals royalty and streaming company anchored by a cornerstone 5% NSR royalty on Canada’s flagship Canadian Malartic gold complex.',
    segments: ['Canadian Malartic Cornerstone Royalty', 'North American Gold & Silver Streams', 'Development Royalties'],
  },
  TFPM: {
    hq: 'Toronto, ON',
    businessModel: 'Precious metals streaming & royalties',
    summary:
      'Triple Flag Precious Metals Corp. is a pure-play gold and silver streaming and royalty company holding a diversified portfolio of over 230 assets across the Americas and Australia, backed by Elliott Investment Management.',
    segments: ['Gold & Silver Streams', 'Producing Mining Royalties', 'Americas & Australia Portfolio'],
  },
  GMIN: {
    hq: 'Brossard, QC',
    businessModel: 'Americas gold mine builder & producer',
    summary:
      'G Mining Ventures Corp. is a Quebec-based gold producer and developer operating the Tocantinzinho gold mine in Brazil and advancing the large-scale Oko West gold project in Guyana.',
    segments: ['Tocantinzinho Gold Mine (Brazil)', 'Oko West Development (Guyana)', 'In-House Mine Construction'],
  },
  DPM: {
    hq: 'Toronto, ON',
    businessModel: 'European gold & copper producer',
    summary:
      'DPM Metals Inc. (Dundee Precious Metals) is a Toronto-based gold and copper mining company operating low-cost mines in Bulgaria (Chelopech and Ada Tepe) and advancing high-grade gold discoveries in Serbia and Ecuador.',
    segments: ['Chelopech & Ada Tepe (Bulgaria)', 'Serbia & Ecuador Development', 'High-Margin Gold/Copper'],
  },
  AAUC: {
    hq: 'Toronto, ON',
    businessModel: 'African gold producer',
    summary:
      'Allied Gold Corporation is a Canadian-listed gold producer operating mines in Côte d’Ivoire and Mali while building the low-cost Kurmuk gold mine in Ethiopia.',
    segments: ['Côte d’Ivoire & Mali Gold Mines', 'Kurmuk Mine Ramp-Up (Ethiopia)', 'Gold Production Growth'],
  },
  AG: {
    hq: 'Vancouver, BC',
    businessModel: 'Primary silver & gold producer',
    summary:
      'First Majestic Silver Corp. is a Vancouver-based silver and gold producer operating underground mines in Mexico (San Dimas, Santa Elena, La Encantada, Los Gatos) and a wholly owned bullion mint.',
    segments: ['Mexican Silver & Gold Mines', 'Los Gatos Joint Venture', 'First Mint Bullion'],
  },
  TECK: {
    hq: 'Vancouver, BC',
    businessModel: 'Pure-play energy-transition copper & zinc miner',
    summary:
      'Teck Resources Limited is Canada’s flagship energy-transition base-metals company following the divestiture of its steelmaking coal arm, anchored by the Quebrada Blanca (QB2) copper mine in Chile, Highland Valley Copper in BC, Antamina in Peru, and Red Dog zinc in Alaska.',
    segments: ['Copper (QB2, Highland Valley, Antamina)', 'Zinc (Red Dog & Trail Operations)', 'Copper Growth Pipeline'],
  },
  'TECK.A': {
    hq: 'Vancouver, BC',
    businessModel: 'Pure-play energy-transition copper & zinc miner',
    summary:
      'Teck Resources Limited (Class A multiple-voting shares) is Canada’s flagship energy-transition base-metals producer, operating major copper mines in Chile (QB2), British Columbia (Highland Valley), and Peru (Antamina) alongside Red Dog zinc.',
    segments: ['Copper (QB2, Highland Valley, Antamina)', 'Zinc (Red Dog & Trail)', 'Copper Expansion Pipeline'],
  },
  'TECK.B': {
    hq: 'Vancouver, BC',
    businessModel: 'Pure-play energy-transition copper & zinc miner',
    summary:
      'Teck Resources Limited (Class B liquid subordinate voting shares) is Canada’s flagship energy-transition base-metals company, operating major copper mines in Chile (QB2), British Columbia (Highland Valley), and Peru (Antamina) alongside Red Dog zinc.',
    segments: ['Copper (QB2, Highland Valley, Antamina)', 'Zinc (Red Dog & Trail)', 'Copper Expansion Pipeline'],
  },
  FM: {
    hq: 'Toronto, ON',
    businessModel: 'Global copper producer',
    summary:
      'First Quantum Minerals Ltd. is a major global copper producer operating the Kansanshi and Sentinel mines in Zambia alongside nickel and gold operations, while managing the preservation and potential restart negotiations of its Cobre Panamá copper mine.',
    segments: ['Zambia Copper (Kansanshi & Sentinel)', 'Cobre Panamá Optionality', 'Global Base Metals'],
  },
  LUN: {
    hq: 'Vancouver, BC',
    businessModel: 'Americas copper & gold miner',
    summary:
      'Lundin Mining Corporation is a diversified base-metals producer focused primarily on copper and gold across Chile (Candelaria, Caserones), Brazil (Chapada), and the Vicuña copper district in Argentina/Chile in partnership with BHP.',
    segments: ['Chile Copper (Candelaria / Caserones)', 'Vicuña District JV (Argentina/Chile)', 'Brazil Copper-Gold (Chapada)'],
  },
  HBM: {
    hq: 'Toronto, ON',
    businessModel: 'Copper & gold producer',
    summary:
      'Hudbay Minerals Inc. is a Toronto-based copper-focused mining company operating the Constancia mine in Peru, the Snow Lake gold-copper-zinc complex in Manitoba, and Copper Mountain in British Columbia, while advancing the Copper World project in Arizona.',
    segments: ['Peru Copper (Constancia)', 'Manitoba & BC Operations', 'Copper World Project (Arizona)'],
  },
  IVN: {
    hq: 'Vancouver, BC',
    businessModel: 'Tier-One African copper & critical-minerals miner',
    summary:
      'Ivanhoe Mines Ltd. is a Canadian mining company developing and operating some of the world’s highest-grade mineral deposits in southern Africa, led by the giant Kamoa-Kakula copper complex and Kipushi zinc mine in the DRC plus the Platreef PGM-nickel mine in South Africa.',
    segments: ['Kamoa-Kakula Copper Complex (DRC)', 'Kipushi Zinc Mine', 'Platreef PGM-Nickel (South Africa)'],
  },
  CS: {
    hq: 'Vancouver, BC',
    businessModel: 'Americas pure-play copper producer',
    summary:
      'Capstone Copper Corp. is an Americas-focused pure-play copper mining company operating the Mantoverde and Mantos Blancos mines in Chile, Pinto Valley in Arizona, and Cozamin in Mexico.',
    segments: ['Chile Copper (Mantoverde & Mantos Blancos)', 'Pinto Valley (Arizona)', 'Cozamin (Mexico)'],
  },
  ERO: {
    hq: 'Vancouver, BC',
    businessModel: 'Brazil-focused copper & gold producer',
    summary:
      'Ero Copper Corp. is a high-margin, Brazil-focused copper and gold producer operating the Caraíba and Tucumã copper mines and the Xavantina gold mine.',
    segments: ['Caraíba & Tucumã Copper Mines (Brazil)', 'Xavantina Gold Operations', 'Brazil Exploration'],
  },
  CCO: {
    hq: 'Saskatoon, SK',
    businessModel: 'Global uranium & nuclear fuel leader',
    summary:
      'Cameco Corporation is one of the world’s largest providers of uranium and nuclear fuel cycle services, operating Tier-One mines in Saskatchewan’s Athabasca Basin (McArthur River, Cigar Lake), refining/conversion facilities in Ontario, and a 49% stake in Westinghouse Electric.',
    segments: ['Saskatchewan Uranium Mining', 'Nuclear Fuel Refining & Conversion', 'Westinghouse Electric (49% Stake)'],
  },
  EFR: {
    hq: 'Lakewood, CO / TSX',
    businessModel: 'US uranium & rare-earth processor',
    summary:
      'Energy Fuels Inc. is a leading US producer of uranium and critical rare-earth elements, operating the White Mesa Mill in Utah—the only licensed conventional uranium and monazite rare-earth processing mill in the United States.',
    segments: ['Uranium Mining & Milling', 'Rare-Earth Elements (White Mesa Mill)', 'Heavy Mineral Sands'],
  },
  NTR: {
    hq: 'Saskatoon, SK',
    businessModel: 'World’s largest crop-input & potash producer',
    summary:
      'Nutrien Ltd. is the world’s largest provider of crop inputs and services, combining low-cost Saskatchewan potash mines and North American nitrogen/phosphate production with an expansive global agricultural retail network serving farmers directly.',
    segments: ['Saskatchewan Potash', 'Nitrogen & Phosphate Fertilizers', 'Nutrien Ag Solutions Retail'],
  },
  MX: {
    hq: 'Vancouver, BC',
    businessModel: 'Global methanol producer',
    summary:
      'Methanex Corporation is the world’s largest producer and supplier of methanol to major international markets, operating production plants in North America, Trinidad, Chile, New Zealand, and Egypt with a dedicated ocean-going tanker fleet.',
    segments: ['Global Methanol Production', 'Integrated Ocean Tanker Logistics', 'Industrial & Fuel Applications'],
  },

  // === TECH, SOFTWARE & TELECOM ===
  SHOP: {
    hq: 'Ottawa, ON',
    businessModel: 'Global commerce software & payments platform',
    summary:
      'Shopify Inc. provides the leading cloud-based commerce operating system powering millions of independent merchants and enterprise retail brands worldwide, earning recurring SaaS subscription revenue plus high-growth Merchant Solutions (Shopify Payments, shipping, POS, and capital).',
    segments: ['Merchant Solutions (Shopify Payments & POS)', 'SaaS Subscription Solutions', 'Enterprise & International Commerce'],
  },
  CSU: {
    hq: 'Toronto, ON',
    businessModel: 'Vertical-market software serial acquirer',
    summary:
      'Constellation Software Inc. is one of Canada’s premier compounders, acquiring, managing, and holding hundreds of mission-critical vertical-market software (VMS) businesses across public and private niches worldwide through six decentralized operating groups.',
    segments: ['Public Sector Vertical Software', 'Private Sector Vertical Software', 'Decentralized VMS Acquisitions'],
  },
  TOI: {
    hq: 'Amsterdam / Toronto (TSX-V)',
    businessModel: 'European vertical-market software acquirer',
    summary:
      'Topicus.com Inc. is a Constellation Software spin-out focused on acquiring and growing mission-critical vertical-market software businesses across Europe in healthcare, education, finance, and government.',
    segments: ['European Vertical Software', 'Recurring Maintenance & SaaS', 'Decentralized M&A'],
  },
  TRI: {
    hq: 'Toronto, ON',
    businessModel: 'AI-enabled legal, tax & news information',
    summary:
      'Thomson Reuters Corporation provides mission-critical legal (Westlaw, CoCounsel AI), tax and accounting (UltraTax, ONESOURCE), and risk-compliance software to professionals globally, alongside Reuters News.',
    segments: ['Legal Professionals (Westlaw / CoCounsel)', 'Corporates & Tax/Accounting', 'Reuters News'],
  },
  CLS: {
    hq: 'Toronto, ON',
    businessModel: 'AI data-center hardware & electronics manufacturing',
    summary:
      'Celestica Inc. designs and manufactures high-complexity electronics and hardware platform solutions, led by its Connectivity & Cloud Solutions (CCS) segment supplying hyperscale AI data-center Ethernet switches, custom compute racks, and optical infrastructure alongside Aerospace & Defense manufacturing.',
    segments: ['Connectivity & Cloud Solutions (AI Data Centers)', 'Hardware Platform Solutions (HPS)', 'Advanced Technology Solutions'],
  },
  'GIB.A': {
    hq: 'Montreal, QC',
    businessModel: 'Global IT consulting & managed services',
    summary:
      'CGI Inc. is one of the largest independent IT and business consulting firms globally, delivering end-to-end systems integration, managed IT outsourcing, and proprietary IP software solutions to government, banking, and enterprise clients across North America and Europe.',
    segments: ['Managed IT & Business Process Services', 'Systems Integration & Consulting', 'Proprietary IP Software'],
  },
  OTEX: {
    hq: 'Waterloo, ON',
    businessModel: 'Enterprise information management software',
    summary:
      'Open Text Corporation provides enterprise information management, content cloud, cybersecurity, and IT operations software to global corporations and governments, generating high recurring maintenance and cloud cash flows.',
    segments: ['Content & Business Network Cloud', 'Cybersecurity & IT Operations', 'Enterprise Software Maintenance'],
  },
  DSG: {
    hq: 'Waterloo, ON',
    businessModel: 'Logistics & supply-chain SaaS network',
    summary:
      'The Descartes Systems Group Inc. operates the Global Logistics Network, providing cloud-based route planning, customs compliance, global trade intelligence, and transportation management software with high recurring EBITDA margins.',
    segments: ['Global Logistics Network SaaS', 'Global Trade Intelligence & Customs', 'Routing & Fleet Optimization'],
  },
  RBA: {
    hq: 'Westchester, IL / Burnaby, BC',
    businessModel: 'Commercial & auto auction marketplace',
    summary:
      'RB Global, Inc. (formerly Ritchie Bros.) operates omnichannel marketplaces and insights platforms for commercial assets and vehicles, combining Ritchie Bros. heavy equipment auctions with IAA’s automotive salvage marketplace.',
    segments: ['Automotive Salvage Marketplace (IAA)', 'Commercial Construction & Transport Auctions', 'Marketplace Services & Data'],
  },
  BB: {
    hq: 'Waterloo, ON',
    businessModel: 'Embedded automotive OS (QNX) & secure comms',
    summary:
      'BlackBerry Limited provides embedded operating-system software (QNX, powering digital cockpits and ADAS across hundreds of millions of vehicles and industrial devices) alongside secure government and enterprise communications software.',
    segments: ['QNX Embedded Automotive & IoT', 'Secure Communications', 'IP Licensing'],
  },
  TCS: {
    hq: 'Montreal, QC',
    businessModel: 'Supply-chain & healthcare logistics software',
    summary:
      'Tecsys Inc. develops cloud-based supply chain, warehouse management, and pharmacy logistics software used predominantly by North American hospital networks and complex distributors.',
    segments: ['Healthcare Supply Chain SaaS', 'Warehouse Management Systems', 'Professional Services'],
  },
  BCE: {
    hq: 'Verdun (Montreal), QC',
    businessModel: 'Integrated Canadian telecom & media',
    summary:
      'BCE Inc. (Bell Canada) is Canada’s largest communications company, operating nationwide wireless, fibre broadband internet, enterprise cloud/network services, and Bell Media (CTV, TSN, Crave), alongside US fibre expansion through Ziply Fiber.',
    segments: ['Bell Wireless & Fibre Broadband', 'Enterprise Networking & US Fibre', 'Bell Media'],
  },
  T: {
    hq: 'Vancouver, BC',
    businessModel: 'Canadian telecom, health tech & agriculture',
    summary:
      'TELUS Corporation is a major Canadian national telecommunications carrier providing wireless, PureFibre broadband, and TV services, paired with high-growth technology subsidiaries TELUS Health, TELUS Agriculture & Consumer Goods, and TELUS Digital.',
    segments: ['TELUS Wireless & PureFibre', 'TELUS Health', 'TELUS Digital & Agriculture'],
  },
  'RCI.B': {
    hq: 'Toronto, ON',
    businessModel: 'Canadian wireless, cable & sports media',
    summary:
      'Rogers Communications Inc. is Canada’s largest wireless carrier and a leading cable broadband provider following its Shaw acquisition, combined with major sports and media holdings including the Toronto Blue Jays, Sportsnet, and Maple Leaf Sports & Entertainment (MLSE).',
    segments: ['Wireless Services', 'Cable & Home Internet (incl. Shaw)', 'Sports & Media (Blue Jays / MLSE)'],
  },
  'RCI.A': {
    hq: 'Toronto, ON',
    businessModel: 'Canadian wireless, cable & sports media',
    summary:
      'Rogers Communications Inc. (Class A voting shares) is Canada’s largest wireless carrier and a leading cable broadband provider following its Shaw acquisition, combined with major sports and media assets including the Toronto Blue Jays and MLSE.',
    segments: ['Wireless Services', 'Cable & Home Internet', 'Sports & Media (Blue Jays / MLSE)'],
  },
  'QBR.B': {
    hq: 'Montreal, QC',
    businessModel: 'Quebec telecom & national wireless challenger',
    summary:
      'Quebecor Inc. is a Quebec-based telecommunications and media leader operating Vidéotron, Fizz, and Canada’s fourth national wireless carrier Freedom Mobile, alongside TVA Group media and sports/entertainment venues.',
    segments: ['Vidéotron & Freedom Mobile Wireless', 'Quebec Broadband & Cable', 'Media & Sports/Entertainment'],
  },
  'QBR.A': {
    hq: 'Montreal, QC',
    businessModel: 'Quebec telecom & national wireless challenger',
    summary:
      'Quebecor Inc. (Class A multiple-voting shares) operates Vidéotron, Fizz, and Freedom Mobile across Canada alongside Quebec media and entertainment assets.',
    segments: ['Vidéotron & Freedom Mobile', 'Quebec Broadband & Cable', 'Media & Entertainment'],
  },
  CCA: {
    hq: 'Montreal, QC',
    businessModel: 'Regional cable & broadband operator',
    summary:
      'Cogeco Communications Inc. operates regional high-speed internet, video, and wireless services in Ontario and Quebec (Cogeco Connexion) and across 13 US states under the Breezeline brand.',
    segments: ['Canadian Broadband (Cogeco Connexion)', 'US Broadband (Breezeline)', 'Wireless Expansion'],
  },

  // === UTILITIES & RENEWABLE POWER ===
  FTS: {
    hq: 'St. John’s, NL',
    businessModel: 'Regulated North American electric & gas utility',
    summary:
      'Fortis Inc. is a regulated electric and gas utility leader serving over 3.5 million customers across Canada, the United States (ITC Holdings transmission, UNS Energy, Central Hudson), and the Caribbean, famous for over 50 consecutive years of annual dividend increases.',
    segments: ['US Regulated Transmission & Utilities (ITC / UNS)', 'Canadian Regulated Utilities', '5-Year Rate-Base Capital Plan'],
  },
  H: {
    hq: 'Toronto, ON',
    businessModel: 'Ontario electricity transmission & distribution',
    summary:
      'Hydro One Limited is Ontario’s largest electricity transmission and distribution provider, operating nearly all of the province’s high-voltage transmission grid with pure-play regulated earnings and no commodity generation exposure.',
    segments: ['High-Voltage Electricity Transmission', 'Ontario Local Distribution', 'Grid Modernization & Rate Base'],
  },
  EMA: {
    hq: 'Halifax, NS',
    businessModel: 'Regulated electric & gas utility',
    summary:
      'Emera Incorporated is an energy and services company anchored by regulated electric and gas utilities in Florida (Tampa Electric, Peoples Gas), Nova Scotia (Nova Scotia Power), and the Caribbean.',
    segments: ['Florida Electric & Gas (Tampa Electric)', 'Nova Scotia Power', 'Caribbean Utilities'],
  },
  CU: {
    hq: 'Calgary, AB',
    businessModel: 'Regulated Alberta & Australian utility',
    summary:
      'Canadian Utilities Limited—majority-owned by ATCO—operates regulated electricity and natural gas transmission and distribution networks in Alberta and Australia alongside contracted energy storage and clean fuels, holding Canada’s longest streak of annual dividend hikes.',
    segments: ['Alberta Regulated Electricity & Gas', 'Australia Gas Distribution', 'Energy Storage & Clean Fuels'],
  },
  'ACO.X': {
    hq: 'Calgary, AB',
    businessModel: 'Diversified utilities & modular structures',
    summary:
      'ATCO Ltd. is a Calgary-based diversified holding company combining its controlling stake in Canadian Utilities with ATCO Structures & Logistics (global modular workforce housing and construction) and Neltume Ports in South America.',
    segments: ['Utilities (Canadian Utilities)', 'ATCO Structures & Logistics', 'Ports & Infrastructure'],
  },
  BEP: {
    hq: 'Toronto, ON',
    businessModel: 'Global renewable power & decarbonization',
    summary:
      'Brookfield Renewable operates one of the world’s largest publicly traded pure-play renewable power and decarbonization platforms across hydroelectric, wind, utility-scale solar, distributed generation, battery storage, and nuclear services (Westinghouse).',
    segments: ['Hydroelectric Power', 'Wind, Solar & Battery Storage', 'Sustainable Solutions (Westinghouse)'],
  },
  'BEP.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Global renewable power & decarbonization',
    summary:
      'Brookfield Renewable Partners operates a global portfolio of hydroelectric, wind, solar, storage, and sustainable transition assets selling predominantly contracted clean electricity to utilities and hyperscale technology buyers.',
    segments: ['Hydroelectric Power', 'Wind, Solar & Storage', 'Corporate Clean-Power Contracts'],
  },
  CPX: {
    hq: 'Edmonton, AB',
    businessModel: 'North American independent power producer',
    summary:
      'Capital Power Corporation is a growth-oriented North American wholesale power producer operating natural gas generation and renewable wind/solar facilities across Alberta, Ontario, and the United States.',
    segments: ['Natural Gas Power Generation', 'Wind & Solar Renewables', 'Data-Center & Grid Supply'],
  },
  ALA: {
    hq: 'Calgary, AB',
    businessModel: 'Midstream LPG exports & US gas utilities',
    summary:
      'AltaGas Ltd. operates two core businesses: a regulated US natural gas utility platform (WGL serving Washington, D.C., Maryland, and Virginia) and a Western Canadian midstream network exporting propane and butane to Asia via British Columbia marine terminals.',
    segments: ['Midstream & West Coast LPG Exports', 'US Regulated Gas Utilities (WGL)', 'Gas Processing'],
  },
  AQN: {
    hq: 'Oakville, ON',
    businessModel: 'Regulated North American utility',
    summary:
      'Algonquin Power & Utilities Corp. is transitioning into a pure-play regulated utility serving electricity, natural gas, and water customers primarily in the United States and Canada following the divestiture of its non-regulated renewable development arm.',
    segments: ['US Regulated Electric & Gas', 'Regulated Water Utilities', 'Balance-Sheet Simplification'],
  },

  // === RETAIL & CONSUMER ===
  L: {
    hq: 'Brampton, ON',
    businessModel: 'Canada’s largest food & pharmacy retailer',
    summary:
      'Loblaw Companies Limited is Canada’s largest grocery and pharmacy retailer, operating banners including Loblaws, No Frills, Real Canadian Superstore, Maxi, and Shoppers Drug Mart alongside PC Financial and the PC Optimum loyalty ecosystem.',
    segments: ['Food Retail (No Frills, Superstore, Loblaws)', 'Drug Retail (Shoppers Drug Mart)', 'PC Financial & Choice Properties'],
  },
  WN: {
    hq: 'Toronto, ON',
    businessModel: 'Canadian retail & real estate holding company',
    summary:
      'George Weston Limited is a Canadian public holding company whose value is anchored by its controlling equity stakes in Loblaw Companies Limited (Canada’s largest grocer/pharmacist) and Choice Properties REIT.',
    segments: ['Loblaw Companies Controlling Stake', 'Choice Properties REIT Stake', 'Capital Allocation & Buybacks'],
  },
  ATD: {
    hq: 'Laval, QC',
    businessModel: 'Global convenience store & fuel operator',
    summary:
      'Alimentation Couche-Tard Inc. is one of the world’s largest convenience store and fuel retailers, operating over 16,700 Circle K, Couche-Tard, and Ingo locations across North America, Europe, and Asia with a long record of disciplined M&A.',
    segments: ['Merchandise & Fresh Food', 'Road Transportation Fuel', 'North America & Europe Store Network'],
  },
  DOL: {
    hq: 'Montreal, QC',
    businessModel: 'Canada’s leading value retailer',
    summary:
      'Dollarama Inc. is Canada’s dominant dollar-store operator with over 1,500 stores nationwide selling everyday consumables, general merchandise, and seasonal goods at fixed price points up to $5, plus majority ownership of Dollarcity across Latin America.',
    segments: ['Canadian Value Retail (1,500+ Stores)', 'Dollarcity (Latin America Growth)', 'Direct Global Sourcing'],
  },
  MRU: {
    hq: 'Montreal, QC',
    businessModel: 'Quebec & Ontario grocer and pharmacist',
    summary:
      'Metro Inc. is a leading food and pharmacy retailer concentrated in Quebec and Ontario, operating Metro, Super C, Food Basics, and Adonis supermarkets alongside the Jean Coutu and Brunet pharmacy networks.',
    segments: ['Food Retail (Metro, Super C, Food Basics)', 'Pharmacy (Jean Coutu & Brunet)', 'Automated Distribution'],
  },
  'EMP.A': {
    hq: 'Stellarton, NS',
    businessModel: 'National Canadian grocery retailer',
    summary:
      'Empire Company Limited is the parent of Sobeys Inc., operating roughly 1,600 supermarkets across Canada under banners including Sobeys, Safeway, FreshCo, IGA, Farm Boy, and Longo’s, plus a significant stake in Crombie REIT.',
    segments: ['Full-Service Grocery (Sobeys, Safeway, IGA)', 'Discount & Specialty (FreshCo, Farm Boy)', 'Crombie REIT Stake'],
  },
  QSR: {
    hq: 'Toronto, ON',
    businessModel: 'Global quick-service restaurant franchisor',
    summary:
      'Restaurant Brands International Inc. is one of the world’s largest quick-service restaurant franchisors, owning Tim Hortons, Burger King, Popeyes Louisiana Kitchen, and Firehouse Subs across more than 30,000 mostly franchised global locations.',
    segments: ['Tim Hortons (Canada & Global)', 'Burger King & International', 'Popeyes & Firehouse Subs'],
  },
  'QSP.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Quick-service restaurant partnership units',
    summary:
      'Restaurant Brands International Limited Partnership represents exchangeable partnership units economically equivalent to shares of Restaurant Brands International (Tim Hortons, Burger King, Popeyes, and Firehouse Subs).',
    segments: ['Tim Hortons', 'Burger King & International', 'Popeyes & Firehouse Subs'],
  },
  ATZ: {
    hq: 'Vancouver, BC',
    businessModel: 'Everyday luxury fashion retailer',
    summary:
      'Aritzia Inc. is a vertically integrated Canadian design house and omni-channel fashion retailer expanding rapidly across the United States through flagship boutiques and high-margin e-commerce featuring exclusive in-house brands.',
    segments: ['US Boutique Expansion', 'E-Commerce Direct-to-Consumer', 'Canadian Retail Base'],
  },
  CTC: {
    hq: 'Toronto, ON',
    businessModel: 'Canadian retail, automotive & financial services',
    summary:
      'Canadian Tire Corporation operates iconic Canadian retail banners including Canadian Tire, SportChek, Mark’s, and Party City Canada, paired with Canadian Tire Financial Services (Triangle credit cards), CT REIT, and the Triangle Rewards program.',
    segments: ['Canadian Tire, SportChek & Mark’s', 'Triangle Financial Services', 'CT REIT Real Estate'],
  },
  'CTC.A': {
    hq: 'Toronto, ON',
    businessModel: 'Canadian retail, automotive & financial services',
    summary:
      'Canadian Tire Corporation (Class A non-voting liquid shares) operates Canadian Tire, SportChek, and Mark’s retail stores alongside Triangle Financial Services and a controlling stake in CT REIT.',
    segments: ['Canadian Tire, SportChek & Mark’s', 'Triangle Financial Services', 'CT REIT Real Estate'],
  },
  SAP: {
    hq: 'Montreal, QC',
    businessModel: 'Global dairy processor',
    summary:
      'Saputo Inc. is one of the world’s top 10 dairy processors, producing cheese, fluid milk, extended shelf-life dairy, and dairy ingredients across Canada, the United States, Argentina, Australia, and the United Kingdom.',
    segments: ['USA & Canada Dairy Sectors', 'International (Argentina / Australia)', 'UK (Cathedral City / Clover)'],
  },
  GIL: {
    hq: 'Montreal, QC',
    businessModel: 'Vertically integrated basic apparel manufacturer',
    summary:
      'Gildan Activewear Inc. is a leading vertically integrated manufacturer of everyday basic apparel—including activewear T-shirts, fleece, socks, and underwear—operating low-cost yarn-spinning and sewing hubs in Central America, the Caribbean, and Bangladesh.',
    segments: ['Activewear Wholesale & Printwear', 'Hosiery & Underwear', 'Low-Cost Vertical Manufacturing'],
  },

  // === TRANSPORTATION, INDUSTRIALS & AEROSPACE ===
  CP: {
    hq: 'Calgary, AB',
    businessModel: 'Tri-national Class I freight railway',
    summary:
      'Canadian Pacific Kansas City Limited (CPKC) is the only single-line Class I freight railway directly connecting Canada, the United States, and Mexico, hauling grain, intermodal containers, potash, automotive vehicles, and energy products across a 32,000-kilometre network.',
    segments: ['Grain, Potash & Bulk Commodities', 'Cross-Border Intermodal & Automotive', 'Canada–US–Mexico Single-Line Network'],
  },
  CNR: {
    hq: 'Montreal, QC',
    businessModel: 'Transcontinental Class I freight railway',
    summary:
      'Canadian National Railway Company (CN) operates North America’s only tri-coastal Class I freight rail network linking Canada’s Pacific and Atlantic ports with the US Midwest and Gulf Coast, moving intermodal, grain, forest products, petroleum, and metals.',
    segments: ['Intermodal & Container Freight', 'Grain, Fertilizers & Forest Products', 'Petroleum, Chemicals & Metals'],
  },
  WCN: {
    hq: 'Vaughan, ON / The Woodlands, TX',
    businessModel: 'North American solid waste services',
    summary:
      'Waste Connections, Inc. is North America’s third-largest integrated waste services company, providing non-hazardous solid waste collection, transfer, recycling, and landfill disposal primarily in exclusive and secondary markets across the US and Canada.',
    segments: ['Exclusive & Secondary Solid Waste Collection', 'Landfills & Transfer Stations', 'Oilfield & Recycling Services'],
  },
  WSP: {
    hq: 'Montreal, QC',
    businessModel: 'Global engineering & advisory firm',
    summary:
      'WSP Global Inc. is one of the world’s largest professional engineering and environmental consulting firms, advising governments and private clients on transportation infrastructure, clean energy, power grids, water, and earth sciences across 50+ countries.',
    segments: ['Transportation & Infrastructure', 'Earth & Environment Consulting', 'Power, Energy & Property'],
  },
  STN: {
    hq: 'Edmonton, AB',
    businessModel: 'Global engineering & design consultancy',
    summary:
      'Stantec Inc. is a global sustainable engineering, architecture, and environmental consulting firm delivering water infrastructure, buildings, energy transition, and community-development projects across North America and internationally.',
    segments: ['Water & Environmental Services', 'Infrastructure & Buildings', 'Energy & Resources Engineering'],
  },
  ATRL: {
    hq: 'Montreal, QC',
    businessModel: 'Engineering services & nuclear (CANDU) technology',
    summary:
      'AtkinsRéalis Group Inc. (formerly SNC-Lavalin) is a global engineering services and nuclear technology company operating engineering consultancy across Canada, the UK, and the US alongside its proprietary CANDU nuclear reactor servicing and life-extension franchise.',
    segments: ['Nuclear Services (CANDU)', 'Engineering Services (Canada, UK, US)', 'Linxon & Capital'],
  },
  TFII: {
    hq: 'Montreal, QC',
    businessModel: 'North American trucking & logistics',
    summary:
      'TFI International Inc. is a leading North American transportation and logistics operator spanning less-than-truckload (LTL), specialized truckload, package and courier, and asset-light logistics across Canada, the United States, and Mexico.',
    segments: ['Less-Than-Truckload (LTL)', 'Specialized Truckload', 'Package, Courier & Logistics'],
  },
  GFL: {
    hq: 'Vaughan, ON',
    businessModel: 'North American environmental & waste services',
    summary:
      'GFL Environmental Inc. is North America’s fourth-largest diversified environmental services company, providing solid waste collection, transfer stations, landfills, and recycling across Canada and over half of US states.',
    segments: ['Solid Waste Collection & Landfills', 'Recycling & Material Recovery', 'North American Growth M&A'],
  },
  AC: {
    hq: 'Montreal, QC',
    businessModel: 'Canada’s flag-carrier international airline',
    summary:
      'Air Canada is Canada’s largest domestic and international airline, connecting Canadian hubs (Toronto, Montreal, Vancouver) with North America, Europe, Asia, and Latin America alongside its high-margin Aeroplan loyalty program and Air Canada Cargo.',
    segments: ['International & Transborder Passenger', 'Domestic Passenger Network', 'Aeroplan Loyalty & Cargo'],
  },
  'BBD.A': {
    hq: 'Dorval (Montreal), QC',
    businessModel: 'Pure-play business jet manufacturer',
    summary:
      'Bombardier Inc. (Class A multiple-voting shares) is a pure-play designer and manufacturer of medium and large-cabin business jets (Challenger and Global families) paired with a fast-growing global aircraft aftermarket servicing and defence platform.',
    segments: ['Global & Challenger Business Jets', 'Aftermarket Servicing Network', 'Defense Aircraft Modifications'],
  },
  'BBD.B': {
    hq: 'Dorval (Montreal), QC',
    businessModel: 'Pure-play business jet manufacturer',
    summary:
      'Bombardier Inc. is a Montreal-based pure-play manufacturer of medium and large-cabin business jets (Challenger and Global aircraft) paired with a recurring global aftermarket maintenance and defence-modification business.',
    segments: ['Global & Challenger Business Jets', 'Aftermarket Servicing Network', 'Defense Aircraft Modifications'],
  },
  CAE: {
    hq: 'Montreal, QC',
    businessModel: 'Civil aviation & defense simulation training',
    summary:
      'CAE Inc. is the global leader in civil aviation pilot training simulators and training centers alongside defense and security mission simulation systems for commercial airlines, business-jet operators, and allied militaries.',
    segments: ['Civil Aviation Training & Simulators', 'Defense & Security Simulation', 'Recurring Pilot Training'],
  },
  MG: {
    hq: 'Aurora, ON',
    businessModel: 'Global automotive supplier & contract assembler',
    summary:
      'Magna International Inc. is one of the world’s largest automotive parts suppliers and contract vehicle assemblers, manufacturing body/chassis structures, powertrains, seating, mirrors, and ADAS electronics for global automakers.',
    segments: ['Body Exteriors & Structures', 'Power & Vision (ADAS / Drivetrains)', 'Seating & Complete Vehicle Assembly'],
  },
  TIH: {
    hq: 'Vaughan, ON',
    businessModel: 'Caterpillar equipment dealer & refrigeration',
    summary:
      'Toromont Industries Ltd. operates one of the world’s largest Caterpillar heavy-equipment dealerships across Ontario, Quebec, Manitoba, Atlantic Canada, and Nunavut alongside CIMCO industrial and recreational refrigeration systems.',
    segments: ['Toromont Cat Equipment & Rentals', 'High-Margin Parts & Product Support', 'CIMCO Refrigeration'],
  },
  FTT: {
    hq: 'Surrey, BC',
    businessModel: 'Global Caterpillar equipment dealer',
    summary:
      'Finning International Inc. is the world’s largest Caterpillar dealer, selling, renting, and servicing mining, construction, and power-systems equipment across Western Canada, South America (Chile/Argentina/Bolivia), and the UK & Ireland.',
    segments: ['Western Canada Cat Dealership', 'South America Mining & Equipment', 'UK & Ireland Operations'],
  },
  'CCL.A': {
    hq: 'Toronto, ON',
    businessModel: 'Global specialty packaging & labels',
    summary:
      'CCL Industries Inc. is the world’s largest converter of pressure-sensitive and specialty labels, Avery printable office products, Checkpoint retail security/RFID tags, and Innovia specialty films serving global consumer and healthcare brands.',
    segments: ['CCL Specialty Labels & Packaging', 'Checkpoint RFID & Retail Security', 'Avery & Innovia Films'],
  },
  EIF: {
    hq: 'Winnipeg, MB',
    businessModel: 'Regional aviation & specialty manufacturing',
    summary:
      'Exchange Income Corporation is an acquisition-oriented Canadian industrial company operating essential northern/medevac regional aviation (Calm Air, Perimeter, PAL) and niche specialty manufacturing businesses (matting, aircraft leasing, window walls).',
    segments: ['Aerospace & Northern Aviation', 'Specialty Manufacturing & Matting', 'Monthly Dividend Cash Flows'],
  },
  CJT: {
    hq: 'Mississauga, ON',
    businessModel: 'Overnight air-cargo carrier',
    summary:
      'Cargojet Inc. is Canada’s dominant overnight time-sensitive air-cargo network, operating dedicated Boeing 757 and 767 freighters under long-term contracts for major couriers, e-commerce retailers, and DHL.',
    segments: ['Domestic Overnight Cargo Network', 'ACMI & Dedicated Charter (DHL)', 'All-In Cargo Charters'],
  },
  MTL: {
    hq: 'Okotoks, AB',
    businessModel: 'Canadian trucking, LTL & oilfield logistics',
    summary:
      'Mullen Group Ltd. is one of Canada’s largest logistics providers, operating an acquisition-built portfolio of independent less-than-truckload (LTL), specialized industrial hauling, warehousing, and US 3PL brokerage businesses.',
    segments: ['Less-Than-Truckload (LTL)', 'Logistics & Warehousing', 'Specialized & Industrial Services'],
  },
  BYD: {
    hq: 'Winnipeg, MB',
    businessModel: 'North American auto collision repair',
    summary:
      'Boyd Group Services Inc. is one of North America’s largest operators of non-franchised auto collision repair centers under the Boyd Autobody & Glass (Canada) and Gerber Collision & Glass (US) brands.',
    segments: ['Gerber Collision & Glass (US)', 'Boyd Autobody & Glass (Canada)', 'Auto Glass & Calibration'],
  },
  LNR: {
    hq: 'Guelph, ON',
    businessModel: 'Precision manufacturing & agricultural equipment',
    summary:
      'Linamar Corporation is a Canadian advanced manufacturer combining global automotive mobility components with diversified industrial businesses including Skyjack aerial work platforms and MacDon/Salford agricultural harvesting equipment.',
    segments: ['Industrial (Skyjack & MacDon Ag)', 'Mobility & Automotive Powertrain', 'Precision Machining'],
  },
  BDT: {
    hq: 'Mississauga, ON',
    businessModel: 'Canadian industrial & civil construction',
    summary:
      'Bird Construction Inc. is a leading Canadian construction contractor focused on industrial, civil infrastructure, institutional buildings, and recurring maintenance/turnaround services across Canada.',
    segments: ['Industrial & Energy Infrastructure', 'Institutional & Civil Construction', 'Recurring Maintenance Services'],
  },
  ARE: {
    hq: 'Toronto, ON',
    businessModel: 'Canadian civil infrastructure & nuclear construction',
    summary:
      'Aecon Group Inc. is a major Canadian construction and infrastructure developer building transit, bridges, hydroelectric, utilities, and nuclear refurbishment projects across North America.',
    segments: ['Civil & Urban Transit Infrastructure', 'Nuclear Refurbishment & Utilities', 'Concessions'],
  },
  CHR: {
    hq: 'Halifax, NS',
    businessModel: 'Regional aviation operator & MRO',
    summary:
      'Chorus Aviation Inc. operates Jazz Aviation (Air Canada Express regional flying under a long-term capacity purchase agreement), Voyageur Aviation specialty flying/MRO, and regional northern carrier Air Tindi.',
    segments: ['Jazz Aviation (Air Canada Express)', 'Voyageur Specialty & MRO', 'Northern & Charter Aviation'],
  },
  CGY: {
    hq: 'Ottawa, ON',
    businessModel: 'Defense, healthcare & space-tech services',
    summary:
      'Calian Group Ltd. delivers mission-critical solutions across four pillars: defense training and engineering, advanced satellite/space technologies, Canadian healthcare clinics, and enterprise IT/cybersecurity.',
    segments: ['Defense & Learning Solutions', 'Advanced Technologies (Space / Satcom)', 'Health & IT Cyber Solutions'],
  },

  // === CANADIAN REITS ===
  'CAR.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Canada’s largest apartment REIT',
    summary:
      'Canadian Apartment Properties REIT (CAPREIT) is Canada’s largest publicly traded residential landlord, owning and operating multi-family apartment suites and townhomes across major Canadian urban centres while rotating into newer-vintage properties.',
    segments: ['Canadian Multi-Family Apartments', 'Urban Rental Suites', 'Portfolio Capital Recycling'],
  },
  'REI.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Necessity-anchored retail & mixed-use REIT',
    summary:
      'RioCan Real Estate Investment Trust is one of Canada’s largest REITs, owning grocery-anchored shopping centres and transit-oriented mixed-use residential/retail properties concentrated in Canada’s six major urban markets (led by the GTA).',
    segments: ['Grocery-Anchored Retail Centres', 'Mixed-Use Urban Residential (RioCan Living)', 'Major Market Properties'],
  },
  'SRU.UN': {
    hq: 'Vaughan, ON',
    businessModel: 'Walmart-anchored Canadian retail REIT',
    summary:
      'SmartCentres Real Estate Investment Trust owns one of Canada’s largest portfolios of open-air shopping centres—overwhelmingly anchored by Walmart Canada—while intensifying surplus parking land into residential apartments, townhomes, and self-storage.',
    segments: ['Walmart-Anchored Retail Plazas', 'Mixed-Use Intensification', 'Self-Storage & Residential'],
  },
  'CHP.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Loblaw-anchored retail & industrial REIT',
    summary:
      'Choice Properties Real Estate Investment Trust is Canada’s largest REIT by market cap, owning over 700 necessity-based grocery/pharmacy retail properties anchored by its strategic partner Loblaw, alongside a growing industrial logistics portfolio.',
    segments: ['Necessity Retail (Loblaw / Shoppers)', 'Industrial Logistics & Warehouses', 'Mixed-Use Urban Developments'],
  },
  'DIR.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Urban industrial & logistics REIT',
    summary:
      'Dream Industrial Real Estate Investment Trust owns and manages a portfolio of light-industrial, distribution, and urban logistics warehouses across Canada, Europe, and the United States.',
    segments: ['Canadian Urban Logistics', 'European Industrial Properties', 'Development & Private Capital JVs'],
  },
  'GRT.UN': {
    hq: 'Toronto, ON',
    businessModel: 'North American & European logistics REIT',
    summary:
      'Granite Real Estate Investment Trust owns modern logistics, warehouse, and industrial properties across North America and Europe, anchored by investment-grade e-commerce, distribution, and automotive tenants including Magna International.',
    segments: ['Modern Distribution & Logistics Warehouses', 'North America & Europe Footprint', 'Magna Special-Purpose Facilities'],
  },
  'HR.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Diversified residential, industrial & office REIT',
    summary:
      'H&R Real Estate Investment Trust is a Canadian diversified REIT repositioning its portfolio toward US Sunbelt multi-family residential apartments and Canadian/US industrial warehouses while reducing legacy office exposure.',
    segments: ['US Sunbelt Residential (Lantower)', 'Industrial Logistics', 'Office & Retail Repositioning'],
  },
  'AP.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Urban workspace & heritage office REIT',
    summary:
      'Allied Properties Real Estate Investment Trust owns and operates distinctive urban workspace properties—including restored brick-and-beam buildings and modern urban towers—concentrated in downtown Toronto, Montreal, Calgary, and Vancouver.',
    segments: ['Downtown Toronto & Montreal Workspaces', 'Urban Heritage & Modern Office', 'Balance-Sheet Deleveraging'],
  },
  'BEI.UN': {
    hq: 'Calgary, AB',
    businessModel: 'Western Canadian apartment REIT',
    summary:
      'Boardwalk Real Estate Investment Trust owns and operates affordable multi-family residential apartment communities concentrated primarily in Alberta (Edmonton and Calgary), Saskatchewan, Ontario, and Quebec.',
    segments: ['Alberta Multi-Family Apartments', 'Saskatchewan, Ontario & Quebec Suites', 'Value-Add Suite Renovations'],
  },
  'CSH.UN': {
    hq: 'Mississauga, ON',
    businessModel: 'Canada’s largest seniors housing operator',
    summary:
      'Chartwell Retirement Residences is Canada’s largest owner and operator of seniors housing communities, offering independent living, assisted living, and memory care residences across Ontario, Quebec, British Columbia, and Alberta.',
    segments: ['Independent & Assisted Living', 'Ontario, Quebec & Western Canada', 'Demographic Occupancy Growth'],
  },
  'CRT.UN': {
    hq: 'Toronto, ON',
    businessModel: 'Canadian Tire-anchored retail REIT',
    summary:
      'CT Real Estate Investment Trust owns over 370 Canadian commercial properties predominantly net-leased to its majority unitholder Canadian Tire Corporation under long-term leases with built-in annual rent escalators.',
    segments: ['Canadian Tire Store Net Leases', 'Distribution Centres', 'Annual Contractual Rent Escalations'],
  },
  'CRR.UN': {
    hq: 'New Glasgow, NS',
    businessModel: 'Sobeys-anchored grocery retail REIT',
    summary:
      'Crombie Real Estate Investment Trust owns grocery-anchored retail shopping centres, standalone supermarkets, and urban mixed-use residential properties across Canada, anchored by its major tenant and partner Empire/Sobeys.',
    segments: ['Sobeys / Safeway Grocery-Anchored Retail', 'Mixed-Use Urban Residential', 'Long-Term Grocery Leases'],
  },
};

/**
 * Resolve a factual company description for ANY TSX ticker:
 *  1. Curated COMPANY_PROFILES map (125+ flagship TSX issuers)
 *  2. Brief-derived business description if the stock has a published Stock Brief
 *  3. Honest, structured factual profile grounded strictly in verified CSV/entity data
 */
export function getCompanyProfile(stock: TsxStock): CompanyProfile {
  const key = stock.ticker.toUpperCase();
  const exact = COMPANY_PROFILES[key] ?? EXTENDED_COMPANY_PROFILES[key];
  if (exact) return exact;

  const shortName = stock.displayCompany ?? stock.company;
  const compLower = stock.company.toLowerCase();
  const sec = stock.sectorName;

  // Detect entity structure cleanly from legal name & ticker
  const isSplitFund = /split corp|dividend.*fund|income fund|income trust|closed-end|etf/i.test(compLower);
  const isReit = /\.un$/i.test(stock.ticker) || /\breit\b|real estate investment trust/i.test(compLower);
  const isRoyalty = /royalt|stream/i.test(compLower);
  const isGoldMiner = /gold|silver|precious/i.test(compLower);
  const isResource = /mining|minerals|resources|metals|copper|uranium|lithium|energy|oil|gas|petroleum/i.test(compLower);

  let businessModel = `Canadian ${sec.toLowerCase()} issuer`;
  let segments: string[] = [sec, 'TSX CAD Listing'];

  if (isSplitFund) {
    businessModel = 'TSX split-share / income fund';
    segments = ['Portfolio Dividend Income', 'Covered-Call / Split-Share Structure', 'Monthly or Quarterly Distributions'];
  } else if (isReit) {
    businessModel = 'Canadian real estate / income trust';
    segments = ['Property Rental Cash Flows', 'Net Operating Income (NOI)', 'Monthly / Quarterly Trust Distributions'];
  } else if (isRoyalty) {
    businessModel = 'Resource royalty & streaming company';
    segments = ['Net Smelter Return (NSR) Royalties', 'Commodity Price Leverage', 'Low-Overhead Cash Flow'];
  } else if (isGoldMiner) {
    businessModel = 'Canadian precious-metals miner';
    segments = ['Gold & Silver Production', 'All-In Sustaining Costs (AISC)', 'Reserve & Resource Exploration'];
  } else if (isResource) {
    businessModel = `Canadian ${sec.toLowerCase()} producer`;
    segments = ['Resource Production & Sales', 'Commodity Realized Pricing', 'Capital Discipline & Reserves'];
  } else if (/tech|software|electronic/i.test(sec)) {
    businessModel = 'Canadian technology issuer';
    segments = ['Software / Hardware Revenue', 'Gross Margin & R&D', 'Recurring Enterprise Demand'];
  } else if (/health/i.test(sec)) {
    businessModel = 'Canadian healthcare issuer';
    segments = ['Healthcare Products & Services', 'Regulatory & Clinical Execution', 'Commercial Scale'];
  } else if (/finance/i.test(sec)) {
    businessModel = 'Canadian financial services issuer';
    segments = ['Financial & Capital Services', 'Net Interest / Fee Margins', 'Balance-Sheet Capital'];
  }

  // Build honest, non-fabricated summary from verified fields + brief intro if present
  const briefLead = stock.briefs[0]?.description?.trim();
  const scaleClause = stock.revenue
    ? `generating ${stock.revenue} in trailing 12-month revenue${stock.ebitda ? ` and ${stock.ebitda} in EBITDA` : ''}${stock.totalAssets ? ` on an asset base of ${stock.totalAssets}` : ''}`
    : stock.totalAssets
      ? `reporting ${stock.totalAssets} in total balance-sheet assets`
      : `carrying a ${stock.marketCap ?? 'public'} market capitalization`;

  const structureSentence = isSplitFund
    ? `${stock.company} (TSX: ${stock.ticker}) is a Toronto Stock Exchange-listed structured income vehicle trading in CAD, ${scaleClause}. Investors should review its Net Asset Value (NAV) premium/discount, distribution coverage, and share-class terms directly in its fund filings on SEDAR+.`
    : isReit
      ? `${stock.company} (TSX: ${stock.ticker}) is a Canadian ${sec.toLowerCase()} trust listed on the Toronto Stock Exchange in CAD, ${scaleClause}. Key fundamental drivers include occupancy, same-property net operating income (NOI), debt refinancing costs, and AFFO distribution coverage.`
      : `${stock.company} (TSX: ${stock.ticker}) is a Toronto Stock Exchange-listed company in Canada’s ${sec.toLowerCase()} sector, ${scaleClause}. Shares trade in Canadian dollars on the TSX${stock.fiscalPeriod ? `, with financial statements updated through ${stock.fiscalPeriod}` : ''}.`;

  const summary = briefLead && briefLead.length > 40
    ? `${structureSentence} Recent StockSummarizer coverage note: ${briefLead}`
    : structureSentence;

  return {
    businessModel,
    summary,
    segments,
  };
}
