// data.js
// OPPORTUNITIES DATABASE
// To add a new opportunity, copy one object and fill in the fields.
// verified: true = shows the verified badge
// tags: used for filtering by student interests

const OPPORTUNITIES = [
  {
    id: 1,
    title: "NASA TechRise Challenge",
    org: "NASA",
    type: "Competition",
    tags: ["STEM", "Engineering", "Space"],
    deadline: "2026-08-15",
    description: "Design and propose a technology experiment to fly aboard a high-altitude balloon or suborbital rocket.",
    applyUrl: "https://techrise.nasa.gov",
    contact: "techrise@nasa.gov",
    verified: true
  },
  {
    id: 2,
    title: "Congressional App Challenge",
    org: "U.S. House of Representatives",
    type: "Competition",
    tags: ["STEM", "Coding", "Technology"],
    deadline: "2026-10-31",
    description: "A coding competition for U.S. middle and high school students.",
    applyUrl: "https://www.congressionalappchallenge.us",
    contact: "",
    verified: true
  },
  {
    id: 3,
    title: "Regeneron Science Talent Search",
    org: "Society for Science",
    type: "Competition",
    tags: ["STEM", "Research", "Science"],
    deadline: "2026-11-12",
    description: "The nation's oldest and most prestigious science and math competition for high school seniors.",
    applyUrl: "https://www.societyforscience.org/regeneron-sts",
    contact: "",
    verified: true
  },
  {
    id: 4,
    title: "HOSA Future Health Professionals",
    org: "HOSA",
    type: "Program",
    tags: ["Health", "Medicine", "Leadership"],
    deadline: "2026-09-01",
    description: "Empowering future health professionals through co-curricular activities and competitions.",
    applyUrl: "https://www.hosa.org",
    contact: "hosa@hosa.org",
    verified: true
  },
  {
    id: 5,
    title: "DECA Emerging Leaders",
    org: "DECA",
    type: "Program",
    tags: ["Business", "Leadership", "Marketing"],
    deadline: "2026-09-15",
    description: "Prepare students for careers in marketing, finance, hospitality and management.",
    applyUrl: "https://www.deca.org",
    contact: "",
    verified: true
  },
  {
    id: 6,
    title: "Google CS First",
    org: "Google",
    type: "Program",
    tags: ["Coding", "Technology", "STEM"],
    deadline: "2026-12-01",
    description: "Free CS curriculum and community for students ages 9-14.",
    applyUrl: "https://csfirst.withgoogle.com",
    contact: "",
    verified: true
  },
  {
    id: 7,
    title: "Youth Volunteer Corps",
    org: "YVC",
    type: "Volunteer",
    tags: ["Community Service", "Leadership", "Volunteer"],
    deadline: "2026-07-30",
    description: "Engage youth ages 11-18 in meaningful team volunteer projects.",
    applyUrl: "https://yvc.org",
    contact: "info@yvc.org",
    verified: false
  },
  {
    id: 8,
    title: "National Art Honor Society",
    org: "NAHS",
    type: "Program",
    tags: ["Art", "Creative", "Leadership"],
    deadline: "2026-08-20",
    description: "Recognizes students who have shown outstanding ability in art.",
    applyUrl: "https://www.nahs.org",
    contact: "",
    verified: false
  }
];

// ALL INTEREST TAGS (used for profile + filtering)
const ALL_TAGS = [
  "STEM", "Engineering", "Space", "Coding", "Technology",
  "Science", "Research", "Health", "Medicine", "Business",
  "Leadership", "Marketing", "Art", "Creative",
  "Community Service", "Volunteer"
];