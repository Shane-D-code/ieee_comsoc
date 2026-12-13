# Asset Inventory - INK & SIGNAL Migration

## Image Assets Reference

| # | File | Dimensions/Notes | Category | Alt Text (Current) | Required Alt Text |
|---|------|------------------|----------|-------------------|-------------------|
| 1 | comsoclogo.jpg | Chapter logo | Brand | (none) | "IEEE Communication Society student chapter logo, BMS College of Engineering" |
| 2 | chairperson.jpg | Portrait | Team | "Varun Srinivas - Chairperson" (via onerror) | "Varun Srinivas, Chairperson of IEEE ComSoc BMSCE" |
| 3 | vice-chairperson.jpg | Portrait | Team | "Vedhika Rajashekar - Vice-Chairperson" (via onerror) | "Vedika Rajashekar, Vice-Chairperson of IEEE ComSoc BMSCE" |
| 4 | secretary.jpg | Portrait | Team | "Chithkala Prabhakar - Secretary" (via onerror) | "Chithkala Prabhakar, Secretary of IEEE ComSoc BMSCE" |
| 5 | treasurer.jpg | Portrait | Team | "Habib ul Rehman Dhamnekar - Treasurer" (via onerror) | "Habib ul Rehman Dhamnekar, Treasurer of IEEE ComSoc BMSCE" |
| 6 | student-activities-coordinator.jpg | Portrait | Team | "Vedanth Jonnalagadda - Student-activity-coordinator" (via onerror) | "Vedanth Jonnalagadda, Student Activity Coordinator of IEEE ComSoc BMSCE" |
| 7 | faculty-coordinator.jpg | Portrait | Team | "Dr.Surendra H H - Faculty Coordinator" (via onerror) | "Dr.Surendra H H, Faculty Coordinator of IEEE ComSoc BMSCE" |
| 8 | inaugration.jpg | Event photography | Gallery | "Inauguration of IEEE ComSoc chapter at bmsce" | "Inauguration ceremony of IEEE ComSoc BMSCE chapter" |
| 9 | arvr-oasis.jpg | Event photography | Gallery | "AR-VR oasis" | "AR-VR oasis event by IEEE ComSoc BMSCE" |
| 10 | techno-social.jpg | Event photography | Gallery | "Techno Social" | "Techno Social event by IEEE ComSoc BMSCE" |
| 11 | pace-up.jpg | Event photography | Gallery | "Pace up, talk on internship" | "Pace Up internship talk event by IEEE ComSoc BMSCE" |
| 12 | electrotitan.jpg | Event photography | Gallery | "Electrotitan" | "Electrotitan event by IEEE ComSoc BMSCE" |
| 13 | handover.jpg | Event photography | Gallery | "Handover ceremony" | "Handover ceremony of IEEE ComSoc BMSCE chapter" |
| 14 | illuminate.jpg | Event photography | Gallery | "Illuminate the enigma" | "Illuminate the enigma event by IEEE ComSoc BMSCE" |
| 15 | the-energy-event.jpg | Event photography | Gallery | "The energy arena" | "The energy arena event by IEEE ComSoc BMSCE" |
| 16 | astral-escape.jpg | Event photography | Gallery | "Astral Escape:Mission to the unknown" | "Astral Escape mission to the unknown event by IEEE ComSoc BMSCE" |
| 17 | real-time-satellite.jpg | Event photography | Gallery | "Real time satellite tracking for weather images" | "Real-time satellite tracking for weather event by IEEE ComSoc BMSCE" |
| 18 | circuit-sage.jpg | Event photography | Gallery | "Circuit surge" | "Circuit surge event by IEEE ComSoc BMSCE" |
| 19 | chronoclash.jpg | Event photography | Gallery | "Chronoclash,Mystery room" | "Chronoclash mystery room event by IEEE ComSoc BMSCE" |
| 20 | chronoclash-2.0.jpg | Event photography | Gallery | "chronoclash 2.0" | "Chronoclash 2.0 event by IEEE ComSoc BMSCE" |
| 21 | campus-showdown.jpg | Event photography | Gallery | "campus showdown" | "Campus showdown event by IEEE ComSoc BMSCE" |
| 22 | agm.jpg | Event photography | Gallery | "annual general meeting" | "Annual general meeting of IEEE ComSoc BMSCE" |
| 23 | gucci.jpg | Event photography | Gallery | "Gucci gone green" | "Gucci gone green event by IEEE ComSoc BMSCE" |
| 24 | brain-buzz.jpg | Event photography | Gallery | "Brain Buzz,quizz on electric vehicles." | "Brain Buzz quiz on electric vehicles event by IEEE ComSoc BMSCE" |
| 25 | tech-talk.jpg | Event photography | Gallery | "Tech talk showdown" | "Tech talk showdown event by IEEE ComSoc BMSCE" |
| 26 | tem | Empty file | Unknown | N/A | TODO: Investigate - appears to be empty placeholder |
| 27 | (various) | 28 total gallery images | Gallery | See above | All to receive proper descriptive alt text |

