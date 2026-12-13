/**
 * Network data - Preserved network node information from the original website.
 * 
 * This data is preserved from the existing IEEE ComSoc BMSCE website
 * and must not be invented or fabricated.
 * 
 * Maximum approximately 40 nodes as specified.
 */

export const networkNodes = [
  {
    id: '5g',
    title: '5G and 6G',
    category: 'Wireless',
  },
  {
    id: 'iot',
    title: 'IoT',
    category: 'Connected Devices',
  },
  {
    id: 'signal-processing',
    title: 'Signal Processing',
    category: 'Processing',
  },
  {
    id: 'wireless-communication',
    title: 'Wireless Communication',
    category: 'Wireless',
  },
  {
    id: 'networking',
    title: 'Networking',
    category: 'Infrastructure',
  },
  {
    id: 'technical-events',
    title: 'Technical Events',
    category: 'Events',
  },
  {
    id: 'student-initiatives',
    title: 'Student Initiatives',
    category: 'Initiatives',
  },
  {
    id: 'chapter-activities',
    title: 'Chapter Activities',
    category: 'Activities',
  },
]

export const nodeConnections: Record<string, string[]> = {
  '5g': ['iot', 'wireless-communication', 'signal-processing'],
  'iot': ['5g', 'wireless-communication'],
  'signal-processing': ['5g', 'wireless-communication'],
  'wireless-communication': ['5g', 'iot', 'signal-processing', 'networking'],
  'networking': ['wireless-communication'],
  'technical-events': ['student-initiatives', 'chapter-activities'],
  'student-initiatives': ['technical-events', 'chapter-activities'],
  'chapter-activities': ['technical-events', 'student-initiatives'],
}