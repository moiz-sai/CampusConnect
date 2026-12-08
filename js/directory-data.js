/* =========================================================
   CampusConnect – campus directory sample data
   Buildings (with floors and rooms), departments, faculty and
   clubs, linked to each other by ID. Global Search, Departments &
   Faculty and Clubs & Societies use it now; the Campus Map will
   reuse the same records.

   Every name, room, programme, office hour and e-mail below is
   SAMPLE data for design preview. Replace it with verified
   IBA Sukkur information before the final demonstration.
   ========================================================= */

import { campusEvents } from './campus-data.js';

/* Filter pills on the Clubs page, in display order. */
export const CLUB_CATEGORIES = ['Technology', 'Sports', 'Arts', 'Cultural', 'Academic', 'Social Impact'];

/* Room ids match the locationId values used by events in campus-data.js,
   so an event can be traced to the building it takes place in. */
export const buildings = [
  {
    id: 'academic-block-1',
    name: 'Academic Block 1',
    short: 'AB-1',
    description: 'The main teaching block for computing and mathematics, with lecture halls, labs and the seminar hall.',
    floors: 3,
    facilities: ['Wi-Fi', 'Computer labs', 'Projectors in every room', 'Prayer area', 'Water dispensers'],
    rooms: [
      { id: 'lecture-hall-1', name: 'Lecture Hall 1', floor: 0, kind: 'Classroom' },
      { id: 'lecture-hall-2', name: 'Lecture Hall 2', floor: 0, kind: 'Classroom' },
      { id: 'seminar-hall', name: 'Seminar Hall', floor: 1, kind: 'Hall' },
      { id: 'computer-lab', name: 'Computer Lab', floor: 1, kind: 'Laboratory' },
      { id: 'ab1-201', name: 'Room 201', floor: 2, kind: 'Classroom' },
      { id: 'ab1-ai-lab', name: 'AI & Data Lab', floor: 2, kind: 'Laboratory' }
    ]
  },
  {
    id: 'academic-block-2',
    name: 'Academic Block 2',
    short: 'AB-2',
    description: 'Home of the engineering department, with electronics and power labs and a shared design studio.',
    floors: 3,
    facilities: ['Wi-Fi', 'Engineering labs', 'Design studio', 'Lift'],
    rooms: [
      { id: 'ab2-101', name: 'Room 101', floor: 0, kind: 'Classroom' },
      { id: 'ab2-electronics-lab', name: 'Electronics Lab', floor: 1, kind: 'Laboratory' },
      { id: 'ab2-power-lab', name: 'Power Systems Lab', floor: 1, kind: 'Laboratory' },
      { id: 'design-studio', name: 'Design Studio', floor: 2, kind: 'Studio' }
    ]
  },
  {
    id: 'business-block',
    name: 'Business Block',
    short: 'BB',
    description: 'Business administration classrooms, case-study rooms and a trading lab.',
    floors: 2,
    facilities: ['Wi-Fi', 'Case-study rooms', 'Trading lab', 'Student lounge'],
    rooms: [
      { id: 'bb-case-room', name: 'Case Study Room', floor: 0, kind: 'Classroom' },
      { id: 'bb-trading-lab', name: 'Trading Lab', floor: 1, kind: 'Laboratory' }
    ]
  },
  {
    id: 'education-block',
    name: 'Education Block',
    short: 'EB',
    description: 'Teaching rooms for education and media studies, including a small recording studio.',
    floors: 2,
    facilities: ['Wi-Fi', 'Recording studio', 'Smart classrooms'],
    rooms: [
      { id: 'eb-smart-room', name: 'Smart Classroom', floor: 0, kind: 'Classroom' },
      { id: 'eb-media-studio', name: 'Media Studio', floor: 1, kind: 'Studio' }
    ]
  },
  {
    id: 'admin-block',
    name: 'Admin Block',
    short: 'ADM',
    description: 'Administrative offices, student services, the career services office and the main auditorium.',
    floors: 2,
    facilities: ['Student services desk', 'Accounts office', 'Career services', 'Main auditorium'],
    rooms: [
      { id: 'main-auditorium', name: 'Main Auditorium', floor: 0, kind: 'Hall' },
      { id: 'adm-career-office', name: 'Career Services Office', floor: 1, kind: 'Office' }
    ]
  },
  {
    id: 'library',
    name: 'Central Library',
    short: 'LIB',
    description: 'Quiet reading halls, group study rooms and the digital library. Open late during exams.',
    floors: 2,
    facilities: ['Reading halls', 'Group study rooms', 'Digital library', 'Printing'],
    rooms: [
      { id: 'lib-reading-hall', name: 'Reading Hall', floor: 0, kind: 'Hall' },
      { id: 'lib-digital', name: 'Digital Library', floor: 1, kind: 'Laboratory' }
    ]
  },
  {
    id: 'student-center',
    name: 'Student Center',
    short: 'SC',
    description: 'Cafeteria, club rooms and the outdoor spaces used for social and cultural events.',
    floors: 1,
    facilities: ['Cafeteria', 'Club rooms', 'Open courtyard', 'Open-air theater'],
    rooms: [
      { id: 'sc-club-rooms', name: 'Club Rooms', floor: 0, kind: 'Room' },
      { id: 'open-courtyard', name: 'Open Courtyard', floor: 0, kind: 'Outdoor' },
      { id: 'open-air-theater', name: 'Open Air Theater', floor: 0, kind: 'Outdoor' }
    ]
  },
  {
    id: 'sports-complex',
    name: 'Sports Complex',
    short: 'SPC',
    description: 'Indoor courts, a gym and the outdoor ground used for matches and the annual sports gala.',
    floors: 1,
    facilities: ['Gym', 'Indoor courts', 'Cricket ground', 'Changing rooms'],
    rooms: [
      { id: 'spc-gym', name: 'Gym', floor: 0, kind: 'Room' },
      { id: 'spc-courts', name: 'Indoor Courts', floor: 0, kind: 'Hall' }
    ]
  }
];

