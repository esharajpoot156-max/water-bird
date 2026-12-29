// All service content. Menus, cards and service pages read from here.
// SUGGESTED COPY: Water Bird must approve applications, process and benefits before launch.

// Creates one service object with the same shape every time
const createService = (slug, title, short, data) => ({
  slug, // used in the URL
  title, // used in menus and cards
  short, // line on cards
  image: `${import.meta.env.BASE_URL}images/services/${slug}.jpg`,
  ...data, // heading, subtitle, intro, lists, call-to-action and related services
})

const services = [
  createService('boiler-water-treatment', 'Boiler Water Treatment', 'Protects boiler water quality.', {
    heading: 'Boiler Water Treatment Solutions',
    subtitle: 'Reliable water treatment solutions designed to support efficient boiler operation and help maintain water quality.',
    intro: 'Boiler Water Treatment is an important process for managing water quality in industrial boiler systems. Proper water treatment helps control unwanted impurities and supports the efficient operation and maintenance of boiler equipment.',
    applications: ['Industrial boiler systems', 'Manufacturing facilities', 'Steam generation systems', 'Industrial processing units'],
    process: ['Water quality assessment', 'Identification of treatment requirements', 'Suitable treatment solution selection', 'Treatment system support', 'Ongoing maintenance guidance'],
    benefits: ['Helps maintain water quality', 'Supports boiler system efficiency', 'Helps manage scale and deposits', 'Supports equipment maintenance'],
    cta: 'Need a Boiler Water Treatment Solution?',
    related: ['softening-plant', 'dm-plant', 'ro-plant'],
  }),
  createService('cooling-water-treatment', 'Cooling Water Treatment', 'Water treatment for cooling systems.', {
    heading: 'Cooling Water Treatment Solutions',
    subtitle: 'Effective water treatment solutions for industrial cooling systems.',
    intro: 'Cooling Water Treatment focuses on maintaining suitable water quality in cooling systems. It helps manage water-related issues and supports the reliable operation of industrial cooling equipment.',
    applications: ['Industrial cooling towers', 'Manufacturing plants', 'Industrial cooling circuits', 'Commercial cooling systems'],
    process: ['Cooling water assessment', 'Water quality monitoring', 'Treatment requirements identification', 'Suitable treatment selection', 'System maintenance support'],
    benefits: ['Helps control scale formation', 'Supports cooling system performance', 'Helps manage corrosion', 'Supports equipment life and maintenance'],
    cta: 'Looking for reliable Cooling Water Treatment?',
    related: ['boiler-water-treatment', 'coolants', 'waste-water-treatment'],
  }),
  createService('swimming-pool-treatment', 'Swimming Pool Treatment', 'Keeps pool water clean and clear.', {
    heading: 'Swimming Pool Treatment Solutions',
    subtitle: 'Professional pool water treatment solutions for clean and properly maintained swimming pools.',
    intro: 'Swimming Pool Treatment focuses on maintaining swimming pool water quality through suitable treatment and filtration methods. Proper pool water management supports a cleaner and more comfortable swimming environment.',
    applications: ['Residential swimming pools', 'Commercial swimming pools', 'Hotels and resorts', 'Sports and recreational facilities'],
    process: ['Pool water quality assessment', 'Treatment requirement identification', 'Suitable filtration and treatment solutions', 'Water maintenance recommendations'],
    benefits: ['Helps maintain clear pool water', 'Supports water quality management', 'Helps control unwanted impurities', 'Supports regular pool maintenance'],
    cta: 'Want to maintain your swimming pool water quality?',
    related: ['drinking-water-treatment', 'ro-plant', 'waste-water-treatment'],
  }),
  createService('drinking-water-treatment', 'Drinking Water Treatment', 'Solutions for cleaner drinking water.', {
    heading: 'Drinking Water Treatment Solutions',
    subtitle: 'Water purification solutions designed to support access to clean and properly treated drinking water.',
    intro: 'Drinking Water Treatment involves processes used to remove unwanted impurities from water and improve its quality. The treatment method depends on the source water and its quality requirements.',
    applications: ['Residential water systems', 'Commercial buildings', 'Industrial facilities', 'Drinking water supply systems'],
    process: ['Raw water quality assessment', 'Identification of water impurities', 'Suitable purification method selection', 'Water treatment system support', 'Quality monitoring'],
    benefits: ['Helps improve water quality', 'Supports impurity removal', 'Provides suitable purification solutions', 'Supports drinking water quality management'],
    cta: 'Looking for a drinking water purification solution?',
    related: ['ro-plant', 'softening-plant', 'dm-plant'],
  }),
  createService('waste-water-treatment', 'Waste Water Treatment', 'Treats used water responsibly.', {
    heading: 'Waste Water Treatment Solutions',
    subtitle: 'Effective wastewater treatment solutions to support responsible water management and environmental protection.',
    intro: 'Waste Water Treatment focuses on treating used water to reduce unwanted contaminants before its reuse or discharge, according to applicable requirements. It plays an important role in industrial and commercial water management.',
    applications: ['Industrial manufacturing facilities', 'Commercial buildings', 'Industrial processing units', 'Wastewater collection and treatment facilities'],
    process: ['Wastewater quality assessment', 'Identification of contaminants', 'Treatment requirement analysis', 'Suitable treatment system selection', 'Treatment system maintenance support'],
    benefits: ['Helps reduce wastewater contaminants', 'Supports responsible water management', 'Helps improve wastewater quality', 'Supports environmental management objectives'],
    cta: 'Need a wastewater treatment solution?',
    related: ['cooling-water-treatment', 'drinking-water-treatment', 'ro-plant'],
  }),
  createService('softening-plant', 'Softening Plant', 'Reduces water hardness.', {
    heading: 'Industrial Water Softening Plant',
    subtitle: 'Water softening solutions designed to help reduce hardness and improve water quality for different applications.',
    intro: 'A Water Softening Plant is designed to reduce hardness-causing minerals, particularly calcium and magnesium, from water. Softened water can help reduce scale-related problems in water systems and equipment.',
    applications: ['Industrial water systems', 'Boiler feed water pretreatment', 'Commercial facilities', 'Manufacturing plants', 'Laundry and processing facilities'],
    process: ['Water hardness testing', 'Assessment of water requirements', 'Suitable softening system selection', 'Installation and system support', 'Maintenance recommendations'],
    benefits: ['Helps reduce water hardness', 'Helps minimize scale formation', 'Supports equipment maintenance', 'Improves suitability of water for intended applications'],
    cta: 'Looking for an industrial water softening plant?',
    related: ['boiler-water-treatment', 'ro-plant', 'dm-plant'],
  }),
  createService('water-proofing', 'Water Proofing', 'Protects structures from water.', {
    heading: 'Professional Waterproofing Solutions',
    subtitle: 'Reliable waterproofing solutions to help protect buildings and structures against water penetration.',
    intro: 'Waterproofing is the process of protecting buildings and structural surfaces from water penetration. Appropriate solutions help protect surfaces from moisture-related damage and support the durability of structures.',
    applications: ['Building rooftops', 'Basements', 'Concrete structures', 'Water tanks', 'Walls and foundations'],
    process: ['Surface inspection', 'Identification of water leakage areas', 'Selection of suitable waterproofing method', 'Surface preparation', 'Waterproofing application and inspection'],
    benefits: ['Helps prevent water leakage', 'Protects structural surfaces', 'Helps manage moisture-related damage', 'Supports building maintenance'],
    cta: 'Protect your building with suitable waterproofing.',
    related: ['waste-water-treatment', 'cooling-water-treatment', 'swimming-pool-treatment'],
  }),
  createService('coolants', 'Coolants', 'Temperature management for machinery.', {
    heading: 'Industrial Coolants Solutions',
    subtitle: 'Cooling solutions designed to support temperature management in industrial equipment and machinery.',
    intro: 'Coolants are fluids used in industrial and mechanical systems to help transfer and manage heat. Selecting a suitable coolant depends on the equipment, operating conditions and specific application requirements.',
    applications: ['Industrial machinery', 'Manufacturing equipment', 'Industrial cooling systems', 'Mechanical processing systems'],
    process: ['Assessment of cooling requirements', 'Identification of application needs', 'Suitable coolant selection', 'System compatibility assessment', 'Maintenance guidance'],
    benefits: ['Supports temperature management', 'Helps maintain operating conditions', 'Supports machinery performance', 'Helps manage heat-related operational issues'],
    cta: 'Need a suitable industrial coolant solution?',
    related: ['cooling-water-treatment', 'boiler-water-treatment', 'waste-water-treatment'],
  }),
  createService('ro-plant', 'R.O Plant', 'Reverse osmosis purification.', {
    heading: 'Reverse Osmosis (R.O) Plant Solutions',
    subtitle: 'Advanced water purification solutions using reverse osmosis technology.',
    intro: 'Reverse Osmosis (RO) is a water purification process that uses a semi-permeable membrane to separate many dissolved substances and impurities from water. RO plants are commonly used where improved water quality is required.',
    applications: ['Drinking water purification', 'Industrial water treatment', 'Commercial water purification systems', 'Manufacturing facilities', 'Water processing plants'],
    process: ['Raw water analysis', 'Water quality requirement assessment', 'RO system design and selection', 'Filtration and membrane system integration', 'System operation and maintenance support'],
    benefits: ['Helps reduce dissolved salts', 'Helps remove many unwanted substances', 'Supports water purification', 'Provides application-specific water treatment'],
    cta: 'Looking for an RO Plant installation or solution?',
    related: ['drinking-water-treatment', 'softening-plant', 'dm-plant'],
  }),
  createService('dm-plant', 'D.M Plant', 'Demineralized water for industry.', {
    heading: 'Demineralization (D.M) Plant Solutions',
    subtitle: 'Specialized water treatment solutions designed to reduce dissolved mineral content in water.',
    intro: 'A Demineralization Plant is a water treatment system designed to remove dissolved mineral ions from water. It commonly uses ion-exchange technology to produce water with reduced mineral content for specific industrial requirements.',
    applications: ['Industrial processing facilities', 'Boiler feed water systems', 'Power generation facilities', 'Manufacturing plants', 'Industrial laboratories'],
    process: ['Raw water analysis', 'Identification of mineral content', 'Assessment of required water quality', 'Suitable demineralization system selection', 'System maintenance support'],
    benefits: ['Helps reduce dissolved mineral ions', 'Supports low-mineral water requirements', 'Helps control mineral-related deposits', 'Supports industrial water quality management'],
    cta: 'Need a demineralized water solution?',
    related: ['boiler-water-treatment', 'ro-plant', 'softening-plant'],
  }),
]

export default services