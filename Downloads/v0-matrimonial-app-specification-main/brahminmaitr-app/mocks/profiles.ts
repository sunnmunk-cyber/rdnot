import { Profile, MatchData } from '@/types';

const indianCities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad',
  'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Surat', 'Kanpur'
];

const states = [
  'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'Rajasthan',
  'Uttar Pradesh', 'West Bengal', 'Madhya Pradesh', 'Telangana', 'Kerala'
];

const occupations = [
  'Software Engineer', 'Doctor', 'Teacher', 'Business Owner', 'Chartered Accountant',
  'Lawyer', 'Government Officer', 'Banking Professional', 'Architect', 'Consultant'
];

const educations = [
  "Bachelor's in Engineering", "Master's in Computer Science", 'MBBS', 'MBA',
  "Bachelor's in Commerce", 'CA', 'LLB', "Master's in Business Administration"
];

const castes = [
  'Sharma', 'Mishra', 'Trivedi', 'Pandey', 'Iyer', 'Iyengar',
  'Deshmukh', 'Joshi', 'Kulkarni', 'Namboodiri'
];

const gotras = [
  'Bharadwaj', 'Kashyap', 'Vashishta', 'Gautam', 'Atri',
  'Vishvamitra', 'Jamadagni', 'Agastya', 'Bhrigu'
];

const rashis = [
  'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
  'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'
];

const interests = [
  'Reading', 'Traveling', 'Cooking', 'Music', 'Dancing', 'Yoga',
  'Photography', 'Painting', 'Sports', 'Movies', 'Gardening', 'Writing'
];

const imageUrls = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800',
  'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=800',
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800',
  'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=800',
];

const names = [
  'Priya Sharma', 'Rahul Mishra', 'Anjali Iyer', 'Arjun Pandey', 'Kavya Deshmukh',
  'Rohan Joshi', 'Sneha Trivedi', 'Aditya Kulkarni', 'Meera Namboodiri', 'Vikram Iyengar',
  'Divya Sharma', 'Karthik Iyer', 'Pooja Mishra', 'Siddharth Pandey', 'Nisha Joshi'
];

function generateProfile(index: number): Profile {
  const age = 23 + (index % 12);
  const cityIndex = index % indianCities.length;
  const stateIndex = index % states.length;
  
  return {
    id: `profile-${index}`,
    userId: `user-${index}`,
    name: names[index % names.length],
    age,
    city: indianCities[cityIndex],
    state: states[stateIndex],
    country: 'India',
    occupation: occupations[index % occupations.length],
    education: educations[index % educations.length],
    images: [
      imageUrls[index % imageUrls.length],
      imageUrls[(index + 1) % imageUrls.length],
      imageUrls[(index + 2) % imageUrls.length],
      imageUrls[(index + 3) % imageUrls.length],
    ],
    interests: [
      interests[index % interests.length],
      interests[(index + 1) % interests.length],
      interests[(index + 2) % interests.length],
    ],
    bio: `I am a ${occupations[index % occupations.length]} based in ${indianCities[cityIndex]}. I love ${interests[index % interests.length].toLowerCase()} and ${interests[(index + 1) % interests.length].toLowerCase()}. Looking for a life partner who shares similar values and interests.`,
    height: `${5 + Math.floor(index % 3 / 2)}'${(index % 12) % 12}"`,
    caste: castes[index % castes.length],
    gotra: gotras[index % gotras.length],
    motherTongue: ['Hindi', 'Tamil', 'Telugu', 'Marathi', 'Gujarati'][index % 5],
    diet: ['Vegetarian', 'Non-Vegetarian', 'Eggetarian'][index % 3],
    drinking: ['Never', 'Occasionally', 'Socially'][index % 3],
    smoking: ['Never', 'Occasionally'][index % 2],
    maritalStatus: 'Never Married',
    familyType: ['Nuclear', 'Joint'][index % 2],
    familyStatus: ['Middle Class', 'Upper Middle Class', 'Affluent'][index % 3],
    fatherOccupation: occupations[(index + 2) % occupations.length],
    motherOccupation: ['Homemaker', 'Teacher', 'Doctor', 'Business'][index % 4],
    siblings: ['1 Brother', '1 Sister', '2 Brothers', 'No Siblings'][index % 4],
    rashi: rashis[index % rashis.length],
    nakshatra: ['Ashwini', 'Bharani', 'Krittika', 'Rohini'][index % 4],
    manglik: ['Yes', 'No', 'Anshik'][index % 3],
    birthTime: `${(index % 12) + 1}:${(index % 60).toString().padStart(2, '0')} ${index % 2 === 0 ? 'AM' : 'PM'}`,
    partnerPreferences: `Looking for someone who is well-educated, family-oriented, and shares similar values. Preferred age range: ${age - 2} to ${age + 5} years.`,
    ageRange: { min: age - 2, max: age + 5 },
    heightRange: { min: "5'0\"", max: "6'0\"" },
    annualIncome: ['5-10 Lakhs', '10-15 Lakhs', '15-25 Lakhs', '25-50 Lakhs'][index % 4],
    isVerified: index % 3 === 0,
    isPremium: index % 4 === 0,
    isOnline: index % 5 === 0,
    lastSeen: new Date(Date.now() - (index % 24) * 3600000),
    createdAt: new Date(Date.now() - (index % 30) * 86400000),
  };
}

export const mockProfiles: Profile[] = Array.from({ length: 15 }, (_, i) => generateProfile(i));

export const mockMatches: MatchData[] = mockProfiles.map((profile, index) => ({
  id: `match-${index}`,
  userId: 'current-user',
  candidateId: profile.userId,
  profile,
  matchScore: 75 + (index % 25),
  compatibilityScore: 80 + (index % 20),
  matchedAt: new Date(Date.now() - (index % 10) * 86400000),
  isMutual: index % 3 === 0,
  sharedInterests: 1 + (index % 3),
}));
