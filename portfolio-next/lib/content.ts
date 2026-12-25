export const languages = ['en','fr','ja','sw','rn'] as const;
export type Lang = typeof languages[number];
export const languageNames: Record<Lang,string> = {en:'English',fr:'Français',ja:'日本語',sw:'Kiswahili',rn:'Ikirundi'};
export const languageFlags: Record<Lang,string> = {en:'🇬🇧',fr:'🇫🇷',ja:'🇯🇵',sw:'🇹🇿',rn:'🇧🇮'};
export const GITHUB = 'https://github.com/Dellyboo';
export const LINKEDIN = 'https://www.linkedin.com/in/mugisha-dear-duvet-670b78335/';

export type Project = { id:string; name:string; category:'AIoT'|'Mobility'|'Web'|'AI'; status:string; tagline:string; description:string; details:string[]; stack:string[]; href?:string; link?:string; color:string; mark:string; featured?:boolean };
export const projects: Project[] = [
  {id:'boxa',name:'BOXA Ride',category:'Mobility',status:'In development',tagline:'Accessible mobility, built for Burundi.',description:'A mobility platform in development with passenger and driver apps, dispatch, wallets and routing designed around unreliable internet.',details:['Passenger and driver mobile experiences with phone-first authentication.','Local GPS progress, cached navigation and resilient retry queues.','Supabase backend, dispatch logic, wallet and ride management.'],stack:['Expo','React Native','Supabase','PostgreSQL'],color:'teal',mark:'B',featured:true},
  {id:'smartgas',name:'SmartGas Energy',category:'AIoT',status:'Research prototype',tagline:'Clean cooking, one payment at a time.',description:'A pay-as-you-go LPG research prototype designed to improve affordability and support safer clean cooking through IoT metering and mobile payments.',details:['ESP32-based metering prototype with sensors and a display.','Usage monitoring and a pay-as-you-go service model.','Designed for affordability and local LPG suppliers in Burundi.'],stack:['ESP32','MicroPython','PHP','MySQL'],color:'amber',mark:'S',featured:true},
  {id:'talent',name:'NeBonga Talent Platform',category:'AI',status:'Internship contribution',tagline:'Connecting talent with opportunity.',description:'Contributed to an AI-enabled platform connecting African professionals with Japanese companies during a JICA summer internship.',details:['Worked on platform UI and functionality.','Organized talent and company profile experiences.','Supported the concept of international talent matching.'],stack:['AI','Web Development','UI/UX'],color:'blue',mark:'N'},
  {id:'nebonga',name:'NeBonga Link',category:'Web',status:'Independent website',tagline:'A bridge to Japanese companies.',description:'A Japanese-facing website independently developed to support connections between international talent and opportunities.',details:['Responsive website with accessible information.','Designed for a Japanese audience.','Independent development contribution.'],stack:['Frontend','Web Development'],href:'https://nebonga-link.com/',link:'Visit website',color:'teal',mark:'N'},
  {id:'restaurant',name:'Bar & Restaurant Management',category:'Web',status:'Source available',tagline:'Daily operations, organized.',description:'A management system for restaurant and bar operations, bringing orders, inventory and administration into one dashboard.',details:['Order and inventory management.','Structured database for operational data.','Web dashboard for day-to-day administration.'],stack:['PHP','MySQL','JavaScript'],href:'https://github.com/Dellyboo/Bar-Resto-Management-System',link:'View source',color:'amber',mark:'R'},
  {id:'request',name:'Request Management System',category:'Web',status:'Source available',tagline:'From request to resolution.',description:'A web system for submitting and tracking material requests, with structured data for approvals and status tracking.',details:['Submission and tracking of materials and requests.','Database-backed status and approval workflows.','Clear administrative oversight.'],stack:['PHP','MySQL'],href:'https://github.com/Dellyboo/Request-management-system',link:'View source',color:'blue',mark:'Q'},
  {id:'kobe',name:'Live in Kobe',category:'Web',status:'Source available',tagline:'Discover Kobe through everyday life.',description:'A single-page website showcasing life, experiences and local attractions in Kobe, Japan.',details:['Information-focused responsive page.','Highlights local experiences in Kobe.','Lightweight HTML, CSS and JavaScript.'],stack:['HTML','CSS','JavaScript'],href:'https://github.com/Dellyboo/live-in-kobe',link:'View source',color:'teal',mark:'K'},
  {id:'studio',name:'Local Web Studio',category:'Web',status:'Concept demos',tagline:'Local businesses, better digital experiences.',description:"Eighteen fictional, bilingual website concepts for local businesses, with interactive menus, visit planning, estimates and inquiries.",details:["Eighteen fictional concepts across food, beauty, retail, wellness, pet care, accommodation, education, automotive, photography and other local services.","Explore interactive menus, catalogues, visit plans, estimates and website design inquiries.","Japanese and English portfolio concepts; no commissioned client projects, real bookings or purchases."],stack:['Web Design','Responsive UI','EN / JA'],href:'/local-business/demos/',link:'Explore demos',color:'amber',mark:'L'},
];
export const skills = [
  {label:'frontend',tools:['Next.js','React','JavaScript','TypeScript','HTML / CSS','Vue.js']},
  {label:'backend',tools:['Python','PHP','Node.js','REST APIs','Software architecture']},
  {label:'database',tools:['Supabase','PostgreSQL','MySQL','SQL','Database design']},
  {label:'mobile',tools:['React Native','Expo','Flutter','Dart','Mobile debugging']},
  {label:'aiot',tools:['ESP32','MicroPython','IoT integration','AI-enabled platforms']},
  {label:'design',tools:['UI / UX','Adobe Photoshop','Canva','Git / GitHub']},
] as const;
export const experience = [
  {company:'Kobe Institute of Computing',role:'Master’s student · AIoT',period:'Current · Japan',desc:'Graduate-level research and applied development in AI, IoT and practical digital solutions.'},
  {company:'NeBonga Inc.',role:'Software Development Intern',period:'Aug–Sep 2026 · Japan',desc:'Contributed to an AI-enabled talent platform connecting African professionals with Japanese companies.'},
  {company:'KONTEL S.A.',role:'Software Development & IT Team',period:'Burundi',desc:'Contributed to application development, database activities and digital information systems.'},
  {company:'EduNet Foundation',role:'IT & Software Development Intern',period:'India',desc:'Gained practical software development and technical team experience.'},
  {company:'Kobe PR Ambassador',role:'Public relations & community engagement',period:'2026–2027 · Kobe',desc:'Promote Kobe’s local culture, attractions and community experiences through digital content and events.'},
  {company:'Gujarat Technological University',role:'Bachelor of Engineering · Information Technology',period:'2025 · India',desc:'Graduated in Information Technology, First Class with Distinction.'},
];
export const fallbackHobbies = [
  {id:'photo',title:'Photography',description:'Wandering around Kobe with a camera, chasing good light and quiet street corners.',image_url:null,icon:'camera',sort_order:1},
  {id:'gaming',title:'Gaming',description:'Unwinding with story-driven and strategy games after a long day of building things.',image_url:null,icon:'game',sort_order:2},
  {id:'explore',title:'Exploring Japan',description:'Weekend trips around Kansai - food, shrines, and finding new favorite spots.',image_url:null,icon:'globe',sort_order:3},
];
