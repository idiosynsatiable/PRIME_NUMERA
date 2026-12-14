export const RESEARCH_NODES=[
 {id:"fixed28",kind:"calculation",title:"Fixed calendar month",value:"28 days",source:"13 × 28 calendar definition",url:"",note:"A conventional calendar unit."},
 {id:"synodic",kind:"empirical",title:"Synodic lunar month",value:"Approximately 29.5 days",source:"NASA Moon Phases",url:"https://science.nasa.gov/moon/moon-phases/",note:"Average phase cycle; not 28 days."},
 {id:"sidereal",kind:"empirical",title:"Sidereal lunar revolution",value:"Approximately 27.3 days",source:"NASA Moon Phases",url:"https://science.nasa.gov/moon/moon-phases/",note:"Revolution relative to distant stars."},
 {id:"perfect28",kind:"calculation",title:"Perfect number 28",value:"1 + 2 + 4 + 7 + 14 = 28",source:"Direct divisor calculation",url:"",note:"Exact number-theoretic property."},
 {id:"hand",kind:"empirical",title:"Typical human hand bones",value:"27",source:"NCBI Bookshelf: Anatomy, Shoulder and Upper Limb, Hand Bones",url:"https://www.ncbi.nlm.nih.gov/books/NBK547684/",note:"Standard anatomical count; individual anatomy varies."},
 {id:"foot",kind:"empirical",title:"Typical human foot bones",value:"26",source:"NCBI Bookshelf: Anatomy, Bony Pelvis and Lower Limb, Foot and Ankle",url:"https://www.ncbi.nlm.nih.gov/books/NBK546698/",note:"Standard anatomical count, excluding variable accessory bones."},
 {id:"wedjat",kind:"historical",title:"Wedjat / Eye of Horus",value:"Restored eye",source:"Metropolitan Museum of Art, object 551468",url:"https://www.metmuseum.org/art/collection/search/551468",note:"Historical amulet interpretation; not an anatomical map."},
 {id:"hypothesis",kind:"hypothesis",title:"Calendar pattern and daily ratings",value:"Untested",source:"NUMERA prospective research protocol",url:"",note:"Requires prospective observations and appropriate controls."},
 {id:"symbolic",kind:"symbolic",title:"Restoration archetype",value:"Creative reflection",source:"Original NUMERA interpretation",url:"",note:"Optional association, not medical information."}
] as const;
export const RESEARCH_EDGES=[
 {from:"fixed28",to:"synodic",relation:"numerical comparison (not equality)"},
 {from:"fixed28",to:"sidereal",relation:"numerical comparison (not equality)"},
 {from:"fixed28",to:"perfect28",relation:"same numeric value; different units and concepts"},
 {from:"hand",to:"fixed28",relation:"numeric comparison only; distinct quantities"},
 {from:"foot",to:"hand",relation:"anatomical count comparison"},
 {from:"wedjat",to:"symbolic",relation:"modern creative association"},
 {from:"fixed28",to:"hypothesis",relation:"proposed study input"}
] as const;
