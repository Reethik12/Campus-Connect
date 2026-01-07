export interface Event {
  id: string;
  title: string;
  description: string;
  organizingCollege: string;
  date: string;
  time: string;
  location: string;
  address: string;
  coordinates: { lat: number; lng: number };
  category: string;
  registrationDeadline: string;
  maxParticipants: number;
  currentParticipants: number;
  image: string;
  formFields: FormField[];
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'select' | 'textarea';
  required: boolean;
  options?: string[];
}

export interface Participant {
  id: string;
  eventId: string;
  name: string;
  email: string;
  college: string;
  phone: string;
  registeredAt: string;
}

export const mockEvents: Event[] = [
  {
    id: '1',
    title: 'TechFest 2024',
    description: 'Annual technology festival featuring hackathons, workshops, and tech talks from industry leaders. Join us for 3 days of innovation and learning.',
    organizingCollege: 'MIT Institute of Technology',
    date: '2024-02-15',
    time: '09:00 AM',
    location: 'MIT Campus Auditorium',
    address: '123 Tech Avenue, Cambridge, MA 02139',
    coordinates: { lat: 42.3601, lng: -71.0942 },
    category: 'Technology',
    registrationDeadline: '2024-02-10',
    maxParticipants: 500,
    currentParticipants: 342,
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
    formFields: [
      { id: 'f1', label: 'Full Name', type: 'text', required: true },
      { id: 'f2', label: 'Email', type: 'email', required: true },
      { id: 'f3', label: 'Phone Number', type: 'phone', required: true },
      { id: 'f4', label: 'Year of Study', type: 'select', required: true, options: ['1st Year', '2nd Year', '3rd Year', '4th Year'] },
      { id: 'f5', label: 'Skills/Interests', type: 'textarea', required: false },
    ],
  },
  {
    id: '2',
    title: 'Cultural Confluence',
    description: 'A vibrant celebration of art, music, and dance from various cultures. Participate in performances, art exhibitions, and cultural workshops.',
    organizingCollege: 'National Arts Academy',
    date: '2024-02-20',
    time: '10:00 AM',
    location: 'NAA Open Air Theatre',
    address: '456 Arts Boulevard, Boston, MA 02115',
    coordinates: { lat: 42.3467, lng: -71.0972 },
    category: 'Cultural',
    registrationDeadline: '2024-02-18',
    maxParticipants: 300,
    currentParticipants: 189,
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
    formFields: [
      { id: 'f1', label: 'Full Name', type: 'text', required: true },
      { id: 'f2', label: 'Email', type: 'email', required: true },
      { id: 'f3', label: 'Phone Number', type: 'phone', required: true },
      { id: 'f4', label: 'Performance Category', type: 'select', required: true, options: ['Dance', 'Music', 'Drama', 'Art Exhibition', 'Other'] },
    ],
  },
  {
    id: '3',
    title: 'Sports Championship',
    description: 'Inter-college sports competition featuring basketball, football, volleyball, and athletics. Compete for glory and prizes.',
    organizingCollege: 'State Sports University',
    date: '2024-03-01',
    time: '08:00 AM',
    location: 'SSU Sports Complex',
    address: '789 Stadium Road, Worcester, MA 01609',
    coordinates: { lat: 42.2626, lng: -71.8023 },
    category: 'Sports',
    registrationDeadline: '2024-02-25',
    maxParticipants: 400,
    currentParticipants: 278,
    image: 'https://images.unsplash.com/photo-1461896836934- voices-7a3c5ccb4e?w=800&q=80',
    formFields: [
      { id: 'f1', label: 'Full Name', type: 'text', required: true },
      { id: 'f2', label: 'Email', type: 'email', required: true },
      { id: 'f3', label: 'Phone Number', type: 'phone', required: true },
      { id: 'f4', label: 'Sport', type: 'select', required: true, options: ['Basketball', 'Football', 'Volleyball', 'Athletics', 'Swimming'] },
      { id: 'f5', label: 'Team Name', type: 'text', required: false },
    ],
  },
  {
    id: '4',
    title: 'Business Summit 2024',
    description: 'Connect with entrepreneurs, investors, and business leaders. Pitch competitions, networking sessions, and keynote speeches.',
    organizingCollege: 'Harvard Business School',
    date: '2024-03-10',
    time: '09:30 AM',
    location: 'HBS Conference Center',
    address: 'Soldiers Field, Boston, MA 02163',
    coordinates: { lat: 42.3656, lng: -71.1250 },
    category: 'Business',
    registrationDeadline: '2024-03-05',
    maxParticipants: 250,
    currentParticipants: 198,
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
    formFields: [
      { id: 'f1', label: 'Full Name', type: 'text', required: true },
      { id: 'f2', label: 'Email', type: 'email', required: true },
      { id: 'f3', label: 'Phone Number', type: 'phone', required: true },
      { id: 'f4', label: 'Company/Startup Name', type: 'text', required: false },
      { id: 'f5', label: 'LinkedIn Profile', type: 'text', required: false },
    ],
  },
];

export const mockParticipants: Participant[] = [
  { id: 'p1', eventId: '1', name: 'John Doe', email: 'john@college.edu', college: 'MIT Institute of Technology', phone: '555-0101', registeredAt: '2024-01-15' },
  { id: 'p2', eventId: '1', name: 'Jane Smith', email: 'jane@college.edu', college: 'MIT Institute of Technology', phone: '555-0102', registeredAt: '2024-01-16' },
  { id: 'p3', eventId: '1', name: 'Bob Wilson', email: 'bob@other.edu', college: 'Harvard University', phone: '555-0103', registeredAt: '2024-01-17' },
  { id: 'p4', eventId: '2', name: 'Alice Brown', email: 'alice@college.edu', college: 'MIT Institute of Technology', phone: '555-0104', registeredAt: '2024-01-18' },
  { id: 'p5', eventId: '2', name: 'Charlie Davis', email: 'charlie@other.edu', college: 'Boston University', phone: '555-0105', registeredAt: '2024-01-19' },
];

export const colleges = [
  'MIT Institute of Technology',
  'Harvard University',
  'Boston University',
  'Northeastern University',
  'Tufts University',
  'Boston College',
];

export const categories = ['All', 'Technology', 'Cultural', 'Sports', 'Business', 'Academic'];