export const departments = [
  {
    id: 'cs',
    name: 'Computer Science',
    description: 'Teaches computing, software engineering and artificial intelligence, with a strong focus on lab work.',
    programs: ['BS', 'MS', 'PhD'],
    facilities: ['Computer Lab', 'AI & Data Lab'],
    buildingId: 'academic-block-1'
  },
  {
    id: 'ee',
    name: 'Electrical Engineering',
    description: 'Covers electronics, power systems and communications through lectures and hands-on lab work.',
    programs: ['BE', 'ME'],
    facilities: ['Electronics Lab', 'Power Systems Lab'],
    buildingId: 'academic-block-2'
  },
  {
    id: 'math',
    name: 'Mathematics',
    description: 'Pure and applied mathematics, statistics and the maths foundation courses taken by every programme.',
    programs: ['BS', 'MS'],
    facilities: ['Statistics software in the Computer Lab'],
    buildingId: 'academic-block-1'
  },
  {
    id: 'bba',
    name: 'Business Administration',
    description: 'Management, finance, marketing and accounting, taught through lectures and case studies.',
    programs: ['BBA', 'MBA'],
    facilities: ['Case Study Room', 'Trading Lab'],
    buildingId: 'business-block'
  },
  {
    id: 'edu',
    name: 'Education',
    description: 'Prepares teachers and education leaders, with classroom practice built into each programme.',
    programs: ['BEd', 'MEd'],
    facilities: ['Smart Classroom'],
    buildingId: 'education-block'
  },
  {
    id: 'media',
    name: 'Media & Communication',
    description: 'Journalism, digital media and communication studies, with a studio for audio and video work.',
    programs: ['BS'],
    facilities: ['Media Studio'],
    buildingId: 'education-block'
  }
];