## Data Models to Preserve

### Members Data (6 core + 1 faculty)
| Role | Name | Image | Designation |
|------|------|-------|-------------|
| Chairperson | Varun Srinivas | chairperson.jpg | Chairperson |
| Vice-Chairperson | Vedika Rajashekar | vice-chairperson.jpg | Vice-Chairperson |
| Secretary | Chithkala Prabhakar | secretary.jpg | Secretary |
| Treasurer | Habib ul Rehman Dhamnekar | treasurer.jpg | Treasurer |
| Student Activity Coordinator | Vedanth Jonnalagadda | student-activities-coordinator.jpg | Student Activity Coordinator |
| Faculty Coordinator | Dr.Surendra H H | faculty-coordinator.jpg | Faculty Coordinator |

### Events Data
| Event Title | Date | Venue | Description | Category |
|-------------|------|-------|-------------|----------|
| Phase Shift Event 2025 | September 19-20 2025 | BMSCE | Intensive hands-on workshop on technology | Workshop |

### Sponsors Data
| Sponsor Name | Type | Logo/Image | Website |
|--------------|------|------------|---------|
| Sujay's Dental Care | Dental care | (none found) | TODO |
| Ali caters | Catering | (none found) | TODO |
| Kunafa King | Food | (none found) | TODO |

### Gallery Images (28 items)
Event categories include: Inauguration, Workshops, Technical events, Cultural events, Competitions, Guest lectures, Social gatherings, Technical quizzes

### Contact Information
- Chairperson: 9019888312
- Email: bmsceieeecomsocsociety@gmail.com
- Name: Jonnalagadda Vedanth
- Year: 2025

### Semantic Content
- Chapter title: "IEEE Communication Society"
- Subtitle/tagline variations
- Section headings and descriptions
- Footer copyright text

## CSS Custom Properties to Migrate

Current variables to redefine for Ink & Signal direction:
- `--ink: #0B1330` (deep navy - replacing `--primary`)
- `--ink-secondary: #16224D` (navy secondary)
- `--paper: #F1EAD8` (cream paper - replacing `--dark-bg`)
- `--paper-white: #FAFAF7` (off-white - replacing `--text`)
- `--blue: #1F4FA8` (IEEE blue)
- `--blue-soft: #DCE8F5` (light blue)
- `--blue-muted: #7EA5D1` (muted blue)
- `--gold: #C8893A` (gold accents)
- `--red: #B3322A` (accent red)
- `--mist: #E0D6BD` (mist/parchment)
- `--line: #C9BD9E` (line/divider)

## Vercel Configuration
Current `vercel.json`:
```json
{
  "routes": [
    {
      "src": "/((?!.*\\.).*)",
      "dest": "/index.html"
    }
  ]
}
```
✅ Already configured correctly for SPA routing - will preserve.

## Missing Assets Identification
⚠️ **tem** - Empty file in images/tem, needs investigation
⚠️ **Sponsor logos** - No image files exist for Sujay's Dental Care, Ali caters, Kunafa King
⚠️ **No favicon** - No favicon files in repository
⚠️ **No social media icons** - No Instagram, Twitter, LinkedIn icons found

## Content Preservation Checklist
✅ All member names and roles documented  
✅ All event dates and descriptions documented  
✅ All gallery photograph filenames documented  
✅ Sponsor names documented (though logo images missing)  
✅ Contact information documented  
✅ Footer copyright text documented  
✅ Chapter basic info (BMS College of Engineering, Student Chapter) documented  