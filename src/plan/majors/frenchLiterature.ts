import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * French Language and Literature, 99 credits. Copied from BAU on 19 Dec 2026.
 * - courses: bau.edu.lb/Program/Human-Sciences/Bachelor/French-Language-and-Literature
 * - prerequisites: each course's own page
 * - 9 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * - free credits of each semester: catalogue 2020-2021
 * 
 * The page gives FREN 222 2 credits. The catalogue gives it 3, and only 3 adds up to 99.
 * The page has FREN 321 in semester 1 and an ARAB 421 with the title of FREN 421: both typos.
 */
export const frenchLiterature = (): Major =>
  compose({
  id: 'french-literature',
  name: 'French Language and Literature',
  faculty: 'human',
  credits: 99,
  semesters: 6,
  minCredits: 9,
  maxCredits: 18,
  checked: '19 Dec 2026',
  note: "BAU's site lists the courses but not the free credits of each semester. Those come from the 2020–2021 catalogue.",
  courses: [
    { code: 'FREN 223', title: 'Expression Orale et Écrite', credits: 2, semester: 1, unsure: true },
    { code: 'FREN 225', title: 'Théâtre (XVIIème et XVIIIème Siècles)', credits: 2, semester: 1, unsure: true },
    { code: 'FREN 227', title: 'Thèmes et Genres Littéraires, Dissertation', credits: 2, semester: 1, unsure: true },
    { code: 'FREN 229', title: 'Civilisation Française du Moyen Âge au XVIIème Siècle', credits: 2, semester: 1, unsure: true },
    { code: 'FREN 231', title: 'Roman (XVIIème et XVIIIème Siècles)', credits: 2, semester: 1, unsure: true },
    { code: 'FREN 233', title: 'Courants Littéraires, Commentaire', credits: 2, semester: 1, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },

    { code: 'FREN 222', title: "Techniques de L'expression Orale et Écrite", credits: 3, semester: 2, unsure: true },
    { code: 'FREN 224', title: 'Poésie (du Moyen Âge au Symbolisme)', credits: 3, semester: 2, unsure: true },
    { code: 'FREN 226', title: 'Linguistique, Phonétique, Phonologie', credits: 3, semester: 2, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 2 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'FREN 321', title: 'Théâtre (XIXème et XXème Siècles)', credits: 3, semester: 3, unsure: true },
    { code: 'FREN 323', title: 'Civilisation Française (du XVIIIème au XXème Siècle)', credits: 3, semester: 3, unsure: true },
    { code: 'FREN 325', title: 'Didactique', credits: 3, semester: 3, unsure: true },

    { code: 'FREN 322', title: 'Poésie (XIXème et XXème Siècles)', credits: 3, semester: 4, unsure: true },
    { code: 'FREN 324', title: 'Roman (XIXème et XXème Siècles)', credits: 3, semester: 4, unsure: true },
    { code: 'FREN 326', title: 'Littérature Générale et Comparée', credits: 3, semester: 4, unsure: true },

    { code: 'FREN 421', title: 'Stylistique (1)', credits: 3, semester: 5, unsure: true },
    { code: 'FREN 423', title: 'Critique Littéraire', credits: 3, semester: 5, unsure: true },

    { code: 'FREN 422', title: 'Roman (XXème Siècle), Narratologie', credits: 3, semester: 6, unsure: true },
    { code: 'FREN 424', title: 'Stylistique (2)', credits: 3, semester: 6, unsure: true },

    { code: 'FREN 208', title: 'Traduction', credits: 2, unsure: true },
    { code: 'FREN 210', title: 'Grammaire de Texte', credits: 2, unsure: true },
    { code: 'FREN 212', title: 'Mythe et Littérature', credits: 2, unsure: true },
    { code: 'FREN 214', title: "Atelier de Lecture et D'écriture", credits: 2, unsure: true },
    { code: 'FREN 216', title: 'Civilisation Française Moderne et Contemporaine', credits: 2, unsure: true },
    { code: 'FREN 307', title: 'Sémantique', credits: 3, unsure: true },
    { code: 'FREN 309', title: 'Syntaxe', credits: 3, unsure: true },
    { code: 'FREN 311', title: 'Littérature Mondiale', credits: 2, unsure: true },
    { code: 'FREN 308', title: 'Observation de Classe', credits: 2, unsure: true },
    { code: 'FREN 310', title: 'Le Nouveau Roman', credits: 2, unsure: true },
    { code: 'FREN 312', title: 'Littérature et Autobiographie', credits: 2, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 1, credits: 4 },
    { kind: 'faculty', semester: 2, credits: 2 },
    { kind: 'elective', semester: 2, credits: 4 },
    { kind: 'university', semester: 3, credits: 5 },
    { kind: 'elective', semester: 3, credits: 4 },
    { kind: 'university', semester: 4, credits: 2 },
    { kind: 'faculty', semester: 4, credits: 2 },
    { kind: 'elective', semester: 4, credits: 4 },
    { kind: 'faculty', semester: 5, credits: 4 },
    { kind: 'elective', semester: 5, credits: 4 },
    { kind: 'faculty', semester: 6, credits: 4 },
    { kind: 'elective', semester: 6, credits: 4 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11 },
    { id: 'faculty', kind: 'faculty', credits: 12, note: 'Courses from the other departments of the faculty. BAU gives no list.', byHand: true },
  ],
});