export const faculty = [
  {
    id: 'ayesha-khan',
    name: 'Dr. Ayesha Khan',
    designation: 'Associate Professor',
    departmentId: 'cs',
    buildingId: 'academic-block-1',
    office: 'Room 214',
    officeHours: 'Mon & Wed, 11:00 AM – 1:00 PM',
    email: 'ayesha.khan@campus.example',
    research: ['Machine learning', 'Computer vision'],
    publications: ['Lightweight image models for low-cost devices (sample)', 'A survey of transfer learning in education (sample)']
  },
  {
    id: 'bilal-ahmed',
    name: 'Mr. Bilal Ahmed',
    designation: 'Lecturer',
    departmentId: 'cs',
    buildingId: 'academic-block-1',
    office: 'Room 209',
    officeHours: 'Tue & Thu, 2:00 PM – 4:00 PM',
    email: 'bilal.ahmed@campus.example',
    research: ['Web engineering', 'Software testing'],
    publications: ['Testing practices in student software projects (sample)']
  },
  {
    id: 'sana-memon',
    name: 'Dr. Sana Memon',
    designation: 'Assistant Professor',
    departmentId: 'ee',
    buildingId: 'academic-block-2',
    office: 'Room 205',
    officeHours: 'Mon & Thu, 10:00 AM – 12:00 PM',
    email: 'sana.memon@campus.example',
    research: ['Renewable energy', 'Power electronics'],
    publications: ['Solar micro-grids for rural schools (sample)']
  },
  {
    id: 'imran-shaikh',
    name: 'Engr. Imran Shaikh',
    designation: 'Lab Engineer',
    departmentId: 'ee',
    buildingId: 'academic-block-2',
    office: 'Electronics Lab office',
    officeHours: 'Weekdays, 9:00 AM – 11:00 AM',
    email: 'imran.shaikh@campus.example',
    research: ['Embedded systems'],
    publications: []
  },
  {
    id: 'farah-soomro',
    name: 'Dr. Farah Soomro',
    designation: 'Professor',
    departmentId: 'math',
    buildingId: 'academic-block-1',
    office: 'Room 118',
    officeHours: 'Tue, 10:00 AM – 12:00 PM',
    email: 'farah.soomro@campus.example',
    research: ['Graph theory', 'Optimisation'],
    publications: ['Shortest paths on campus-scale graphs (sample)', 'Teaching proofs to first-year students (sample)']
  },
  {
    id: 'kamran-ali',
    name: 'Mr. Kamran Ali',
    designation: 'Lecturer',
    departmentId: 'math',
    buildingId: 'academic-block-1',
    office: 'Room 120',
    officeHours: 'Wed & Fri, 9:00 AM – 10:30 AM',
    email: 'kamran.ali@campus.example',
    research: ['Statistics'],
    publications: []
  },
  {
    id: 'nadia-qureshi',
    name: 'Dr. Nadia Qureshi',
    designation: 'Associate Professor',
    departmentId: 'bba',
    buildingId: 'business-block',
    office: 'Room 12',
    officeHours: 'Mon & Wed, 2:00 PM – 3:30 PM',
    email: 'nadia.qureshi@campus.example',
    research: ['Marketing', 'Consumer behaviour'],
    publications: ['Social media and student buying habits (sample)']
  },
  {
    id: 'usman-pathan',
    name: 'Mr. Usman Pathan',
    designation: 'Assistant Professor',
    departmentId: 'bba',
    buildingId: 'business-block',
    office: 'Room 15',
    officeHours: 'Tue & Thu, 11:00 AM – 12:30 PM',
    email: 'usman.pathan@campus.example',
    research: ['Finance', 'Entrepreneurship'],
    publications: ['Funding student start-ups in small cities (sample)']
  },
  {
    id: 'rabia-jatoi',
    name: 'Dr. Rabia Jatoi',
    designation: 'Associate Professor',
    departmentId: 'edu',
    buildingId: 'education-block',
    office: 'Room 8',
    officeHours: 'Mon, 9:00 AM – 12:00 PM',
    email: 'rabia.jatoi@campus.example',
    research: ['Teacher education', 'Curriculum design'],
    publications: ['Active learning in large classrooms (sample)']
  },
  {
    id: 'hamza-baloch',
    name: 'Mr. Hamza Baloch',
    designation: 'Lecturer',
    departmentId: 'edu',
    buildingId: 'education-block',
    office: 'Room 10',
    officeHours: 'Thu, 1:00 PM – 3:00 PM',
    email: 'hamza.baloch@campus.example',
    research: ['Educational technology'],
    publications: []
  },
  {
    id: 'zainab-siddiqui',
    name: 'Ms. Zainab Siddiqui',
    designation: 'Assistant Professor',
    departmentId: 'media',
    buildingId: 'education-block',
    office: 'Media Studio office',
    officeHours: 'Wed, 11:00 AM – 1:00 PM',
    email: 'zainab.siddiqui@campus.example',
    research: ['Digital journalism'],
    publications: ['Campus radio as a teaching tool (sample)']
  },
  {
    id: 'asad-mirza',
    name: 'Mr. Asad Mirza',
    designation: 'Lecturer',
    departmentId: 'media',
    buildingId: 'education-block',
    office: 'Room 14',
    officeHours: 'Fri, 10:00 AM – 12:00 PM',
    email: 'asad.mirza@campus.example',
    research: ['Documentary film'],
    publications: []
  }
];

