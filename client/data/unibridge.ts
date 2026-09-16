export type Job = {
  id: string;
  company: string;
  companyMark: string;
  companyColor: string;
  title: string;
  type: "Internship" | "Fresher" | "Graduate";
  location: string;
  workModel: "Remote" | "Hybrid" | "On-site";
  salary: string;
  posted: string;
  match: number;
  skills: string[];
  missing?: string;
};

export const jobs: Job[] = [
  {
    id: "frontend-intern-vng",
    company: "VNG Corporation",
    companyMark: "V",
    companyColor: "#f3a54a",
    title: "Frontend Engineer Intern",
    type: "Internship",
    location: "Ho Chi Minh City",
    workModel: "Hybrid",
    salary: "$400 – $650 / mo",
    posted: "2d ago",
    match: 94,
    skills: ["React", "TypeScript", "Figma"],
    missing: "Testing",
  },
  {
    id: "product-designer-nexon",
    company: "Nexon Labs",
    companyMark: "N",
    companyColor: "#b8d86b",
    title: "Product Designer, Early Career",
    type: "Fresher",
    location: "Da Nang",
    workModel: "Remote",
    salary: "$900 – $1,300 / mo",
    posted: "4h ago",
    match: 88,
    skills: ["Product design", "Figma", "Research"],
    missing: "Design systems",
  },
  {
    id: "data-analyst-momo",
    company: "MoMo",
    companyMark: "M",
    companyColor: "#ef6f67",
    title: "Junior Data Analyst",
    type: "Graduate",
    location: "Ho Chi Minh City",
    workModel: "On-site",
    salary: "$1,100 – $1,600 / mo",
    posted: "1d ago",
    match: 81,
    skills: ["SQL", "Python", "Tableau"],
    missing: "Statistics",
  },
  {
    id: "backend-intern-sunlife",
    company: "Sun Life Digital",
    companyMark: "S",
    companyColor: "#8db8ed",
    title: "Backend Developer Intern",
    type: "Internship",
    location: "Hanoi",
    workModel: "Hybrid",
    salary: "$350 – $550 / mo",
    posted: "3d ago",
    match: 76,
    skills: ["Node.js", "PostgreSQL", "Docker"],
    missing: "NestJS",
  },
];

export const applications = [
  { company: "VNG Corporation", role: "Frontend Engineer Intern", status: "Interview", progress: 72, logo: "V", color: "#f3a54a" },
  { company: "Momo", role: "Product Design Intern", status: "Assessment", progress: 48, logo: "M", color: "#ef6f67" },
  { company: "FPT Software", role: "UI/UX Design Intern", status: "Applied", progress: 20, logo: "F", color: "#8db8ed" },
];

export const events = [
  { day: "18", month: "JUN", title: "Tech Career Fair 2024", meta: "Thu, 9:00 AM · Hall A", color: "#dcebb1" },
  { day: "22", month: "JUN", title: "Portfolio Review Workshop", meta: "Mon, 2:00 PM · Online", color: "#f8dfd2" },
];

export const profile = {
  name: "Linh Nguyễn",
  initials: "LN",
  university: "RMIT University Vietnam",
  program: "Digital Design · Class of 2025",
  completion: 78,
  skills: ["Figma", "Product Design", "React", "User Research"],
};
