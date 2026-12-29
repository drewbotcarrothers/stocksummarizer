/**
 * High-intent Canadian ETF head-to-head matchups (/compare/[slug]/).
 *
 * Uses verified structural fund facts (issuer, index/strategy, published management fee / MER,
 * currency hedging, distribution cadence, geographic/sector mix, and Canadian tax / US
 * withholding tax treatment). Never fabricates live daily share prices or trailing yields.
 */

export interface EtfProfile {
  ticker: string;
  name: string;
  issuer: string;
  exchange: string;
  assetClass: string;
  indexTracked: string;
  mgmtFee: string;
  mer: string;
  merNum: number;
  currency: string;
  hedged: string;
  distributionFreq: string;
  holdingsSummary: string;
  geographicMix: string;
  usWhtNote: string;
  taxCharacter: string;
  bestFor: string;
}

export interface EtfComparison {
  slug: string;
  category: string;
  asOfDate: Date;
  a: EtfProfile;
  b: EtfProfile;
  headlineAngle: string;
  verdictSummary: string;
  chooseA: string[];
  chooseB: string[];
  accountGuidance: {
    tfsa: string;
    rrsp: string;
    fhsa: string;
    taxable: string;
  };
  faqs: { q: string; a: string }[];
  relatedToolHref?: string;
  relatedToolLabel?: string;
  relatedLinks?: { href: string; label: string }[];
}

const AS_OF = new Date('2026-12-23T12:00:00Z');