/* A club's events are the events whose organizer matches the club name.
   - category: one of CLUB_CATEGORIES (the filter pills on the Clubs page);
     tagLabel is an optional friendlier label shown on the card instead.
   - featured clubs are highlighted at the top of the Clubs page.
   - advisorId points at a faculty record, buildingId at where the club meets.
   - members is the sample number of members WITHOUT the demo student;
     see getMemberCount. memberNames are SAMPLE students for the member list.
   - icon picks the artwork; image can hold a photo path (none yet). */
export const clubs = [
  {
    id: 'coding-club',
    name: 'Coding Club',
    category: 'Technology',
    tagline: 'Code. Build. Innovate together.',
    description: 'Weekly coding sessions, programming contests and help for students learning to code.',
    objectives: ['Run weekly practice sessions', 'Prepare teams for programming contests'],
    members: 64,
    featured: true,
    icon: 'code',
    image: null,
    buildingId: 'academic-block-1',
    advisorId: 'bilal-ahmed',
    president: 'Hira Memon',
    memberNames: ['Ali Raza', 'Danish Soomro', 'Maryam Khoso', 'Zain Abbasi', 'Sara Jatoi'],
    announcements: ['Practice contest every Friday in the Computer Lab (sample).']
  },
  {
    id: 'ai-club',
    name: 'AI Club',
    category: 'Technology',
    tagline: 'Explore the world of AI.',
    description: 'Workshops and study groups on artificial intelligence and machine learning.',
    objectives: ['Teach AI basics to all students', 'Build small AI projects together'],
    members: 48,
    featured: false,
    icon: 'chip',
    image: null,
    buildingId: 'academic-block-1',
    advisorId: 'ayesha-khan',
    president: 'Hassan Mirani',
    memberNames: ['Areeba Qazi', 'Owais Bhutto', 'Mehwish Channa', 'Talha Lashari', 'Iqra Pathan'],
    announcements: ['New study group on neural networks starts next week (sample).']
  },
  {
    id: 'tech-club',
    name: 'IBA Tech Club',
    category: 'Technology',
    tagline: 'Where students meet technology.',
    description: 'Organises tech talks, hackathons and the annual tech summit.',
    objectives: ['Connect students with industry', 'Host the annual tech summit'],
    members: 90,
    featured: false,
    icon: 'bolt',
    image: null,
    buildingId: 'student-center',
    advisorId: 'sana-memon',
    president: 'Faizan Dahar',
    memberNames: ['Noor Ujjan', 'Saad Kalhoro', 'Anum Siyal', 'Bilawal Rind', 'Komal Solangi'],
    announcements: ['Volunteers needed for the Tech Innovation Summit (sample).']
  },
  {
    id: 'debating-society',
    name: 'Debating Society',
    category: 'Academic',
    tagline: 'Speak up. Think sharp.',
    description: 'Parliamentary-style debates, public speaking practice and inter-university competitions.',
    objectives: ['Build confident public speakers', 'Compete in national debates'],
    members: 37,
    featured: false,
    icon: 'speech',
    image: null,
    buildingId: 'student-center',
    advisorId: 'hamza-baloch',
    president: 'Adeel Chandio',
    memberNames: ['Fatima Shaikh', 'Hira Memon', 'Zain Abbasi', 'Iqra Pathan', 'Owais Bhutto'],
    announcements: ['Trials for the debating team this Thursday (sample).']
  },
  {
    id: 'quiz-society',
    name: 'Quiz Society',
    category: 'Academic',
    tagline: 'Test your knowledge.',
    description: 'General knowledge quizzes and the inter-department quiz competition.',
    objectives: ['Encourage general reading', 'Run the inter-department quiz'],
    members: 29,
    featured: false,
    icon: 'quiz',
    image: null,
    buildingId: 'student-center',
    advisorId: 'farah-soomro',
    president: 'Maryam Khoso',
    memberNames: ['Ali Raza', 'Komal Solangi', 'Saad Kalhoro', 'Sara Jatoi', 'Talha Lashari'],
    announcements: ['Team registration for the quiz competition is open (sample).']
  },
  {
    id: 'sports-society',
    name: 'Sports Society',
    category: 'Sports',
    tagline: 'Play. Compete. Belong.',
    description: 'Cricket, football, badminton and the annual sports gala.',
    objectives: ['Organise inter-department matches', 'Run the annual sports gala'],
    members: 120,
    featured: false,
    icon: 'ball',
    image: null,
    buildingId: 'sports-complex',
    advisorId: 'usman-pathan',
    president: 'Bilawal Rind',
    memberNames: ['Danish Soomro', 'Hassan Mirani', 'Faizan Dahar', 'Adeel Chandio', 'Noor Ujjan'],
    announcements: ['Cricket trials on Saturday morning (sample).']
  },
  {
    id: 'art-society',
    name: 'Art Society',
    category: 'Arts',
    tagline: 'Create. Express. Inspire.',
    description: 'Drawing, painting and design workshops, plus posters for campus events.',
    objectives: ['Teach design basics', 'Decorate campus for events'],
    members: 33,
    featured: false,
    icon: 'palette',
    image: null,
    buildingId: 'academic-block-2',
    advisorId: 'zainab-siddiqui',
    president: 'Anum Siyal',
    memberNames: ['Mehwish Channa', 'Areeba Qazi', 'Fatima Shaikh', 'Komal Solangi', 'Zain Abbasi'],
    announcements: ['Poster design workshop seats are full (sample).']
  },
  {
    id: 'cultural-club',
    name: 'Cultural Club',
    category: 'Cultural',
    tagline: 'Celebrate every culture.',
    description: 'Music nights, cultural evenings and celebrations of the campus community.',
    objectives: ['Celebrate cultures on campus', 'Give student performers a stage'],
    members: 85,
    featured: false,
    icon: 'music',
    image: null,
    buildingId: 'student-center',
    advisorId: 'nadia-qureshi',
    president: 'Iqra Pathan',
    memberNames: ['Sara Jatoi', 'Noor Ujjan', 'Talha Lashari', 'Hira Memon', 'Saad Kalhoro'],
    announcements: ['Auditions for Music Night performers (sample).']
  },
  {
    id: 'photography-club',
    name: 'Photography Club',
    category: 'Arts',
    tagLabel: 'Arts & Media',
    tagline: 'Capture moments, share stories.',
    description: 'Photo walks, editing sessions and coverage of campus events.',
    objectives: ['Teach photography basics', 'Document campus life'],
    members: 41,
    featured: true,
    icon: 'camera',
    image: null,
    buildingId: 'education-block',
    advisorId: 'asad-mirza',
    president: 'Owais Bhutto',
    memberNames: ['Anum Siyal', 'Ali Raza', 'Maryam Khoso', 'Faizan Dahar', 'Fatima Shaikh'],
    announcements: ['Photo walk around campus on Sunday (sample).']
  },
  {
    id: 'health-society',
    name: 'Health Society',
    category: 'Social Impact',
    tagline: 'Serve. Support. Stay well.',
    description: 'Health awareness sessions, first-aid training and the blood donation drive.',
    objectives: ['Promote student health', 'Run the blood donation drive'],
    members: 52,
    featured: false,
    icon: 'heart',
    image: null,
    buildingId: 'student-center',
    advisorId: 'rabia-jatoi',
    president: 'Mehwish Channa',
    memberNames: ['Danish Soomro', 'Hassan Mirani', 'Areeba Qazi', 'Adeel Chandio', 'Bilawal Rind'],
    announcements: ['Volunteers needed for the blood drive (sample).']
  }
];

