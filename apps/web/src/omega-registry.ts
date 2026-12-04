export type EngineStage="partial"|"planned";
export const ENGINE_REGISTRY = [
 {id:"numera",name:"NUMERA CORE",stage:"partial",available:"Pythagorean, Chaldean, advanced profile dimensions",next:"Additional sourced multilingual mappings and configurable methods"},
 {id:"astra",name:"ASTRA",stage:"partial",available:"Conventional date-range Sun sign; UTC candidate resolution; bundled geocentric Sun, Moon and eight planetary positions, tropical sectors, aspects, ascendant, Midheaven, equal and whole-sign houses",next:"Independent planetary fixtures, historical timezones, additional houses, lunar nodes and sidereal/Vedic charts"},
 {id:"genesis",name:"GENESIS",stage:"partial",available:"Manual chart entry plus experimental 26 activations, 64 gates, 384 lines, 36 channels, nine-center schematic, type, authority and definition",next:"Independent chart comparisons, shared birth-input state, cross synthesis and licensed advanced interpretive content"},
 {id:"dragon",name:"DRAGON",stage:"partial",available:"Chinese lunar-year animal, element and polarity (1900–2100, supported browsers)",next:"BaZi solar terms and four pillars; Zi Wei Dou Shu"},
 {id:"arcana",name:"ARCANA",stage:"partial",available:"78-card draws, upright/reversed, 1/3/5/7/10 cards",next:"Deck artwork, spreads, birth cards and licensing"},
 {id:"oracle",name:"ORACLE",stage:"partial",available:"64 hexagrams, coin casting, existing cultural Atlas and runes",next:"Independent hexagram fixtures, yarrow and sourced traditions"},
 {id:"resonance",name:"RESONANCE",stage:"partial",available:"Existing Pythagorean comparison",next:"Other chart comparisons and consent controls"},
 {id:"chronos",name:"CHRONOS",stage:"partial",available:"Numerical cycles, existing timeline, personal day/month/year; 13-month fixed calendar, Julian day, Julian civil and ordinal conversion and FORTUNA rule explorer",next:"Celestial calendars and integrated timeline"},
 {id:"psyche",name:"PSYCHE",stage:"planned",available:"Optional self-described identity only; no assessment",next:"Licensed or original questionnaires with appropriate validation"},
 {id:"infinitum",name:"INFINITUM",stage:"partial",available:"Digital roots, digit counts, number bases, residues, sequences, bounded integer classification interactive geometry, reversible bases 2–36, exploratory permutation analysis, AXIOM hypothesis protocols",next:"Additional geometry and preregistered statistical experiments"},
 {id:"nomen",name:"NOMEN",stage:"partial",available:"Existing name variant comparison",next:"Multilingual generation and constraint search"},
 {id:"omnisynthesis",name:"OMNISYNTHESIS",stage:"partial",available:"Typed evidence nodes, exact numerical overlap, source-linked research graph and private export",next:"Sourced symbolic edges, contradictions and interactive graph"},
] as const satisfies readonly {id:string;name:string;stage:EngineStage;available:string;next:string}[];