export const ETF_COMPARISONS: EtfComparison[] = [
  {
    slug: 'xeqt-vs-veqt',
    category: 'Canadian All-in-One Equity ETFs',
    asOfDate: AS_OF,
    headlineAngle: 'Same 0.17% management fee, different Canada weight & payout cadence',
    a: {
      ticker: 'XEQT',
      name: 'iShares Core Equity ETF Portfolio',
      issuer: 'BlackRock iShares Canada',
      exchange: 'TSX (CAD)',
      assetClass: '100% Global Equities',
      indexTracked: '4-region global equity ETF basket (ITOT/XUS, XIC, XEF, XEC)',
      mgmtFee: '0.17%',
      mer: '0.19%',
      merNum: 0.19,
      currency: 'CAD (Unhedged)',
      hedged: 'No (~74% foreign currency exposure)',
      distributionFreq: 'Quarterly',
      holdingsSummary: '~8,300+ global stocks via underlying iShares ETFs',
      geographicMix: '~45% US · ~25–26% Canada · ~24% Int’l Developed · ~5% Emerging',
      usWhtNote: '15% Level-1 US dividend withholding tax applies inside TFSA, RRSP & FHSA',
      taxCharacter: 'Eligible Canadian dividends + foreign income + capital gains',
      bestFor: 'Investors who prefer lower Canadian home bias (~25%) and quarterly payouts',
    },
    b: {
      ticker: 'VEQT',
      name: 'Vanguard All-Equity ETF Portfolio',
      issuer: 'Vanguard Canada',
      exchange: 'TSX (CAD)',
      assetClass: '100% Global Equities',
      indexTracked: '4-region global equity ETF basket (VUN, VCN, VIU, VEE)',
      mgmtFee: '0.17%',
      mer: '0.19%–0.22%*',
      merNum: 0.19,
      currency: 'CAD (Unhedged)',
      hedged: 'No (~70% foreign currency exposure)',
      distributionFreq: 'Annually (December)',
      holdingsSummary: '~13,000+ global stocks via underlying Vanguard ETFs',
      geographicMix: '~45% US · ~30% Canada · ~18% Int’l Developed · ~7% Emerging',
      usWhtNote: '15% Level-1 US dividend withholding tax applies inside TFSA, RRSP & FHSA',
      taxCharacter: 'Eligible Canadian dividends + foreign income + capital gains',
      bestFor: 'Investors who want ~30% Canadian weight, broader market-cap drift, and one annual distribution',
    },
    verdictSummary:
      'XEQT and VEQT are functionally near-twins after Vanguard cut VEQT’s management fee to 0.17% to match iShares. Both hold thousands of global stocks for ~0.19% MER. Your choice comes down to two practical preferences: XEQT holds ~25–26% Canada and pays quarterly, while VEQT holds ~30% Canada (higher eligible-dividend tilt) and pays once a year in December.',
    chooseA: [
      'You prefer a slightly lower Canadian home bias (~25–26% vs. ~30%) and more developed international weight.',
      'You like receiving quarterly cash distributions for regular reinvestment or spending.',
      'You want BlackRock’s fixed target regional weights rebalanced automatically.',
    ],
    chooseB: [
      'You prefer ~30% Canadian equity weight (slightly lower USD/FX volatility and more eligible Canadian dividends in taxable accounts).',
      'You like Vanguard’s market-cap-weighted non-Canadian sleeve that adapts as global weights shift.',
      'You prefer a single annual December distribution (fewer T3/ACB reinvestment entries in a taxable account).',
    ],
    accountGuidance: {
      tfsa: 'Ideal core holding for both XEQT and VEQT; 100% tax-free compounding with no currency conversion needed.',
      rrsp: 'Great one-ticket simplicity, though both incur unrecoverable 15% Level-1 US withholding tax on the US slice (holding US-listed VOO/VTI directly in an RRSP avoids this on large balances).',
      fhsa: 'Suitable only for longer home-buying horizons (7–15 years); 100% equities can drop 30%+ in a downturn.',
      taxable: 'Both work well, though VEQT’s single annual distribution simplifies Adjusted Cost Base (ACB) tracking slightly vs. quarterly payouts.',
    },
    faqs: [
      {
        q: 'Is XEQT or VEQT cheaper in 2026?',
        a: 'Both charge the same 0.17% management fee after Vanguard cut VEQT’s fee from 0.22% to 0.17% in late 2025. Published MER sits at ~0.19% for XEQT and ~0.19%–0.22% for VEQT depending on the historical fiscal reporting window (historical MER lags fee cuts until a full fiscal year rolls off).',
      },
      {
        q: 'Should I own both XEQT and VEQT together?',
        a: 'No — they overlap heavily across the exact same global stock markets. Holding both adds complexity without meaningful diversification. Pick one and stick with it.',
      },
      {
        q: 'Does XEQT paying quarterly beat VEQT paying annually?',
        a: 'Over long periods, total return is virtually identical because VEQT keeps cash invested inside the fund until its December payout. Quarterly payouts mainly matter for investor psychology or cash-flow convenience.',
      },
    ],
    relatedToolHref: '/tools/tfsa-vs-rrsp-vs-fhsa-calculator/',
    relatedToolLabel: 'Compare XEQT/VEQT in TFSA vs. RRSP vs. FHSA',
    relatedLinks: [
      { href: '/compare/xgro-vs-vgro/', label: 'XGRO vs VGRO (80/20)' },
      { href: '/compare/xbal-vs-vbal/', label: 'XBAL vs VBAL (60/40)' },
      { href: '/compare/vfv-vs-vsp/', label: 'VFV vs VSP (S&P 500)' },
      { href: '/stocks/us/voo/', label: 'VOO in Canada (RRSP vs TFSA)' },
    ],
  },
  {
    slug: 'vfv-vs-vsp',
    category: 'Canadian S&P 500 ETFs',
    asOfDate: AS_OF,
    headlineAngle: 'Unhedged S&P 500 (VFV) vs. CAD-Hedged S&P 500 (VSP)',
    a: {
      ticker: 'VFV',
      name: 'Vanguard S&P 500 Index ETF',
      issuer: 'Vanguard Canada',
      exchange: 'TSX (CAD)',
      assetClass: '100% US Large-Cap Equities',
      indexTracked: 'S&P 500 Index (unhedged, holds US-listed VOO)',
      mgmtFee: '0.08%',
      mer: '0.09%',
      merNum: 0.09,
      currency: 'CAD (Unhedged USD exposure)',
      hedged: 'No — rises when USD strengthens vs. CAD',
      distributionFreq: 'Quarterly',
      holdingsSummary: '500 large-cap US companies via Vanguard VOO',
      geographicMix: '100% United States',
      usWhtNote: '15% US dividend withholding tax applies in TFSA, RRSP & FHSA (unrecoverable)',
      taxCharacter: 'Foreign income (taxed like ordinary income in taxable; foreign tax credit available)',
      bestFor: 'Long-term Canadian investors who want lower tracking drag and natural USD diversification',
    },
    b: {
      ticker: 'VSP',
      name: 'Vanguard S&P 500 Index ETF (CAD-Hedged)',
      issuer: 'Vanguard Canada',
      exchange: 'TSX (CAD)',
      assetClass: '100% US Large-Cap Equities',
      indexTracked: 'S&P 500 Index (CAD-Hedged, holds VOO + FX forwards)',
      mgmtFee: '0.08%',
      mer: '0.09%',
      merNum: 0.09,
      currency: 'CAD (Hedged back to CAD)',
      hedged: 'Yes — uses monthly currency forward contracts',
      distributionFreq: 'Quarterly',
      holdingsSummary: '500 large-cap US companies via VOO + CAD/USD forwards',
      geographicMix: '100% United States (CAD-hedged)',
      usWhtNote: '15% US dividend withholding tax applies in TFSA, RRSP & FHSA (unrecoverable)',
      taxCharacter: 'Foreign income + potential capital gains/losses from currency forward rolls',
      bestFor: 'Investors with shorter horizons or who expect the Canadian dollar to rally sharply vs. USD',
    },
    verdictSummary:
      'VFV and VSP hold the exact same S&P 500 portfolio (via VOO) for the exact same 0.09% MER. The only difference is currency hedging. For most long-term Canadian DIY investors, unhedged VFV wins: CAD hedging adds hidden forward-roll tracking drag over time and removes the defensive cushion that a rising US dollar often provides during global market selloffs.',
    chooseA: [
      'You are investing for 10+ years and want to avoid currency-hedging tracking drag.',
      'You want USD exposure as a natural shock absorber (USD frequently rises when equities fall).',
      'You want cleaner tax reporting in non-registered accounts without FX-forward capital gains distributions.',
    ],
    chooseB: [
      'You specifically want your S&P 500 return insulated from a strengthening Canadian dollar.',
      'You have a shorter-to-medium horizon and spend strictly in CAD.',
      'You already hold substantial unhedged USD assets elsewhere in your portfolio.',
    ],
    accountGuidance: {
      tfsa: 'VFV is one of the cleanest CAD ways to own the S&P 500 in a TFSA; the 15% US WHT on a ~1.2%–1.5% yield is only ~0.18%–0.22%/yr drag.',
      rrsp: 'Both VFV and VSP still lose 15% US WHT inside an RRSP because they are Canadian-domiciled wrappers. For large RRSP balances, holding US-listed VOO directly eliminates that 15% drag.',
      fhsa: 'Same 15% US WHT as TFSA; match equity allocation carefully to your home-purchase timeline.',
      taxable: 'VFV is generally cleaner than VSP in taxable accounts because VSP’s currency forwards can trigger unexpected capital gains distributions.',
    },
    faqs: [
      {
        q: 'Why has VFV outperformed VSP over the past decade despite the same 0.09% MER?',
        a: 'Two reasons: first, the US dollar strengthened against the Canadian dollar over much of the past decade (boosting unhedged VFV in CAD terms); second, CAD-hedged ETFs experience structural tracking error and interest-rate differential costs when rolling monthly currency forward contracts.',
      },
      {
        q: 'Should I hold VFV or VOO inside my Canadian RRSP?',
        a: 'If you have a large RRSP position and can convert CAD to USD cheaply (e.g., via Norbert’s Gambit), US-listed VOO saves both the 0.06% MER gap (0.03% vs. 0.09%) and the 15% US dividend withholding tax (~0.20%/yr). For smaller balances or small recurring CAD deposits, VFV’s convenience often outweighs the modest drag.',
      },
    ],
    relatedToolHref: '/tools/tfsa-vs-rrsp-vs-fhsa-calculator/',
    relatedToolLabel: 'Calculate VFV vs. VOO 15% US Withholding Drag',
    relatedLinks: [
      { href: '/stocks/us/voo/', label: 'VOO in Canada (RRSP vs TFSA)' },
      { href: '/stocks/us/vti/', label: 'VTI in Canada' },
      { href: '/compare/xeqt-vs-veqt/', label: 'XEQT vs VEQT' },
      { href: '/compare/xiu-vs-xic/', label: 'XIU vs XIC' },
    ],
  },
  {
    slug: 'xiu-vs-xic',
    category: 'Canadian Core Equity ETFs',
    asOfDate: AS_OF,
    headlineAngle: 'Canada’s 60 Blue Chips (XIU, 0.18%) vs. Total TSX Market (XIC, 0.06%)',
    a: {
      ticker: 'XIU',
      name: 'iShares S&P/TSX 60 Index ETF',
      issuer: 'BlackRock iShares Canada',
      exchange: 'TSX (CAD)',
      assetClass: 'Canadian Large-Cap Equities',
      indexTracked: 'S&P/TSX 60 Index',
      mgmtFee: '0.15%',
      mer: '0.18%',
      merNum: 0.18,
      currency: 'CAD',
      hedged: 'N/A (100% Canadian)',
      distributionFreq: 'Quarterly',
      holdingsSummary: '60 largest, most liquid TSX companies',
      geographicMix: '100% Canada (heavier Financials, Energy & Tech blue chips)',
      usWhtNote: '0% US withholding tax — 100% Canadian equities',
      taxCharacter: 'Eligible Canadian dividends (qualifies for Federal + Provincial DTC)',
      bestFor: 'Traders, options writers (deepest TSX ETF options chain), and pure large-cap TSX exposure',
    },
    b: {
      ticker: 'XIC',
      name: 'iShares Core S&P/TSX Capped Composite Index ETF',
      issuer: 'BlackRock iShares Canada',
      exchange: 'TSX (CAD)',
      assetClass: 'Canadian All-Cap Equities',
      indexTracked: 'S&P/TSX Capped Composite Index (10% single-stock cap)',
      mgmtFee: '0.05%',
      mer: '0.06%',
      merNum: 0.06,
      currency: 'CAD',
      hedged: 'N/A (100% Canadian)',
      distributionFreq: 'Quarterly',
      holdingsSummary: '~220+ large-, mid-, and small-cap TSX stocks',
      geographicMix: '100% Canada (broader Materials, Energy & Mid-Cap coverage)',
      usWhtNote: '0% US withholding tax — 100% Canadian equities',
      taxCharacter: 'Eligible Canadian dividends (qualifies for Federal + Provincial DTC)',
      bestFor: 'Buy-and-hold DIY investors seeking the lowest fee (0.06% MER) and complete TSX diversification',
    },
    verdictSummary:
      'For buy-and-hold Canadian investors, XIC is the clear default winner: it costs one-third as much as XIU (0.06% MER vs. 0.18% MER) and owns ~220+ TSX stocks instead of 60 — while still having ~75%+ overlap with XIU in the top Canadian banks, pipelines, and railways. XIU remains compelling mainly for active traders and covered-call option sellers who need XIU’s unmatched liquidity and options volume.',
    chooseA: [
      'You trade options (covered calls / cash-secured puts) and need Canada’s deepest equity ETF options chain.',
      'You strictly want Canada’s 60 largest blue-chip companies without mid-cap resource miners.',
      'You already hold XIU in a taxable account with large unrealized capital gains (don’t trigger tax just to save 0.12%/yr).',
    ],
    chooseB: [
      'You are building a long-term Canadian core sleeve and want the lowest ongoing cost (0.06% vs. 0.18% MER).',
      'You want broader TSX diversification (~220+ stocks) with a 10% single-company cap.',
      'You want the exact Canadian equity building block used inside XEQT and XGRO.',
    ],
    accountGuidance: {
      tfsa: 'Both work seamlessly with 0% US withholding tax; XIC saves 0.12%/yr in MER.',
      rrsp: '0% withholding tax, though Canadian eligible dividends waste their tax credit inside an RRSP compared with US stocks.',
      fhsa: '0% withholding tax; keep horizon risk in mind.',
      taxable: 'Strong taxable-account candidates because distributions are predominantly Canadian eligible dividends qualifying for the Dividend Tax Credit.',
    },
    faqs: [
      {
        q: 'Why does XIU charge 3× more than XIC (0.18% vs. 0.06% MER)?',
        a: 'XIU is Canada’s oldest ETF (launched in 1990) and serves institutional traders and options markets where liquidity matters more than 12 bps of fee. BlackRock launched XIC as its low-cost "Core" buy-and-hold TSX composite ETF at 0.06% MER.',
      },
      {
        q: 'How much do XIU and XIC overlap?',
        a: 'Because Canada’s stock market is top-heavy (Royal Bank, TD, Shopify, Enbridge, CN Rail, CPKC, Brookfield), the 60 companies in XIU account for roughly three-quarters of XIC’s total market-cap weight.',
      },
    ],
    relatedToolHref: '/tools/canadian-dividend-tax-calculator/',
    relatedToolLabel: 'Calculate Eligible Dividend Tax on XIU / XIC',
    relatedLinks: [
      { href: '/stocks/tsx/', label: 'Browse All 134 TSX Stock Hubs' },
      { href: '/compare/vdy-vs-xei/', label: 'VDY vs XEI (Canadian Dividends)' },
      { href: '/compare/zwb-vs-zeb/', label: 'ZWB vs ZEB (Canadian Banks)' },
      { href: '/compare/xeqt-vs-veqt/', label: 'XEQT vs VEQT' },
    ],
  },
  {
    slug: 'zwb-vs-zeb',
    category: 'Canadian Bank ETFs',
    asOfDate: AS_OF,
    headlineAngle: 'Covered-Call Bank Income (ZWB, 0.72% MER) vs. Pure Equal-Weight Banks (ZEB, 0.28% MER)',
    a: {
      ticker: 'ZWB',
      name: 'BMO Covered Call Canadian Banks ETF',
      issuer: 'BMO Global Asset Management',
      exchange: 'TSX (CAD)',
      assetClass: 'Canadian Banks + Covered Call Overlay',
      indexTracked: 'Active covered call overlay on Equal-Weight Big Six Banks (RY, TD, BMO, BNS, CM, NA)',
      mgmtFee: '0.65%',
      mer: '0.72%',
      merNum: 0.72,
      currency: 'CAD',
      hedged: 'N/A (100% Canadian)',
      distributionFreq: 'Monthly',
      holdingsSummary: 'Big Six Canadian banks (via ZEB & direct shares) + short call options on ~50% of portfolio',
      geographicMix: '100% Canada (Big Six Chartered Banks)',
      usWhtNote: '0% US withholding tax — 100% Canadian banks',
      taxCharacter: 'Mix of eligible Canadian dividends, capital gains (option premiums), and return of capital (ROC)',
      bestFor: 'Retirees & income-first investors prioritizing higher monthly cash yield over maximum long-term total return',
    },
    b: {
      ticker: 'ZEB',
      name: 'BMO Equal Weight Banks Index ETF',
      issuer: 'BMO Global Asset Management',
      exchange: 'TSX (CAD)',
      assetClass: 'Canadian Big Six Banks (Uncapped)',
      indexTracked: 'Solactive Equal Weight Canada Banks Index (rebalanced semi-annually)',
      mgmtFee: '0.25%',
      mer: '0.28%',
      merNum: 0.28,
      currency: 'CAD',
      hedged: 'N/A (100% Canadian)',
      distributionFreq: 'Monthly',
      holdingsSummary: 'Equal-weight Big Six banks (~16.7% each: RY, TD, BMO, BNS, CM, NA)',
      geographicMix: '100% Canada (Big Six Chartered Banks)',
      usWhtNote: '0% US withholding tax — 100% Canadian banks',
      taxCharacter: 'Predominantly eligible Canadian dividends (high tax efficiency in taxable accounts)',
      bestFor: 'Long-term wealth builders who want full Big Six upside participation and lower fees (0.28% vs. 0.72%)',
    },
    verdictSummary:
      'ZEB beats ZWB on long-term total return and fees (0.28% vs. 0.72% MER) because ZWB sells call options that cap upside during strong bank rallies. ZWB trades that upside away to generate higher monthly cash flow via option premiums. Also remember: because there are only 6 Canadian banks, DIY investors with $0-commission brokers can buy RY, TD, BMO, BNS, CM, and NA directly for 0.00% MER.',
    chooseA: [
      'You are in retirement or drawdown and prioritize higher monthly cash flow (~5.5%–6.5%+) over total return.',
      'You believe Canadian bank stocks will trade sideways in a narrow range where option premiums shine.',
      'You want smoother monthly payouts with slightly lower volatility (beta < 1.0 vs. pure banks).',
    ],
    chooseB: [
      'You are accumulating wealth over 10+ years and want uncapped participation in bank earnings rallies.',
      'You want to save 0.44%/yr in MER (0.28% vs. 0.72%) and receive cleaner eligible Canadian dividends.',
      'You want automatic semi-annual rebalancing across RY, TD, BMO, BNS, CM, and NA in one ticker.',
    ],
    accountGuidance: {
      tfsa: 'Both work well; ZWB’s option premiums and ROC are simpler inside a TFSA because you don’t have to track ACB reductions.',
      rrsp: '0% withholding tax; both pay monthly cash that can compound tax-deferred.',
      fhsa: 'Single-sector concentration (100% banks) carries meaningful drawdown risk on short home-buying horizons.',
      taxable: 'ZEB is simpler and typically more tax-efficient (mostly eligible dividends); ZWB’s ROC lowers your ACB every year and requires careful record-keeping.',
    },
    faqs: [
      {
        q: 'Why has ZEB historically beat ZWB in total return?',
        a: 'Over 5- and 10-year windows, Canadian banks have staged sharp multi-month rallies after selloffs. ZWB’s covered call overlay caps upside during those surges and charges 0.72% MER vs. ZEB’s 0.28% MER, resulting in higher monthly cash flow but lower compounded total wealth.',
      },
      {
        q: 'Should I buy ZEB or just buy the Big Six bank stocks myself?',
        a: 'With commission-free Canadian brokerages, buying RY, TD, BMO, BNS, CM, and NA directly eliminates ZEB’s 0.28% MER ($280/yr on $100,000) and gives you full control over weighting and tax-loss harvesting. ZEB only pays for itself if you value single-ticker monthly payouts and hands-off rebalancing.',
      },
    ],
    relatedToolHref: '/tools/canadian-bank-drip-calculator/',
    relatedToolLabel: 'Model Direct Big Six Bank DRIP Income (0% MER)',
    relatedLinks: [
      { href: '/sectors/banks/', label: 'Canadian Banks Deep Dive' },
      { href: '/peer-tables/banks/', label: 'Big Six Bank Peer Tables' },
      { href: '/compare/ry-vs-td/', label: 'RY vs TD' },
      { href: '/compare/bns-vs-bmo/', label: 'BNS vs BMO' },
    ],
  },
  {
    slug: 'vdy-vs-xei',
    category: 'Canadian High-Dividend ETFs',
    asOfDate: AS_OF,
    headlineAngle: 'Bank-Heavy Yield (VDY) vs. Capped Sector-Balanced Dividends (XEI)',
    a: {
      ticker: 'VDY',
      name: 'Vanguard FTSE Canadian High Dividend Yield Index ETF',
      issuer: 'Vanguard Canada',
      exchange: 'TSX (CAD)',
      assetClass: 'Canadian Dividend Equities',
      indexTracked: 'FTSE Canada High Dividend Yield Index (market-cap weighted)',
      mgmtFee: '0.20%',
      mer: '0.22%',
      merNum: 0.22,
      currency: 'CAD',
      hedged: 'N/A (100% Canadian)',
      distributionFreq: 'Monthly',
      holdingsSummary: '~50–60 Canadian dividend stocks (uncapped market-cap weights)',
      geographicMix: '100% Canada (~55%+ Financials, ~25–30% Energy)',
      usWhtNote: '0% US withholding tax',
      taxCharacter: 'Eligible Canadian dividends',
      bestFor: 'Investors who want heavy Royal Bank / TD / Enbridge concentration and strong historical total return',
    },
    b: {
      ticker: 'XEI',
      name: 'iShares S&P/TSX Composite High Dividend Index ETF',
      issuer: 'BlackRock iShares Canada',
      exchange: 'TSX (CAD)',
      assetClass: 'Canadian Dividend Equities',
      indexTracked: 'S&P/TSX Composite High Dividend Index (5% stock / 30% sector cap)',
      mgmtFee: '0.20%',
      mer: '0.22%',
      merNum: 0.22,
      currency: 'CAD',
      hedged: 'N/A (100% Canadian)',
      distributionFreq: 'Monthly',
      holdingsSummary: '~75 Canadian dividend stocks with strict 5% single-stock & 30% sector caps',
      geographicMix: '100% Canada (~30% Financials, ~30% Energy, plus Utilities, Telecoms & REITs)',
      usWhtNote: '0% US withholding tax',
      taxCharacter: 'Mostly eligible Canadian dividends (small non-eligible/REIT slice)',
      bestFor: 'Income investors who want balanced sector diversification and protection against over-concentration in banks',
    },
    verdictSummary:
      'VDY and XEI cost the exact same 0.22% MER and both pay monthly, but they build very different portfolios. VDY lets market-cap winners run (resulting in 55%+ Financials dominated by RY and TD), which powered stronger 10-year returns during bank rallies. XEI enforces a strict 5% single-stock cap and 30% sector cap across ~75 names, spreading income more evenly across Financials, Energy, Utilities, and Telecoms.',
    chooseA: [
      'You want Canada’s strongest mega-cap dividend growers (RY, TD, ENB, CNQ) weighted by market size.',
      'You want cleaner eligible dividend tax character with minimal REIT exposure.',
      'You are comfortable with Financials representing more than half of the fund.',
    ],
    chooseB: [
      'You want built-in risk guardrails (max 5% per stock, max 30% per sector).',
      'You want meaningful exposure to Canadian Utilities, Telecoms, and mid-cap energy payers alongside banks.',
      'You already own individual Canadian bank stocks and don’t want to double up on RY and TD.',
    ],
    accountGuidance: {
      tfsa: 'Both provide tax-free monthly Canadian cash flow with 0% foreign withholding tax.',
      rrsp: '0% withholding tax; monthly cash distributions reinvest smoothly.',
      fhsa: '100% Canadian dividend equities — suitable only for longer timelines.',
      taxable: 'VDY has a slight tax-character edge in non-registered accounts because it holds fewer REIT/trust distributions than XEI.',
    },
    faqs: [
      {
        q: 'Which has a lower fee: VDY or XEI?',
        a: 'They are tied — both VDY and XEI publish a 0.22% MER (0.20% management fee) and pay distributions monthly.',
      },
      {
        q: 'Why does VDY hold so much more in Canadian banks than XEI?',
        a: 'VDY weights holdings by market capitalization without strict sector caps, so Royal Bank and TD naturally dominate. XEI caps any single stock at 5% and any single sector at 30%, forcing broader diversification into Energy, Utilities, and Telecoms.',
      },
    ],
    relatedToolHref: '/tools/canadian-dividend-tax-calculator/',
    relatedToolLabel: 'Calculate Eligible Dividend Tax Credit for VDY / XEI',
    relatedLinks: [
      { href: '/screens/highest-dividend-tsx-stocks/', label: 'Highest-Dividend TSX Stocks' },
      { href: '/screens/tsx-dividend-covered-income/', label: 'Covered TSX Dividend Screen' },
      { href: '/compare/zwb-vs-zeb/', label: 'ZWB vs ZEB' },
      { href: '/compare/xiu-vs-xic/', label: 'XIU vs XIC' },
    ],
  },
  {
    slug: 'xgro-vs-vgro',
    category: 'Canadian All-in-One Growth ETFs (80/20)',
    asOfDate: AS_OF,
    headlineAngle: '80% Global Stocks / 20% Bonds — iShares vs. Vanguard',
    a: {
      ticker: 'XGRO',
      name: 'iShares Core Growth ETF Portfolio',
      issuer: 'BlackRock iShares Canada',
      exchange: 'TSX (CAD)',
      assetClass: '80% Equities / 20% Fixed Income',
      indexTracked: 'Balanced global growth ETF portfolio (80/20 target)',
      mgmtFee: '0.17%',
      mer: '0.19%',
      merNum: 0.19,
      currency: 'CAD (Unhedged equities / CAD-hedged foreign bonds)',
      hedged: 'Equities unhedged; foreign bonds CAD-hedged',
      distributionFreq: 'Quarterly',
      holdingsSummary: '8 underlying iShares stock & bond ETFs',
      geographicMix: '~36% US · ~20% Canada · ~20% Int’l/EM · ~20% Bonds (mostly Canadian + US)',
      usWhtNote: '15% Level-1 US dividend withholding tax applies inside registered accounts',
      taxCharacter: 'Interest (bonds) + eligible Canadian dividends + foreign income',
      bestFor: 'Growth investors wanting 80/20 auto-rebalancing with slightly lower Canadian stock tilt',
    },
    b: {
      ticker: 'VGRO',
      name: 'Vanguard Growth ETF Portfolio',
      issuer: 'Vanguard Canada',
      exchange: 'TSX (CAD)',
      assetClass: '80% Equities / 20% Fixed Income',
      indexTracked: 'Vanguard Growth 80/20 global ETF portfolio',
      mgmtFee: '0.17%',
      mer: '0.19%–0.22%*',
      merNum: 0.19,
      currency: 'CAD (Unhedged equities / CAD-hedged foreign bonds)',
      hedged: 'Equities unhedged; foreign bonds CAD-hedged',
      distributionFreq: 'Quarterly',
      holdingsSummary: '7 underlying Vanguard stock & bond ETFs (~13,000+ stocks, ~12,000+ bonds)',
      geographicMix: '~36% US · ~24% Canada · ~20% Int’l/EM · ~20% Global/Canadian Bonds',
      usWhtNote: '15% Level-1 US dividend withholding tax applies inside registered accounts',
      taxCharacter: 'Interest (bonds) + eligible Canadian dividends + foreign income',
      bestFor: 'Growth investors wanting 80/20 Vanguard diversification with ~24% Canadian equity weight',
    },
    verdictSummary:
      'XGRO and VGRO are Canada’s two flagship 80/20 all-in-one ETFs. Both pay quarterly, both carry a 0.17% management fee, and both automatically rebalance 80% global equities and 20% investment-grade bonds. XGRO tilts slightly less toward Canada (~20% equity vs. VGRO’s ~24%) and holds slightly more Canadian bonds within its 20% fixed-income sleeve.',
    chooseA: [
      'You prefer slightly lower Canadian home bias (~20% Canadian stocks vs. ~24%).',
      'You want BlackRock’s fixed US/International/Canada equity ratios.',
      'You already use iShares Core ETFs across your household accounts.',
    ],
    chooseB: [
      'You prefer Vanguard’s slightly broader global bond diversification across Canada, US, and international fixed income.',
      'You like ~24% Canadian equity weight (30% of the equity sleeve).',
      'You prefer Vanguard’s global market-cap-weighted ex-Canada equity sleeve.',
    ],
    accountGuidance: {
      tfsa: 'Excellent single-ticket core holding — shelters the 20% bond interest tax-free.',
      rrsp: 'Strong one-fund retirement solution with automatic rebalancing and zero behavioral friction.',
      fhsa: 'Better drawdown cushion than 100% equities, though 80% stocks still requires a 7+ year horizon.',
      taxable: 'Less tax-efficient than holding stocks and bonds separately because the 20% bond interest is taxed at your full marginal rate.',
    },
    faqs: [
      {
        q: 'Should I pick XGRO/VGRO or XEQT/VEQT?',
        a: 'Pick XEQT/VEQT (100% stocks) if you have a 15+ year horizon and can stomach 30%–40% drawdowns without panic selling. Pick XGRO/VGRO (80/20) if a 20% bond ballast helps you stay invested through bear markets.',
      },
      {
        q: 'Do both XGRO and VGRO pay quarterly?',
        a: 'Yes — unlike VEQT (which pays annually), VGRO pays quarterly just like XGRO.',
      },
    ],
    relatedToolHref: '/tools/tfsa-vs-rrsp-vs-fhsa-calculator/',
    relatedToolLabel: 'Simulate XGRO / VGRO Growth Across Canadian Accounts',
    relatedLinks: [
      { href: '/compare/xeqt-vs-veqt/', label: 'XEQT vs VEQT (100/0)' },
      { href: '/compare/xbal-vs-vbal/', label: 'XBAL vs VBAL (60/40)' },
      { href: '/compare/vfv-vs-vsp/', label: 'VFV vs VSP' },
    ],
  },
  {
    slug: 'xbal-vs-vbal',
    category: 'Canadian All-in-One Balanced ETFs (60/40)',
    asOfDate: AS_OF,
    headlineAngle: 'Classic 60% Stocks / 40% Bonds — iShares (0.18%) vs. Vanguard (0.19%)',
    a: {
      ticker: 'XBAL',
      name: 'iShares Core Balanced ETF Portfolio',
      issuer: 'BlackRock iShares Canada',
      exchange: 'TSX (CAD)',
      assetClass: '60% Equities / 40% Fixed Income',
      indexTracked: 'Balanced 60/40 global ETF portfolio',
      mgmtFee: '0.17%',
      mer: '0.18%',
      merNum: 0.18,
      currency: 'CAD (Unhedged equities / CAD-hedged foreign bonds)',
      hedged: 'Equities unhedged; foreign bonds CAD-hedged',
      distributionFreq: 'Quarterly',
      holdingsSummary: '8 underlying iShares global stock & bond ETFs',
      geographicMix: '~27% US · ~15% Canada · ~18% Int’l/EM · ~40% Bonds (heavy Canadian universe)',
      usWhtNote: '15% Level-1 US dividend withholding tax applies on the ~27% US equity sleeve',
      taxCharacter: 'Significant bond interest + eligible Canadian dividends + foreign income',
      bestFor: 'Retirees and moderate-risk investors wanting a low-cost 60/40 portfolio with slightly less Canadian equity weight',
    },
    b: {
      ticker: 'VBAL',
      name: 'Vanguard Balanced ETF Portfolio',
      issuer: 'Vanguard Canada',
      exchange: 'TSX (CAD)',
      assetClass: '60% Equities / 40% Fixed Income',
      indexTracked: 'Vanguard Balanced 60/40 global ETF portfolio',
      mgmtFee: '0.17%',
      mer: '0.19%',
      merNum: 0.19,
      currency: 'CAD (Unhedged equities / CAD-hedged foreign bonds)',
      hedged: 'Equities unhedged; foreign bonds CAD-hedged',
      distributionFreq: 'Quarterly',
      holdingsSummary: '7 underlying Vanguard ETFs (~13,900 stocks & ~12,900 bonds)',
      geographicMix: '~27% US · ~18% Canada · ~15% Int’l/EM · ~40% Bonds (~24% Canada, ~16% Global)',
      usWhtNote: '15% Level-1 US dividend withholding tax applies on the ~27% US equity sleeve',
      taxCharacter: 'Significant bond interest + eligible Canadian dividends + foreign income',
      bestFor: 'Moderate-risk investors wanting broad global bond diversification and classic 60/40 stability',
    },
    verdictSummary:
      'XBAL (0.18% MER) and VBAL (0.19% MER) deliver Canada’s classic 60/40 balanced portfolio in a single quarterly-paying ETF. Because 40% of either fund sits in interest-paying bonds, both belong primarily inside tax-sheltered accounts (TFSA, RRSP, RRIF, or medium-horizon FHSA) rather than high-bracket taxable accounts.',
    chooseA: [
      'You want a hair-lower published MER (0.18% vs. 0.19%) and slightly lower Canadian stock exposure (~15% vs. ~18%).',
      'You prefer heavier Canadian domestic bond allocation inside the 40% fixed-income sleeve.',
    ],
    chooseB: [
      'You prefer Vanguard’s global bond mix (~16% CAD-hedged US/International bonds alongside ~24% Canadian bonds).',
      'You want ~18% Canadian equities inside the 60% stock sleeve.',
    ],
    accountGuidance: {
      tfsa: 'Great fit — shields the 40% bond interest completely from tax.',
      rrsp: 'Ideal one-fund RRSP/RRIF core for pre-retirees and retirees.',
      fhsa: 'Reasonable for 5–10 year home-buying horizons (still dial back equity exposure inside 3 years of purchase).',
      taxable: 'Avoid in high tax brackets if possible because bond interest is taxed at your full marginal rate.',
    },
    faqs: [
      {
        q: 'Is XBAL or VBAL better for retirees in Canada?',
        a: 'Both are strong low-cost RRIF/TFSA retirement cores with nearly identical fees (0.18% vs. 0.19%) and quarterly distributions. Pairing either with 1–2 years of spending cash in a T-bill ETF (like CBIL) or GIC ladder helps avoid selling during market dips.',
      },
    ],
    relatedToolHref: '/tools/tfsa-vs-rrsp-vs-fhsa-calculator/',
    relatedToolLabel: 'Compare XBAL / VBAL in TFSA vs. RRSP',
    relatedLinks: [
      { href: '/compare/xgro-vs-vgro/', label: 'XGRO vs VGRO (80/20)' },
      { href: '/compare/xeqt-vs-veqt/', label: 'XEQT vs VEQT (100/0)' },
      { href: '/compare/cash-to-vs-cbil/', label: 'CASH.TO vs CBIL (Cash ETFs)' },
    ],
  },
  {
    slug: 'cash-to-vs-cbil',
    category: 'Canadian Cash & T-Bill ETFs',
    asOfDate: AS_OF,
    headlineAngle: 'Bank HISA Deposits (CASH.TO) vs. Government of Canada T-Bills (CBIL)',
    a: {
      ticker: 'CASH',
      name: 'Global X High Interest Savings ETF',
      issuer: 'Global X Investments Canada',
      exchange: 'TSX (CAD)',
      assetClass: 'Canadian Cash / Bank HISA Deposits',
      indexTracked: 'High-interest deposit accounts at Schedule I Canadian chartered banks',
      mgmtFee: '0.10%',
      mer: '0.11%',
      merNum: 0.11,
      currency: 'CAD',
      hedged: 'N/A (100% CAD)',
      distributionFreq: 'Monthly',
      holdingsSummary: 'Tier-1 Canadian chartered bank deposit accounts (e.g. National Bank, Scotiabank, CIBC)',
      geographicMix: '100% Canada (Chartered Bank Deposits)',
      usWhtNote: '0% US withholding tax',
      taxCharacter: '100% Interest Income (taxed at full marginal rate in taxable accounts)',
      bestFor: 'Brokerage cash parking where maximum liquidity and slightly higher HISA deposit rates are preferred',
    },
    b: {
      ticker: 'CBIL',
      name: 'Global X 0–3 Month T-Bill ETF',
      issuer: 'Global X Investments Canada',
      exchange: 'TSX (CAD)',
      assetClass: 'Canadian Ultra-Short Government T-Bills',
      indexTracked: 'Government of Canada Treasury Bills (0–3 month maturity)',
      mgmtFee: '0.10%',
      mer: '0.11%',
      merNum: 0.11,
      currency: 'CAD',
      hedged: 'N/A (100% CAD)',
      distributionFreq: 'Monthly',
      holdingsSummary: 'Short-term Government of Canada Treasury Bills (sovereign AAA credit)',
      geographicMix: '100% Canada (Federal Sovereign T-Bills)',
      usWhtNote: '0% US withholding tax',
      taxCharacter: '100% Interest Income (taxed at full marginal rate in taxable accounts)',
      bestFor: 'Conservative savers & short-term FHSA down-payment funds wanting Government of Canada sovereign backing',
    },
    verdictSummary:
      'CASH.TO and CBIL are both run by Global X for virtually the same fee (~0.10% management fee / ~0.11% MER) with monthly payouts and floating yields that track the Bank of Canada overnight rate. The core difference is credit backing: CASH holds uninsured chartered bank HISA deposits (no CDIC coverage), while CBIL holds Government of Canada 0–3 month Treasury Bills backed by the federal government — and CBIL is also available at big-bank brokerages that restrict HISA ETFs.',
    chooseA: [
      'Your brokerage allows HISA ETFs (e.g., Wealthsimple, Questrade, National Bank Direct) and CASH.TO offers a slightly higher gross yield.',
      'You want ultra-deep daily trading liquidity to park cash between stock trades.',
    ],
    chooseB: [
      'You want Government of Canada sovereign T-Bill backing rather than uninsured bank deposit accounts.',
      'Your bank-owned brokerage (such as TD Direct Investing, RBC Direct, or BMO InvestorLine) restricts buying HISA ETFs like CASH.TO.',
      'You are parking a 6–24 month home down payment inside an FHSA and want maximum safety.',
    ],
    accountGuidance: {
      tfsa: 'Great for short-term emergency savings or dry powder if you have spare TFSA room — keeps interest 100% tax-free.',
      rrsp: 'Useful for temporary cash parking between trades without triggering tax.',
      fhsa: 'Top choice for FHSA down-payment money needed within 1–2 years (especially CBIL for sovereign backing).',
      taxable: 'Interest is taxed at your highest marginal rate; check whether an eligible dividend or after-tax GIC/HISA promotion beats net yield.',
    },
    faqs: [
      {
        q: 'Is CASH.TO or CBIL safer in Canada?',
        a: 'CBIL holds Government of Canada 0–3 month Treasury Bills backed by the federal government, whereas CASH.TO holds high-interest deposit accounts at major Canadian chartered banks (which are not covered by CDIC insurance). Both carry very low risk, but CBIL has stronger sovereign credit backing.',
      },
      {
        q: 'Why can’t I buy CASH.TO at some Canadian bank brokerages?',
        a: 'Several Big Six bank-owned discount brokerages restrict third-party HISA ETFs like CASH.TO that compete with their own bank savings products. Treasury Bill ETFs like CBIL are generally unrestricted across Canadian brokerages.',
      },
    ],
    relatedToolHref: '/tools/canadian-dividend-tax-calculator/',
    relatedToolLabel: 'Compare Tax on Interest (CASH/CBIL) vs. Canadian Dividends',
    relatedLinks: [
      { href: '/investing/accounts/fhsa-for-stock-investors-horizon-matching/', label: 'FHSA Horizon Matching Guide' },
      { href: '/compare/xbal-vs-vbal/', label: 'XBAL vs VBAL (60/40)' },
      { href: '/earnings/tsx-this-week/', label: 'Bank of Canada Rate Watch' },
    ],
  },
];

export function getAllEtfComparisons(): EtfComparison[] {
  return ETF_COMPARISONS;
}

export function getEtfComparisonBySlug(slug: string): EtfComparison | undefined {
  return ETF_COMPARISONS.find((c) => c.slug === slug);
}