/* ---------- Lookups and relationships ---------- */

const byId = (list) => (id) => list.find((item) => item.id === id);

export const getBuildingById = byId(buildings);
export const getDepartmentById = byId(departments);
export const getFacultyById = byId(faculty);
export const getClubById = byId(clubs);

/* A location is either a whole building or one of its rooms. */
export const getBuildingForLocation = (locationId) =>
  buildings.find(({ id, rooms }) => id === locationId || rooms.some((room) => room.id === locationId));

export const getDepartmentsInBuilding = (buildingId) =>
  departments.filter((department) => department.buildingId === buildingId);

export const getFacultyInBuilding = (buildingId) => faculty.filter((member) => member.buildingId === buildingId);

export const getFacultyInDepartment = (departmentId) =>
  faculty.filter((member) => member.departmentId === departmentId);

export const getEventsInBuilding = (buildingId, events = campusEvents) =>
  events.filter((event) => getBuildingForLocation(event.locationId)?.id === buildingId);

export const getClubEvents = (club, events = campusEvents) => events.filter((event) => event.organizer === club.name);

/* Events name their organizer as text, so this finds the club that runs an event (or undefined for offices). */
export const getClubByName = (name) => clubs.find((club) => club.name === name);

/* Members shown for a club: the sample members plus the demo student when they have joined it. */
export const getMemberCount = (club, joinedIds = []) => club.members + (joinedIds.includes(club.id) ? 1 : 0);

export const floorName = (floor) => (floor === 0 ? 'Ground floor' : `Floor ${floor}`);
